-- Goed nieuws insturen via het contactformulier (TODO 91, 2026-12-23).
-- Draaien in de SQL-editor VOOR de site met het nieuwe formulier live gaat;
-- de gewone contactberichten blijven ook zonder deze stap werken. Idempotent.
--
--   1. het onderwerp 'tip' erbij
--   2. de toestemming om tekst en foto's te plaatsen, verplicht bij een tip.
--      Wanneer die gegeven is, staat in aangemaakt_op; de tekst van het vinkje
--      staat in data/translations.js (v5_ct_toestemming).
--   3. de mail aan info@ noemt het onderwerp en de toestemming

alter table public.contactberichten add column if not exists toestemming boolean;

alter table public.contactberichten drop constraint if exists contactberichten_onderwerp_check;
alter table public.contactberichten add constraint contactberichten_onderwerp_check
    check (onderwerp in ('abonnement', 'account', 'fout', 'idee', 'tip', 'pers', 'anders'));

alter table public.contactberichten drop constraint if exists contactberichten_tip_toestemming;
alter table public.contactberichten add constraint contactberichten_tip_toestemming
    check (onderwerp <> 'tip' or toestemming is true);

grant insert (toestemming) on public.contactberichten to anon, authenticated;

-- Gelijk aan fase5-contactmail-zeker-2026-11-16.sql, met het onderwerp 'tip' en
-- de regel over de toestemming.
create or replace function public.meld_contactbericht()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_sleutel   text;
    v_onderwerp text;
    v_afzender  text;
    v_verzoek   bigint;
begin
    begin
        select decrypted_secret into v_sleutel
          from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
        if v_sleutel is null then return null; end if;
        if (select count(*) from public.contactberichten
             where mail_verzoek is not null and aangemaakt_op > now() - interval '1 hour') >= 20 then
            return null;
        end if;

        v_onderwerp := case new.onderwerp
            when 'abonnement' then 'Vraag over abonnement'
            when 'account'    then 'Account of gegevens verwijderen'
            when 'fout'       then 'Fout in een artikel'
            when 'idee'       then 'Idee of suggestie'
            when 'tip'        then 'Goed nieuws ingestuurd'
            when 'pers'       then 'Pers of samenwerking'
            else 'Iets anders' end;
        v_afzender := regexp_replace(coalesce(nullif(btrim(new.naam), ''), new.email), '[[:cntrl:]]+', ' ', 'g');

        v_verzoek := net.http_post(
            url := 'https://api.resend.com/emails',
            headers := jsonb_build_object('Content-Type', 'application/json',
                                          'Authorization', 'Bearer ' || v_sleutel),
            body := jsonb_build_object(
                'from', 'BrightNews <info@brightnews.online>',
                'to', jsonb_build_array('info@brightnews.online'),
                'reply_to', new.email,
                'subject', left('Contact: ' || v_onderwerp || ' (' || v_afzender || ')', 200),
                'text', 'Nieuw bericht via brightnews.online/contact.html' || E'\n\n'
                    || 'Van: ' || coalesce(nullif(btrim(new.naam), '') || ' ', '') || '<' || new.email || '>' || E'\n'
                    || 'Onderwerp: ' || v_onderwerp || E'\n'
                    || case when new.toestemming then 'Toestemming: tekst en foto''s mogen geplaatst worden' || E'\n' else '' end
                    || 'Taal: ' || coalesce(new.taal, '?') || E'\n'
                    || 'Ontvangen: ' || to_char(new.aangemaakt_op at time zone 'Europe/Amsterdam', 'DD-MM-YYYY HH24:MI') || E'\n\n'
                    || new.bericht || E'\n\n'
                    || '-- ' || E'\n' || 'Met Beantwoorden antwoord je de afzender rechtstreeks.'
            )
        );
        update public.contactberichten set mail_verzoek = v_verzoek where id = new.id;
    exception when others then
        raise warning 'meld_contactbericht: %', sqlerrm;
    end;
    return null;
end;
$$;

revoke all on function public.meld_contactbericht() from public, anon, authenticated;

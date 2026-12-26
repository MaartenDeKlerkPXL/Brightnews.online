-- De Limburgse nieuwsbrief (TODO 91, 2026-12-24): elke vrijdag, gratis, naast
-- de algemene van zaterdag. Draaien in de SQL-editor NA
-- nieuwsbrief-2026-11-25.sql en VOOR de site met het nieuwe veld live gaat.
-- Idempotent. Draai nieuwsbrief-2026-11-25.sql hierna niet nog eens: dan
-- bestaan de oude en de nieuwe functies naast elkaar en weigert de API ze.
--
--   1. nieuwsbrief_lijsten  welke nieuwsbrief iemand krijgt. sinds is leeg tot
--                           de klik op de bevestigingslink, dus ook wie al
--                           abonnee is bevestigt een tweede nieuwsbrief apart:
--                           niemand kan een ander iets laten ontvangen.
--   2. nieuwsbrief_log      onthoudt ook van welke nieuwsbrief een editie is
--   3. de RPC's             inschrijven met lijsten, afmelden per lijst. Zonder
--                           die parameter werken ze zoals voorheen.
--   4. limburg_edities      de goedgekeurde weken, alleen leesbaar met Premium
--   5. opruimen             een onbevestigde keuze is na 30 dagen weg
--
-- Een provincie erbij: haar naam in de check van nieuwsbrief_lijsten en in
-- nieuwsbrief_inschrijven, en een tekst in de bevestigingsmail.

-- 1. Welke nieuwsbrief -------------------------------------------------------
create table if not exists public.nieuwsbrief_lijsten (
    email          text not null references public.nieuwsbrief_abonnees(email) on delete cascade,
    lijst          text not null check (lijst in ('algemeen', 'limburg')),
    aangevraagd_op timestamptz not null default now(),
    sinds          timestamptz,
    primary key (email, lijst)
);
alter table public.nieuwsbrief_lijsten enable row level security;
revoke all on public.nieuwsbrief_lijsten from anon, authenticated;

-- Wie er al was, schreef zich in voor de algemene.
insert into public.nieuwsbrief_lijsten (email, lijst, aangevraagd_op, sinds)
select a.email, 'algemeen', a.aangemeld_op, a.bevestigd_op
  from public.nieuwsbrief_abonnees a
 where a.afgemeld_op is null
   and not exists (select 1 from public.nieuwsbrief_lijsten l where l.email = a.email);

-- 2. Verzendlog --------------------------------------------------------------
alter table public.nieuwsbrief_log add column if not exists lijst text not null default 'algemeen';
alter table public.nieuwsbrief_log drop constraint if exists nieuwsbrief_log_pkey;
alter table public.nieuwsbrief_log add constraint nieuwsbrief_log_pkey primary key (email, lijst, editie);

-- 3a. De bevestigingsmail ----------------------------------------------------
-- Gelijk aan nieuwsbrief-2026-11-25.sql, maar gaat ook naar een abonnee die er
-- een nieuwsbrief bij wil, en noemt de Limburgse.
create or replace function public.nieuwsbrief_stuur_bevestiging(p_email text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_rij       public.nieuwsbrief_abonnees;
    v_sleutel   text;
    v_link      text;
    v_onderwerp text;
    v_tekst     text;
    v_verzoek   bigint;
    v_wacht     text[];
begin
    select * into v_rij from public.nieuwsbrief_abonnees where email = p_email for update;
    if not found or v_rij.afgemeld_op is not null then return; end if;
    select array_agg(lijst) into v_wacht from public.nieuwsbrief_lijsten
     where email = p_email and sinds is null;
    if v_wacht is null then return; end if;
    if v_rij.bevestigmails >= 3 then return; end if;
    if v_rij.bevestigmail_op > now() - interval '10 minutes' then return; end if;
    if (select count(*) from public.nieuwsbrief_abonnees
         where bevestigmail_op > now() - interval '1 hour') >= 40 then return; end if;

    begin
        select decrypted_secret into v_sleutel
          from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
        if v_sleutel is null then return; end if;

        v_link := 'https://brightnews.online/nieuwsbrief.html?bevestig=' || v_rij.token;
        case v_rij.taal
        when 'nl' then
            v_onderwerp := 'Bevestig je inschrijving voor de nieuwsbrief van BrightNews';
            v_tekst := 'Hoi,' || E'\n\n'
                || 'Je hebt je ingeschreven voor de nieuwsbrief van BrightNews: elke zaterdag de mooiste verhalen van de week.' || E'\n\n'
                || 'Klik op deze link om je inschrijving te bevestigen:' || E'\n' || v_link || E'\n\n'
                || 'Heb je je niet zelf ingeschreven? Dan hoef je niets te doen. Zonder bevestiging krijg je niets van ons.' || E'\n\n'
                || 'Groet,' || E'\n' || 'BrightNews';
        when 'de' then
            v_onderwerp := 'Bestätige deine Anmeldung zum BrightNews-Newsletter';
            v_tekst := 'Hallo,' || E'\n\n'
                || 'du hast dich für den Newsletter von BrightNews angemeldet: jeden Samstag die schönsten Geschichten der Woche.' || E'\n\n'
                || 'Klicke auf diesen Link, um deine Anmeldung zu bestätigen:' || E'\n' || v_link || E'\n\n'
                || 'Du hast dich nicht selbst angemeldet? Dann musst du nichts tun. Ohne Bestätigung bekommst du nichts von uns.' || E'\n\n'
                || 'Viele Grüße' || E'\n' || 'BrightNews';
        when 'fr' then
            v_onderwerp := 'Confirmez votre inscription à la newsletter de BrightNews';
            v_tekst := 'Bonjour,' || E'\n\n'
                || 'Vous vous êtes inscrit à la newsletter de BrightNews : chaque samedi, les plus belles histoires de la semaine.' || E'\n\n'
                || 'Cliquez sur ce lien pour confirmer votre inscription :' || E'\n' || v_link || E'\n\n'
                || 'Ce n’est pas vous ? Vous n’avez rien à faire. Sans confirmation, vous ne recevrez rien de notre part.' || E'\n\n'
                || 'À bientôt,' || E'\n' || 'BrightNews';
        when 'es' then
            v_onderwerp := 'Confirma tu suscripción al boletín de BrightNews';
            v_tekst := 'Hola:' || E'\n\n'
                || 'Te has suscrito al boletín de BrightNews: cada sábado, las historias más bonitas de la semana.' || E'\n\n'
                || 'Haz clic en este enlace para confirmar tu suscripción:' || E'\n' || v_link || E'\n\n'
                || '¿No te has suscrito tú? No tienes que hacer nada. Sin confirmación, no recibirás nada de nosotros.' || E'\n\n'
                || 'Un saludo,' || E'\n' || 'BrightNews';
        else
            v_onderwerp := 'Confirm your subscription to the BrightNews newsletter';
            v_tekst := 'Hi,' || E'\n\n'
                || 'You signed up for the BrightNews newsletter: every Saturday, the best stories of the week.' || E'\n\n'
                || 'Click this link to confirm your subscription:' || E'\n' || v_link || E'\n\n'
                || 'Didn''t sign up yourself? Then there''s nothing to do. Without confirmation, you won''t hear from us.' || E'\n\n'
                || 'Best,' || E'\n' || 'BrightNews';
        end case;

        -- De Limburgse nieuwsbrief is er alleen in het Nederlands.
        if v_wacht = array['limburg'] then
            v_onderwerp := 'Bevestig je inschrijving voor het goede nieuws uit Limburg';
            v_tekst := 'Hoi,' || E'\n\n'
                || 'Je hebt je ingeschreven voor de Limburgse nieuwsbrief van BrightNews: elke vrijdag het goede nieuws van de week uit Limburg.' || E'\n\n'
                || 'Klik op deze link om je inschrijving te bevestigen:' || E'\n' || v_link || E'\n\n'
                || 'Heb je je niet zelf ingeschreven? Dan hoef je niets te doen. Zonder bevestiging krijg je deze nieuwsbrief niet.' || E'\n\n'
                || 'Groet,' || E'\n' || 'BrightNews';
        elsif 'limburg' = any(v_wacht) then
            v_tekst := replace(v_tekst, v_link, v_link || E'\n\n'
                || 'Daarmee krijg je ook elke vrijdag het goede nieuws van de week uit Limburg.');
        end if;

        v_verzoek := net.http_post(
            url := 'https://api.resend.com/emails',
            headers := jsonb_build_object('Content-Type', 'application/json',
                                          'Authorization', 'Bearer ' || v_sleutel),
            body := jsonb_build_object(
                'from', 'BrightNews <info@brightnews.online>',
                'to', jsonb_build_array(v_rij.email),
                'subject', v_onderwerp,
                'text', v_tekst)
        );

        update public.nieuwsbrief_abonnees
           set bevestigmails = bevestigmails + 1,
               bevestigmail_op = now(),
               bevestigmail_verzoek = v_verzoek
         where email = v_rij.email;
    exception when others then
        -- Geen mail is jammer, een mislukte inschrijving erger: doorgaan.
        raise warning 'nieuwsbrief: bevestigingsmail mislukt (%)', sqlerrm;
    end;
end;
$$;

revoke all on function public.nieuwsbrief_stuur_bevestiging(text) from public, anon, authenticated;

-- 3b. Inschrijven ------------------------------------------------------------
drop function if exists public.nieuwsbrief_inschrijven(text, text);
create or replace function public.nieuwsbrief_inschrijven(p_email text, p_taal text, p_lijsten text[] default array['algemeen'])
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_email   text := lower(btrim(coalesce(p_email, '')));
    v_taal    text := case when p_taal in ('nl', 'en', 'de', 'fr', 'es') then p_taal else 'en' end;
    v_lijsten text[] := array(select unnest(p_lijsten) intersect select unnest(array['algemeen', 'limburg']));
begin
    if length(v_email) > 254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@.]+(\.[^[:space:]@.]+)+$' then
        raise exception 'ongeldig_adres' using errcode = 'P0001';
    end if;
    if cardinality(v_lijsten) = 0 then
        raise exception 'ongeldige_lijst' using errcode = 'P0001';
    end if;

    insert into public.nieuwsbrief_abonnees as a (email, taal)
    values (v_email, v_taal)
    on conflict (email) do update set
        taal          = case when a.bevestigd_op is null or a.afgemeld_op is not null then excluded.taal else a.taal end,
        token         = case when a.afgemeld_op is not null then gen_random_uuid() else a.token end,
        bevestigd_op  = case when a.afgemeld_op is not null then null else a.bevestigd_op end,
        bevestigmails = case when a.afgemeld_op is not null then 0 else a.bevestigmails end,
        bevestigmail_op = case when a.afgemeld_op is not null then null else a.bevestigmail_op end,
        aangemeld_op  = case when a.afgemeld_op is not null then now() else a.aangemeld_op end,
        afgemeld_op   = null;

    insert into public.nieuwsbrief_lijsten as l (email, lijst)
    select v_email, unnest(v_lijsten)
    on conflict (email, lijst) do update set aangevraagd_op = now() where l.sinds is null;

    perform public.nieuwsbrief_stuur_bevestiging(v_email);
end;
$$;

-- 3c. Bevestigen: alles wat nog wachtte. De teller van de bevestigingsmails
-- gaat terug, anders kan iemand die net bevestigde er niet meteen een
-- nieuwsbrief bij nemen.
create or replace function public.nieuwsbrief_bevestig(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_email text;
begin
    update public.nieuwsbrief_abonnees
       set bevestigd_op = coalesce(bevestigd_op, now()), bevestigmails = 0, bevestigmail_op = null
     where token = p_token and afgemeld_op is null
    returning email into v_email;
    if v_email is null then return false; end if;
    update public.nieuwsbrief_lijsten set sinds = now() where email = v_email and sinds is null;
    return true;
end;
$$;

-- 3d. Afmelden: één nieuwsbrief, of alles zonder p_lijst. Blijft er niets
-- over, dan is iemand helemaal afgemeld en na 30 dagen gewist.
drop function if exists public.nieuwsbrief_afmelden(uuid);
create or replace function public.nieuwsbrief_afmelden(p_token uuid, p_lijst text default null)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_email text;
begin
    select email into v_email from public.nieuwsbrief_abonnees
     where token = p_token and afgemeld_op is null for update;
    if v_email is null then return; end if;
    delete from public.nieuwsbrief_lijsten where email = v_email and (p_lijst is null or lijst = p_lijst);
    if not exists (select 1 from public.nieuwsbrief_lijsten where email = v_email and sinds is not null) then
        delete from public.nieuwsbrief_lijsten where email = v_email;
        update public.nieuwsbrief_abonnees set afgemeld_op = now() where email = v_email;
    end if;
end;
$$;

revoke all on function public.nieuwsbrief_inschrijven(text, text, text[]) from public;
revoke all on function public.nieuwsbrief_bevestig(uuid) from public;
revoke all on function public.nieuwsbrief_afmelden(uuid, text) from public;
grant execute on function public.nieuwsbrief_inschrijven(text, text, text[]) to anon, authenticated;
grant execute on function public.nieuwsbrief_bevestig(uuid) to anon, authenticated;
grant execute on function public.nieuwsbrief_afmelden(uuid, text) to anon, authenticated;

-- 4. De oude weken -----------------------------------------------------------
-- backend/stuur-nieuwsbrief.js zet elke goedgekeurde week hierin (service_role).
create table if not exists public.limburg_edities (
    editie      date primary key,
    inhoud      jsonb not null,
    geplaatst_op timestamptz not null default now()
);
alter table public.limburg_edities enable row level security;
revoke all on public.limburg_edities from anon, authenticated;
grant select on public.limburg_edities to authenticated;

-- Zelfde voorwaarde voor Premium als lees_artikel().
drop policy if exists limburg_edities_premium on public.limburg_edities;
create policy limburg_edities_premium on public.limburg_edities
    for select to authenticated using (exists (
        select 1 from public.profiles p
         where p.id = auth.uid() and p.is_premium
           and (p.premium_until is null or p.premium_until > now())));

-- Alleen de data, voor iedereen: zo ziet ook een lezer zonder Premium welke
-- weken er zijn.
create or replace function public.limburg_weken()
returns setof date
language sql
stable
security definer
set search_path = public, pg_temp
as $$ select editie from public.limburg_edities order by editie desc $$;
revoke all on function public.limburg_weken() from public;
grant execute on function public.limburg_weken() to anon, authenticated;

-- 5. Opruimen ----------------------------------------------------------------
select cron.schedule('opruimen-nieuwsbrief-lijsten', '50 3 * * *',
    $$delete from public.nieuwsbrief_lijsten
       where sinds is null and aangevraagd_op < now() - interval '30 days'$$);

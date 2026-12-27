-- ============================================================
-- Le Duel : bandes de potes sans compte, et compteurs d'audience anonymes.
-- Accès par le serveur seulement (service_role).
-- ============================================================

create table if not exists public.duel_bandes (
  code text primary key,
  nom text not null check (char_length(nom) between 1 and 30),
  created_at timestamptz not null default now()
);
create index if not exists duel_bandes_creation_idx on public.duel_bandes (created_at);

create table if not exists public.duel_scores (
  bande text not null references public.duel_bandes (code) on delete cascade,
  jour date not null,
  joueur uuid not null,
  pseudo text not null check (char_length(pseudo) between 1 and 20),
  secondes integer not null check (secondes between 1 and 5999),
  erreurs integer not null check (erreurs between 0 and 99),
  created_at timestamptz not null default now(),
  primary key (bande, jour, joueur)
);
create index if not exists duel_scores_jour_idx on public.duel_scores (jour);
comment on column public.duel_scores.joueur is
  'Identifiant tiré au hasard sur l''appareil. Secret : qui le connaît peut jouer à la place de la personne, l''API ne le renvoie jamais.';

create table if not exists public.mesures (
  jour date not null,
  nom text not null,
  n integer not null default 0,
  primary key (jour, nom)
);
comment on table public.mesures is 'Totaux par jour. Aucune donnée sur les visiteurs.';

create or replace function public.compte_mesure(p_jour date, p_nom text) returns void
language sql set search_path = '' as $$
  insert into public.mesures (jour, nom, n) values (p_jour, p_nom, 1)
  on conflict (jour, nom) do update set n = public.mesures.n + 1;
$$;

alter table public.duel_bandes enable row level security;
alter table public.duel_scores enable row level security;
alter table public.mesures enable row level security;
revoke all on public.duel_bandes, public.duel_scores, public.mesures from anon, authenticated;
grant all on public.duel_bandes, public.duel_scores, public.mesures to service_role;
revoke execute on function public.compte_mesure(date, text) from public, anon, authenticated;
grant execute on function public.compte_mesure(date, text) to service_role;

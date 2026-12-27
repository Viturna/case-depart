-- Limite d'envoi du Starter : un e-mail par adresse et par heure, et un plafond global.
alter table public.leads_starter add column if not exists dernier_envoi timestamptz;
update public.leads_starter set dernier_envoi = created_at where dernier_envoi is null;
alter table public.leads_starter
  alter column dernier_envoi set default now(),
  alter column dernier_envoi set not null;
create index if not exists leads_starter_envoi_idx on public.leads_starter (dernier_envoi);

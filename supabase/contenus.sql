-- =====================================================================
-- Textes et blocs modifiables (mode édition du bureau)
-- À exécuter une fois : Supabase › SQL Editor › New query › Run
-- =====================================================================

-- 1. Table : une ligne par texte modifié ou bloc masqué (clé = "nav.agenda", "bloc.partenaires"…)
create table if not exists public.contenus (
  cle     text primary key,
  texte   text,                          -- null = texte d'origine
  masque  boolean not null default false,
  maj_le  timestamptz not null default now()
);

-- 2. Sécurité : tout le monde lit (y compris la page de connexion), seul le bureau écrit
alter table public.contenus enable row level security;

drop policy if exists "contenus lecture" on public.contenus;
create policy "contenus lecture" on public.contenus
  for select to anon, authenticated using (true);

drop policy if exists "contenus bureau" on public.contenus;
create policy "contenus bureau" on public.contenus
  for all to authenticated
  using      (exists (select 1 from public.membres m where m.user_id::text = auth.uid()::text and m.role = 'bureau' and coalesce(m.actif, true)))
  with check (exists (select 1 from public.membres m where m.user_id::text = auth.uid()::text and m.role = 'bureau' and coalesce(m.actif, true)));

-- Note : le modèle de prépa (Coach) n'a pas besoin de nouvelle table.
-- Il est enregistré dans reglages_entrainement (ligne id = 1, colonne data : m, q, glo, info).

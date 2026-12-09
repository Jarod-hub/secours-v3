-- Contrôle Matériel Secours (V6) : autoriser la ligne des sauvegardes quotidiennes.
-- À coller dans Supabase > SQL Editor > New query, puis « Run ». Une seule fois.
-- Sans danger : rien n'est effacé, la ligne 'principal' et ses règles restent inchangées.

drop policy if exists "lecture sauvegardes quotidiennes" on public.etat_application;
create policy "lecture sauvegardes quotidiennes" on public.etat_application
  for select to anon using (id = 'sauvegardes_quotidiennes');

drop policy if exists "creation sauvegardes quotidiennes" on public.etat_application;
create policy "creation sauvegardes quotidiennes" on public.etat_application
  for insert to anon with check (id = 'sauvegardes_quotidiennes');

drop policy if exists "mise a jour sauvegardes quotidiennes" on public.etat_application;
create policy "mise a jour sauvegardes quotidiennes" on public.etat_application
  for update to anon using (id = 'sauvegardes_quotidiennes') with check (id = 'sauvegardes_quotidiennes');

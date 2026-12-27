-- La règle « profiles_update_own » laisse chacun modifier toute sa ligne, donc
-- s'offrir pass_podium depuis le navigateur. Seul le nom reste modifiable.
revoke insert, update, delete, truncate on public.profiles from anon, authenticated;
grant update (nom) on public.profiles to authenticated;

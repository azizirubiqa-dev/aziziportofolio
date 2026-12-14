-- File video milik sendiri untuk karya dari link (mis. Instagram) agar bisa diputar langsung di situs.
alter table public.projects add column if not exists play_file text not null default '';

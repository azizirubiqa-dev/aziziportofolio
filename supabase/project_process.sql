-- Video/link proses pengerjaan (behind the scenes) per karya: tampil di tab "Process" saat karya dibuka.
alter table public.projects add column if not exists process_type text not null default '';
alter table public.projects add column if not exists process_media text not null default '';
alter table public.projects add column if not exists process_note text not null default '';

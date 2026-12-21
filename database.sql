-- Struktur database Data Jemaat (dijalankan di Supabase > SQL Editor)

create table jemaat (
  id bigint generated always as identity primary key,
  nama text not null,
  tanggal_lahir date not null,
  jenis_kelamin text,
  no_hp text,
  wilayah text,
  alamat text,
  created_at timestamptz default now()
);

alter table jemaat enable row level security;

create policy "pengurus login boleh akses"
on jemaat for all to authenticated
using (true) with check (true);

create table log_perubahan (
  id bigint generated always as identity primary key,
  waktu timestamptz not null default now(),
  aksi text not null,
  nama text,
  oleh text
);

alter table log_perubahan enable row level security;

create policy "pengurus boleh baca riwayat"
on log_perubahan for select to authenticated using (true);

create or replace function catat_perubahan() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into log_perubahan(aksi, nama, oleh)
  values (tg_op, coalesce(new.nama, old.nama), auth.jwt() ->> 'email');
  return coalesce(new, old);
end $$;

create trigger jemaat_log
after insert or update or delete on jemaat
for each row execute function catat_perubahan();

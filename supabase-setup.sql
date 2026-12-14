-- Запусти весь скрипт в Supabase → SQL Editor → New query.
-- Одна запись = одна игрушка. Уникальность пары room_id + slot_id
-- защищает от одновременного занятия одного места двумя людьми.

create table if not exists public.ornaments (
  id bigint generated always as identity primary key,
  room_id text not null default 'main-tree',
  participant_name text not null check (char_length(participant_name) between 1 and 32),
  slot_id integer not null check (slot_id between 0 and 35),
  image_data text not null,
  created_at timestamptz not null default now(),
  constraint ornaments_room_slot_unique unique (room_id, slot_id)
);

alter table public.ornaments enable row level security;

-- Посетители могут читать игрушки.
drop policy if exists "Public can read ornaments" on public.ornaments;
create policy "Public can read ornaments"
on public.ornaments for select
to anon, authenticated
using (true);

-- Посетители могут только добавлять новые записи.
-- UPDATE и DELETE политик намеренно нет.
drop policy if exists "Public can add ornaments" on public.ornaments;
create policy "Public can add ornaments"
on public.ornaments for insert
to anon, authenticated
with check (
  char_length(participant_name) between 1 and 32
  and slot_id between 0 and 35
  and char_length(image_data) < 400000
);

-- Включаем таблицу в Realtime, чтобы новые игрушки появлялись у всех.
do $$
begin
  alter publication supabase_realtime add table public.ornaments;
exception
  when duplicate_object then null;
  when undefined_object then
    raise notice 'Publication supabase_realtime not found; enable Realtime for ornaments in Dashboard.';
end $$;

-- ВАЖНО:
-- Публичная вставка означает, что любой посетитель может отправить запись
-- напрямую в API. Для публичного мероприятия добавьте CAPTCHA / антиспам,
-- лимиты частоты запросов на уровне Edge Function или используйте защищённый
-- серверный endpoint. Никогда не публикуйте service_role key в браузере.

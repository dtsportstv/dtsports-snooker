-- DT Sports Snooker — Colorado Open 2026 seed
-- Run AFTER 0001_init.sql

-- ─── Admin allowlist (edit to your email) ──────────────────────────────
insert into admin_emails(email) values ('danny@dqtran.com')
  on conflict (email) do nothing;

-- ─── Tournament ─────────────────────────────────────────────────────────
insert into tournaments(id, name, slug, venue, start_date, end_date, status,
  group_best_of, l16_best_of, qf_best_of, sf_best_of, final_best_of)
values
  ('00000000-0000-0000-0000-00000000c001'::uuid,
   'Colorado Snooker Open 2026',
   'colorado-open-2026',
   'Hampton Inn & Suites — Boulder-North',
   '2026-05-29', '2026-05-31',
   'group_stage',
   3, 3, 5, 7, 9)
on conflict (slug) do nothing;

-- ─── Players ───────────────────────────────────────────────────────────
with new_players(full_name, country) as (values
  ('Dave Daly','USA'),('Wyatt Lyon','USA'),('Joshua Cain','USA'),('Luke Pfeiffer','USA'),
  ('Ahmed Elsayed','USA'),('David Hunt','USA'),('Sonam Sherpa','USA'),('Jonathan Glennon','USA'),
  ('Shahram Changezi','USA'),('Abhishek Lingashetty','USA'),('Mitchell Sayre','USA'),('Colin Holgate','USA'),
  ('Bob Hemnani','USA'),('Bryan McCreless','USA'),('Hasibullah Haidari','USA'),('Matthew Herm','USA'),
  ('Ernst Bezemer','USA'),('Ray McCarthy','USA'),('Mohammod Noori','USA'),('Mustafa Ahmadi','USA'),
  ('Arif Mahmood','USA'),('Mark Ziegler','USA'),('Krishna Sridharan','USA'),('Mark Wilson','USA'),
  ('Andy McCloskey','USA'),('Scott Suling','USA'),('Kennyth Juarez','USA'),('Neil Cavendish','USA')
)
insert into players(full_name, country)
  select full_name, country from new_players
  where not exists (
    select 1 from players p where p.full_name = new_players.full_name
  );

-- ─── Tournament players (with groups and seeds) ────────────────────────
-- Helper: insert one tournament_player row by player name + group/seed.
do $$
declare
  tid uuid := '00000000-0000-0000-0000-00000000c001';
  rec record;
begin
  for rec in select * from (values
    ('Dave Daly','A',1),('Wyatt Lyon','A',2),('Joshua Cain','A',3),('Luke Pfeiffer','A',4),
    ('Ahmed Elsayed','B',1),('David Hunt','B',2),('Sonam Sherpa','B',3),('Jonathan Glennon','B',4),
    ('Shahram Changezi','C',1),('Abhishek Lingashetty','C',2),('Mitchell Sayre','C',3),('Colin Holgate','C',4),
    ('Bob Hemnani','D',1),('Bryan McCreless','D',2),('Hasibullah Haidari','D',3),('Matthew Herm','D',4),
    ('Ernst Bezemer','E',1),('Ray McCarthy','E',2),('Mohammod Noori','E',3),('Mustafa Ahmadi','E',4),
    ('Arif Mahmood','F',1),('Mark Ziegler','F',2),('Krishna Sridharan','F',3),('Mark Wilson','F',4),
    ('Andy McCloskey','G',1),('Scott Suling','G',2),('Kennyth Juarez','G',3),('Neil Cavendish','G',4)
  ) as t(name, group_label, seed) loop
    insert into tournament_players(tournament_id, player_id, group_label, seed)
    select tid, p.id, rec.group_label, rec.seed
    from players p where p.full_name = rec.name
    on conflict (tournament_id, player_id) do update
      set group_label = excluded.group_label, seed = excluded.seed;
  end loop;
end$$;

-- ─── Tables (start with 4) ─────────────────────────────────────────────
insert into tables(tournament_id, label, pin, order_index) values
  ('00000000-0000-0000-0000-00000000c001'::uuid,'Table 1','100001',1),
  ('00000000-0000-0000-0000-00000000c001'::uuid,'Table 2','100002',2),
  ('00000000-0000-0000-0000-00000000c001'::uuid,'Table 3','100003',3),
  ('00000000-0000-0000-0000-00000000c001'::uuid,'Table 4','100004',4)
on conflict do nothing;

-- ─── Group matches ─────────────────────────────────────────────────────
-- Mirrors the official Colorado Open match schedule (Day 1 + Day 2).
do $$
declare
  tid uuid := '00000000-0000-0000-0000-00000000c001';
  rec record;
  p1 uuid;
  p2 uuid;
  scheduled timestamptz;
begin
  for rec in select * from (values
    -- Day 1
    ('A','Dave Daly','Wyatt Lyon','2026-05-29 09:00-06'),
    ('B','Ahmed Elsayed','David Hunt','2026-05-29 09:00-06'),
    ('C','Shahram Changezi','Abhishek Lingashetty','2026-05-29 09:00-06'),
    ('D','Bob Hemnani','Bryan McCreless','2026-05-29 09:00-06'),
    ('E','Ernst Bezemer','Ray McCarthy','2026-05-29 10:30-06'),
    ('F','Arif Mahmood','Mark Ziegler','2026-05-29 10:30-06'),
    ('G','Scott Suling','Kennyth Juarez','2026-05-29 10:30-06'),
    ('A','Joshua Cain','Luke Pfeiffer','2026-05-29 10:30-06'),
    ('B','Sonam Sherpa','Jonathan Glennon','2026-05-29 12:00-06'),
    ('C','Mitchell Sayre','Colin Holgate','2026-05-29 12:00-06'),
    ('D','Hasibullah Haidari','Matthew Herm','2026-05-29 12:00-06'),
    ('E','Mohammod Noori','Mustafa Ahmadi','2026-05-29 12:00-06'),
    ('F','Krishna Sridharan','Mark Wilson','2026-05-29 13:30-06'),
    ('G','Kennyth Juarez','Neil Cavendish','2026-05-29 13:30-06'),
    ('A','Dave Daly','Joshua Cain','2026-05-29 13:30-06'),
    ('B','Ahmed Elsayed','Sonam Sherpa','2026-05-29 13:30-06'),
    ('C','Shahram Changezi','Mitchell Sayre','2026-05-29 15:00-06'),
    ('D','Bob Hemnani','Hasibullah Haidari','2026-05-29 15:00-06'),
    ('E','Ernst Bezemer','Mohammod Noori','2026-05-29 15:00-06'),
    ('F','Arif Mahmood','Krishna Sridharan','2026-05-29 15:00-06'),
    ('G','Scott Suling','Neil Cavendish','2026-05-29 16:30-06'),
    ('A','Wyatt Lyon','Luke Pfeiffer','2026-05-29 16:30-06'),
    ('B','David Hunt','Jonathan Glennon','2026-05-29 16:30-06'),
    ('C','Abhishek Lingashetty','Colin Holgate','2026-05-29 16:30-06'),
    ('D','Bryan McCreless','Matthew Herm','2026-05-29 18:00-06'),
    ('E','Ray McCarthy','Mustafa Ahmadi','2026-05-29 18:00-06'),
    ('F','Mark Ziegler','Mark Wilson','2026-05-29 18:00-06'),
    ('G','Andy McCloskey','Scott Suling','2026-05-29 18:00-06'),
    -- Day 2
    ('A','Dave Daly','Luke Pfeiffer','2026-05-30 09:00-06'),
    ('B','Ahmed Elsayed','Jonathan Glennon','2026-05-30 09:00-06'),
    ('C','Shahram Changezi','Colin Holgate','2026-05-30 09:00-06'),
    ('D','Bob Hemnani','Matthew Herm','2026-05-30 09:00-06'),
    ('E','Ernst Bezemer','Mustafa Ahmadi','2026-05-30 10:30-06'),
    ('F','Arif Mahmood','Mark Wilson','2026-05-30 10:30-06'),
    ('G','Andy McCloskey','Kennyth Juarez','2026-05-30 10:30-06'),
    ('A','Wyatt Lyon','Joshua Cain','2026-05-30 10:30-06'),
    ('B','David Hunt','Sonam Sherpa','2026-05-30 12:00-06'),
    ('C','Abhishek Lingashetty','Mitchell Sayre','2026-05-30 12:00-06'),
    ('D','Bryan McCreless','Hasibullah Haidari','2026-05-30 12:00-06'),
    ('E','Ray McCarthy','Mohammod Noori','2026-05-30 12:00-06'),
    ('F','Mark Ziegler','Krishna Sridharan','2026-05-30 13:30-06'),
    ('G','Andy McCloskey','Neil Cavendish','2026-05-30 13:30-06')
  ) as t(group_label, p1_name, p2_name, when_text) loop
    select id into p1 from players where full_name = rec.p1_name;
    select id into p2 from players where full_name = rec.p2_name;
    scheduled := rec.when_text::timestamptz;
    insert into matches(tournament_id, stage, group_label, player1_id, player2_id, best_of, scheduled_at)
    select tid, 'group', rec.group_label, p1, p2, 3, scheduled
    where not exists (
      select 1 from matches m
      where m.tournament_id = tid
        and m.stage = 'group'
        and m.group_label = rec.group_label
        and ((m.player1_id = p1 and m.player2_id = p2)
          or (m.player1_id = p2 and m.player2_id = p1))
    );
  end loop;
end$$;

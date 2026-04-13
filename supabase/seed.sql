insert into admin_users (id, email, full_name, role)
values ('admin-1', 'admin@ufa.local', 'League Administrator', 'super_admin')
on conflict (id) do nothing;

insert into teams (id, name, short_name, faculty, coach, venue, founded, crest, primary_color, secondary_color, description)
values
  ('eng', 'Engineering Falcons', 'ENG', 'School of Engineering', 'Coach Peter Nandago', 'Innovation Arena', 2018, 'Falcon', '#bb260b', '#ff9d00', 'High-intensity pressing and wide speed.'),
  ('com', 'Commerce Comets', 'COM', 'Faculty of Commerce', 'Coach Monica Haufiku', 'Enterprise Park', 2020, 'Comet', '#d63f10', '#ffd36a', 'Possession-first with calm buildup.'),
  ('law', 'Law Lions', 'LAW', 'Faculty of Law', 'Coach Helvi Neshuku', 'Justice Grounds', 2016, 'Lion', '#8f2311', '#ff8f1f', 'Structured defense and sharp set pieces.'),
  ('edu', 'Education Eagles', 'EDU', 'Faculty of Education', 'Coach Nelao Hausiku', 'Campus Oval', 2019, 'Eagle', '#ad2507', '#ffb550', 'Energetic transitions and fearless pressing.')
on conflict (id) do nothing;

insert into players (id, team_id, full_name, jersey_number, position, nationality, bio)
values
  ('eng-p8', 'eng', 'Neville Uanivi', 8, 'AM', 'Namibia', 'Engineering captain and creative hub.'),
  ('eng-p10', 'eng', 'Austin Kavari', 10, 'ST', 'Namibia', 'Engineering striker with sharp movement.'),
  ('eng-p11', 'eng', 'Ronaldo Kariseb', 11, 'LW', 'Namibia', 'Direct winger for the Falcons.'),
  ('com-p8', 'com', 'Carlos Mbangu', 8, 'AM', 'Namibia', 'Commerce playmaker.'),
  ('com-p10', 'com', 'David Uusiku', 10, 'ST', 'Namibia', 'Commerce finisher.'),
  ('law-p8', 'law', 'Sherwin Mutoya', 8, 'AM', 'Namibia', 'Law captain and dead-ball specialist.'),
  ('law-p9', 'law', 'Victor Emvula', 9, 'RW', 'Namibia', 'Law wide creator.'),
  ('law-p10', 'law', 'Jefferson Mbango', 10, 'ST', 'Namibia', 'Clinical striker.'),
  ('edu-p8', 'edu', 'Sydney Nghikembua', 8, 'AM', 'Namibia', 'Education midfield engine.'),
  ('edu-p9', 'edu', 'Bonaventure Hamalwa', 9, 'RW', 'Namibia', 'Education goal threat.')
on conflict (id) do nothing;

insert into referees (id, full_name, experience, hometown)
values
  ('ref-1', 'Ref. Anna Iiyambo', 'CAF C', 'Windhoek'),
  ('ref-2', 'Ref. Festus Nghituwamata', 'University Elite', 'Swakopmund')
on conflict (id) do nothing;

insert into matches (id, matchday, kickoff_at, venue, home_team_id, away_team_id, referee_id, status)
values
  ('m1', 1, '2026-03-01T15:00:00Z', 'Innovation Arena', 'eng', 'law', 'ref-1', 'completed'),
  ('m4', 2, '2026-03-09T18:00:00Z', 'Justice Grounds', 'law', 'com', 'ref-2', 'completed'),
  ('m9', 4, '2026-04-18T15:00:00Z', 'Enterprise Park', 'com', 'edu', 'ref-1', 'upcoming')
on conflict (id) do nothing;

insert into match_lineups (match_id, team_id, player_id, is_starter)
values
  ('m1', 'eng', 'eng-p8', true),
  ('m1', 'eng', 'eng-p10', true),
  ('m1', 'eng', 'eng-p11', true),
  ('m1', 'law', 'law-p8', true),
  ('m1', 'law', 'law-p9', true),
  ('m1', 'law', 'law-p10', true),
  ('m4', 'law', 'law-p8', true),
  ('m4', 'law', 'law-p9', true),
  ('m4', 'law', 'law-p10', true),
  ('m4', 'com', 'com-p8', true),
  ('m4', 'com', 'com-p10', true)
on conflict do nothing;

insert into match_events (id, match_id, team_id, player_id, event_type, minute, linked_goal_id)
values
  ('m1-goal-1', 'm1', 'eng', 'eng-p10', 'goal', 13, null),
  ('m1-goal-1-assist', 'm1', 'eng', 'eng-p8', 'assist', 13, 'm1-goal-1'),
  ('m1-goal-2', 'm1', 'law', 'law-p10', 'goal', 52, null),
  ('m1-goal-2-assist', 'm1', 'law', 'law-p9', 'assist', 52, 'm1-goal-2'),
  ('m1-goal-3', 'm1', 'eng', 'eng-p11', 'goal', 74, null),
  ('m4-goal-1', 'm4', 'law', 'law-p10', 'goal', 15, null),
  ('m4-goal-1-assist', 'm4', 'law', 'law-p8', 'assist', 15, 'm4-goal-1'),
  ('m4-goal-2', 'm4', 'com', 'com-p10', 'goal', 31, null),
  ('m4-goal-2-assist', 'm4', 'com', 'com-p8', 'assist', 31, 'm4-goal-2'),
  ('m4-card-1', 'm4', 'law', 'law-p9', 'yellow_card', 64, null)
on conflict (id) do nothing;


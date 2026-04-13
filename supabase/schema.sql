create table if not exists admin_users (
  id text primary key,
  email text not null unique,
  full_name text not null,
  password_hash text,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

create table if not exists teams (
  id text primary key,
  name text not null,
  short_name text not null,
  faculty text not null,
  coach text not null,
  venue text not null,
  founded integer not null,
  crest text,
  primary_color text not null default '#bb260b',
  secondary_color text not null default '#ff9d00',
  description text,
  captain_id text,
  created_at timestamptz not null default now()
);

create table if not exists players (
  id text primary key,
  team_id text not null references teams(id) on delete cascade,
  full_name text not null,
  jersey_number integer not null,
  position text not null,
  nationality text default 'Namibia',
  bio text,
  created_at timestamptz not null default now()
);

create table if not exists referees (
  id text primary key,
  full_name text not null,
  experience text,
  hometown text,
  created_at timestamptz not null default now()
);

create table if not exists matches (
  id text primary key,
  matchday integer not null,
  kickoff_at timestamptz not null,
  venue text not null,
  home_team_id text not null references teams(id) on delete cascade,
  away_team_id text not null references teams(id) on delete cascade,
  referee_id text references referees(id) on delete set null,
  status text not null check (status in ('upcoming', 'completed')),
  created_at timestamptz not null default now(),
  constraint different_teams check (home_team_id <> away_team_id)
);

create table if not exists match_lineups (
  id bigint generated always as identity primary key,
  match_id text not null references matches(id) on delete cascade,
  team_id text not null references teams(id) on delete cascade,
  player_id text not null references players(id) on delete cascade,
  is_starter boolean not null default true,
  created_at timestamptz not null default now(),
  unique (match_id, player_id)
);

create table if not exists match_substitutions (
  id text primary key,
  match_id text not null references matches(id) on delete cascade,
  team_id text not null references teams(id) on delete cascade,
  minute integer not null check (minute >= 0),
  player_out_id text not null references players(id) on delete cascade,
  player_in_id text not null references players(id) on delete cascade
);

create table if not exists match_events (
  id text primary key,
  match_id text not null references matches(id) on delete cascade,
  team_id text not null references teams(id) on delete cascade,
  player_id text not null references players(id) on delete cascade,
  event_type text not null check (event_type in ('goal', 'assist', 'yellow_card', 'red_card')),
  minute integer not null check (minute >= 0),
  linked_goal_id text,
  created_at timestamptz not null default now()
);

create or replace view standings_view as
with goal_tallies as (
  select
    m.id as match_id,
    m.home_team_id,
    m.away_team_id,
    count(*) filter (where e.event_type = 'goal' and e.team_id = m.home_team_id) as home_goals,
    count(*) filter (where e.event_type = 'goal' and e.team_id = m.away_team_id) as away_goals
  from matches m
  left join match_events e on e.match_id = m.id
  where m.status = 'completed'
  group by m.id, m.home_team_id, m.away_team_id
),
results as (
  select home_team_id as team_id, home_goals as gf, away_goals as ga,
    case when home_goals > away_goals then 3 when home_goals = away_goals then 1 else 0 end as points,
    case when home_goals > away_goals then 1 else 0 end as wins,
    case when home_goals = away_goals then 1 else 0 end as draws,
    case when home_goals < away_goals then 1 else 0 end as losses
  from goal_tallies
  union all
  select away_team_id as team_id, away_goals as gf, home_goals as ga,
    case when away_goals > home_goals then 3 when away_goals = home_goals then 1 else 0 end as points,
    case when away_goals > home_goals then 1 else 0 end as wins,
    case when away_goals = home_goals then 1 else 0 end as draws,
    case when away_goals < home_goals then 1 else 0 end as losses
  from goal_tallies
)
select
  t.id as team_id,
  t.name,
  count(r.team_id) as played,
  coalesce(sum(r.wins), 0) as wins,
  coalesce(sum(r.draws), 0) as draws,
  coalesce(sum(r.losses), 0) as losses,
  coalesce(sum(r.gf), 0) as goals_for,
  coalesce(sum(r.ga), 0) as goals_against,
  coalesce(sum(r.gf - r.ga), 0) as goal_difference,
  coalesce(sum(r.points), 0) as points
from teams t
left join results r on r.team_id = t.id
group by t.id, t.name;

create or replace view player_stats_view as
select
  p.id as player_id,
  p.full_name,
  p.team_id,
  count(distinct ml.match_id) as appearances,
  count(*) filter (where me.event_type = 'goal') as goals,
  count(*) filter (where me.event_type = 'assist') as assists,
  count(*) filter (where me.event_type = 'yellow_card') as yellow_cards,
  count(*) filter (where me.event_type = 'red_card') as red_cards
from players p
left join match_lineups ml on ml.player_id = p.id
left join match_events me on me.player_id = p.id
group by p.id, p.full_name, p.team_id;


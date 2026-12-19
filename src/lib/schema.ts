// Database schema. Applied automatically (idempotent) the first time the app talks to the database.
// You can also paste it into the Supabase SQL editor; running it twice is safe.
export const SCHEMA = /* sql */ `
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  first_name text not null,
  last_name text not null,
  age_range text,
  gender text,
  consent_at timestamptz not null,
  ref text,
  lang text default 'de',
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists login_tokens (
  token_hash text primary key,
  profile_id uuid not null references profiles(id) on delete cascade,
  next_path text,
  expires_at timestamptz not null,
  used_at timestamptz
);

create table if not exists studios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  address text not null default '',
  district text not null default '',
  disciplines text[] not null default '{}',
  website text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  logo text,
  website text not null default '',
  show_on_home boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists challenges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  brand_id uuid not null references brands(id) on delete cascade,
  title_de text not null,
  title_en text not null default '',
  description_de text not null default '',
  description_en text not null default '',
  stamps_required int not null default 6,
  min_spots int not null default 1,
  discipline_minimums jsonb not null default '{}'::jsonb,
  voucher_code text not null default '',
  voucher_text_de text not null default '',
  voucher_text_en text not null default '',
  shop_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists voucher_codes (
  id bigserial primary key,
  challenge_id uuid not null references challenges(id) on delete cascade,
  code text not null,
  assigned_to uuid references profiles(id) on delete set null,
  assigned_at timestamptz,
  unique (challenge_id, code)
);

create table if not exists enrollments (
  profile_id uuid not null references profiles(id) on delete cascade,
  challenge_id uuid not null references challenges(id) on delete cascade,
  joined_at timestamptz not null default now(),
  completed_at timestamptz,
  voucher_code text,
  primary key (profile_id, challenge_id)
);

create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  studio_id uuid not null references studios(id) on delete cascade,
  challenge_id uuid not null references challenges(id) on delete cascade,
  day date not null,
  first_time boolean,
  created_at timestamptz not null default now(),
  unique (profile_id, studio_id, day)
);

create table if not exists events (
  id bigserial primary key,
  profile_id uuid references profiles(id) on delete cascade,
  type text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Added Dec 2026: studio profiles (map pin, description, offer, photo) and reviews.
alter table studios add column if not exists lat double precision;
alter table studios add column if not exists lng double precision;
alter table studios add column if not exists description_de text not null default '';
alter table studios add column if not exists description_en text not null default '';
alter table studios add column if not exists offer_de text not null default '';
alter table studios add column if not exists offer_en text not null default '';
alter table studios add column if not exists instagram text not null default '';
alter table studios add column if not exists photo text;

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references studios(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (studio_id, profile_id)
);
alter table reviews enable row level security;

-- Added Dec 2026: which class the visitor took (for studios with several disciplines).
alter table checkins add column if not exists discipline text;
alter table checkins add column if not exists voided_at timestamptz;
alter table enrollments add column if not exists hidden_at timestamptz;

-- Added Dec 2026: brands can introduce themselves on their challenge page.
alter table brands add column if not exists about_de text not null default '';
alter table brands add column if not exists about_en text not null default '';
alter table brands add column if not exists active boolean not null default true;
alter table studios add column if not exists opening_hours text not null default '';
alter table studios add column if not exists logo text;
alter table studios add column if not exists deleted_at timestamptz;
alter table brands add column if not exists deleted_at timestamptz;
alter table challenges add column if not exists deleted_at timestamptz;
-- Secret part of the QR poster link, so check-in links can't be guessed from the studio name.
alter table studios add column if not exists checkin_key text not null default substr(md5(random()::text || clock_timestamp()::text), 1, 12);

create index if not exists checkins_profile_idx on checkins(profile_id);
create index if not exists checkins_challenge_idx on checkins(challenge_id);
create index if not exists events_type_idx on events(type, created_at);

-- Row Level Security: on, with no policies. Supabase's public API therefore exposes nothing;
-- the app talks to the database server-side with the database password.
alter table profiles enable row level security;
alter table login_tokens enable row level security;
alter table studios enable row level security;
alter table brands enable row level security;
alter table challenges enable row level security;
alter table voucher_codes enable row level security;
alter table enrollments enable row level security;
alter table checkins enable row level security;
alter table events enable row level security;
-- Brand profiles (Dec 2026): Instagram, short bio, cover + gallery photos, shop products.
alter table brands add column if not exists instagram text not null default '';
alter table brands add column if not exists tagline_de text not null default '';
alter table brands add column if not exists tagline_en text not null default '';
alter table brands add column if not exists shop_domain text not null default '';
alter table brands add column if not exists show_stats boolean not null default false;
alter table brands add column if not exists tags text[] not null default '{}';
create table if not exists brand_media (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  kind text not null default 'photo',
  image text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists brand_media_brand_idx on brand_media(brand_id, kind, position);
alter table brand_media enable row level security;
create table if not exists brand_products (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  name text not null,
  price numeric,
  currency text not null default 'EUR',
  url text not null default '',
  image text,
  image_url text not null default '',
  source text not null default 'manual',
  available boolean not null default true,
  position int not null default 0,
  refreshed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists brand_products_brand_idx on brand_products(brand_id, position);
alter table brand_products enable row level security;
-- Contact form: kept as a backup copy of what was emailed (and for simple rate limiting).
create table if not exists contact_messages (
  id bigserial primary key,
  profile_id uuid references profiles(id) on delete set null,
  name text not null default '',
  email text not null,
  message text not null,
  ip text not null default '',
  created_at timestamptz not null default now()
);
alter table contact_messages enable row level security;
`;

export const SEED = /* sql */ `
insert into studios (slug, name, address, district, disciplines, website, lat, lng, description_de, description_en, offer_de, offer_en) values
  ('sample-pilates', 'Sample Pilates Studio', 'Leopoldstraße 10, 80802 München', 'Schwabing', '{pilates}', '', 48.1546, 11.5838,
   'Helles Boutique-Studio mit Matten- und Reformer-Kursen in kleinen Gruppen.', 'Bright boutique studio with mat and reformer classes in small groups.',
   'Erste Stunde für Circuit-Teilnehmer 15 € · Wellpass & USC', 'First class for Circuit members €15 · Wellpass & USC'),
  ('sample-run-club', 'Sample Run Club', 'Treffpunkt Chinesischer Turm, Englischer Garten, 80538 München', 'Lehel', '{running}', '', 48.1527, 11.5921,
   'Jeden Mittwoch 19 Uhr: 5 oder 8 km durch den Englischen Garten, danach Kaffee.', 'Every Wednesday 7 pm: 5 or 8 km through the English Garden, coffee afterwards.',
   'Kostenlos, einfach vorbeikommen', 'Free, just show up'),
  ('sample-boulder', 'Sample Boulder Hall', 'Rosenheimer Straße 50, 81669 München', 'Haidhausen', '{bouldering,strength}', '', 48.1291, 11.5941,
   'Boulderhalle mit Kraftbereich und Café.', 'Bouldering gym with a strength area and a café.',
   'Schnuppertag inkl. Schuhe 12 €', 'Taster day incl. shoes €12');

insert into brands (slug, name, website, about_de, about_en) values ('sample-drinks', 'Sample Drinks', 'https://example.com',
  'Sample Drinks macht natürliche Erfrischung für aktive Menschen. Hier stellt sich die Marke in ein paar Sätzen vor.',
  'Sample Drinks makes natural refreshment for active people. This is where the brand introduces itself in a few sentences.');

insert into challenges (slug, brand_id, title_de, title_en, description_de, description_en, discipline_minimums,
  voucher_code, voucher_text_de, voucher_text_en, shop_url)
select 'sample-hydration', id, 'Sample Hydration Challenge', 'Sample Hydration Challenge',
  'Sammle 6 Stempel an mindestens 3 verschiedenen Spots, davon mindestens 1x Pilates.',
  'Collect 6 stamps at 3 or more different spots, including at least 1 Pilates class.',
  '{"pilates": 1}'::jsonb, 'CIRCUIT20', '20 % Rabatt auf deine Bestellung', '20% off your order', 'https://example.com/shop'
from brands where slug = 'sample-drinks';
`;

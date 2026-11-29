create table public.showrooms (
  id uuid primary key default gen_random_uuid(),
  city text not null, area text, status text not null default 'open' check (status in ('open','coming_soon')),
  address text, phone text, hours text, sort_order int not null default 0, created_at timestamptz not null default now());
grant select on public.showrooms to anon, authenticated; grant insert, update, delete on public.showrooms to authenticated; grant all on public.showrooms to service_role;
alter table public.showrooms enable row level security;
create policy "public read showrooms" on public.showrooms for select using (true);
create policy "admin write showrooms" on public.showrooms for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

insert into public.showrooms (city, area, status, address, phone, hours, sort_order) values
('Lagos','Victoria Island','open','Plot 14, Adeola Odeku Street, Victoria Island, Lagos','+234 803 782 8351',E'Monday–Friday: 9:00 AM–6:00 PM\nSaturday: 10:00 AM–4:00 PM',1),
('Port Harcourt','Trans-Amadi','open','Trans-Amadi Industrial Layout, Port Harcourt, Rivers State','+234 803 782 8351',E'Monday–Friday: 9:00 AM–6:00 PM\nSaturday: 10:00 AM–4:00 PM',2),
('Abuja','Federal Capital Territory','coming_soon','Abuja, FCT — Location to be announced','+234 803 782 8351','Opening Soon',3);

create table public.dealer_applications (
  id uuid primary key default gen_random_uuid(), ref text not null unique,
  full_name text not null, company_name text not null, business_address text not null,
  city text not null, other_city text, email text not null, phone text not null, additional_info text,
  status text not null default 'New' check (status in ('New','Under Review','Contacted','Approved','Declined','Archived')),
  notes text, email_status text not null default 'pending', email_error text,
  created_at timestamptz not null default now());
grant select, update, delete on public.dealer_applications to authenticated; grant all on public.dealer_applications to service_role;
alter table public.dealer_applications enable row level security;
create policy "admin dealers" on public.dealer_applications for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
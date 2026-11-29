create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create or replace function public.handle_first_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.handle_first_admin();
create or replace function public.admin_exists() returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.user_roles where role='admin') $$;
grant execute on function public.admin_exists() to anon, authenticated;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  catalog text not null check (catalog in ('tiles','furniture')),
  kind text not null default 'material' check (kind in ('material','application','furniture','space')),
  name text not null, slug text not null, sort_order int not null default 0, active boolean not null default true,
  created_at timestamptz not null default now(), unique(catalog, slug));
grant select on public.categories to anon, authenticated; grant insert, update, delete on public.categories to authenticated; grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "public read active cats" on public.categories for select using (active or public.has_role(auth.uid(),'admin'));
create policy "admin write cats" on public.categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  catalog text not null check (catalog in ('tiles','furniture')),
  slug text not null unique, name text not null, collection text, sku text, description text,
  material text, dimensions text, sizes text[] not null default '{}', color text, finish text, style text,
  brand text, materials text, upholstery text, suitability text,
  specs jsonb not null default '[]'::jsonb, documents jsonb not null default '[]'::jsonb,
  price numeric, currency text not null default 'NGN',
  price_mode text not null default 'request_quote' check (price_mode in ('price','request_price','request_quote')),
  price_unit text, units text[] not null default '{units}',
  status text not null default 'published' check (status in ('published','draft','archived')),
  featured boolean not null default false, featured_order int not null default 0,
  tags text[] not null default '{}', images text[] not null default '{}', related uuid[] not null default '{}',
  seo_title text, seo_description text, is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index on public.products(catalog, status);
grant select on public.products to anon, authenticated; grant insert, update, delete on public.products to authenticated; grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public read published" on public.products for select using (status='published' or public.has_role(auth.uid(),'admin'));
create policy "admin write products" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.product_categories (product_id uuid references public.products(id) on delete cascade, category_id uuid references public.categories(id) on delete cascade, primary key(product_id, category_id));
create index on public.product_categories(category_id);
grant select on public.product_categories to anon, authenticated; grant insert, update, delete on public.product_categories to authenticated; grant all on public.product_categories to service_role;
alter table public.product_categories enable row level security;
create policy "public read pc" on public.product_categories for select using (true);
create policy "admin write pc" on public.product_categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.enquiry_types (id uuid primary key default gen_random_uuid(), form text not null check (form in ('contact','quote')), name text not null, sort_order int not null default 0, active boolean not null default true);
grant select on public.enquiry_types to anon, authenticated; grant insert, update, delete on public.enquiry_types to authenticated; grant all on public.enquiry_types to service_role;
alter table public.enquiry_types enable row level security;
create policy "public read et" on public.enquiry_types for select using (active or public.has_role(auth.uid(),'admin'));
create policy "admin write et" on public.enquiry_types for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.enquiries (
  id uuid primary key default gen_random_uuid(), ref text not null unique,
  kind text not null check (kind in ('contact','quote','project')),
  full_name text not null, email text not null, phone text not null, company text,
  enquiry_type text not null, project_location text, application text, message text not null,
  status text not null default 'New' check (status in ('New','In Progress','Quoted','Completed','Archived')),
  notes text, email_status text not null default 'pending', email_error text,
  created_at timestamptz not null default now());
grant select, update, delete on public.enquiries to authenticated; grant all on public.enquiries to service_role;
alter table public.enquiries enable row level security;
create policy "admin enquiries" on public.enquiries for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.enquiry_items (id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries(id) on delete cascade, product_id uuid references public.products(id) on delete set null, product_name text not null, sku text, catalog text, quantity numeric not null, unit text not null);
grant select on public.enquiry_items to authenticated; grant all on public.enquiry_items to service_role;
alter table public.enquiry_items enable row level security;
create policy "admin items" on public.enquiry_items for select to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.site_settings (key text primary key, value jsonb not null);
grant select on public.site_settings to anon, authenticated; grant insert, update, delete on public.site_settings to authenticated; grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "public read settings" on public.site_settings for select using (key <> 'notification_email' or public.has_role(auth.uid(),'admin'));
create policy "admin write settings" on public.site_settings for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.leaders (id uuid primary key default gen_random_uuid(), name text not null, role text not null, bio text, photo_url text, sort_order int not null default 0);
grant select on public.leaders to anon, authenticated; grant insert, update, delete on public.leaders to authenticated; grant all on public.leaders to service_role;
alter table public.leaders enable row level security;
create policy "public read leaders" on public.leaders for select using (true);
create policy "admin write leaders" on public.leaders for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.certifications (id uuid primary key default gen_random_uuid(), name text not null, description text, visible boolean not null default true, sort_order int not null default 0);
grant select on public.certifications to anon, authenticated; grant insert, update, delete on public.certifications to authenticated; grant all on public.certifications to service_role;
alter table public.certifications enable row level security;
create policy "public read certs" on public.certifications for select using (visible or public.has_role(auth.uid(),'admin'));
create policy "admin write certs" on public.certifications for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "read product images" on storage.objects for select using (bucket_id='product-images');
create policy "admin upload images" on storage.objects for insert to authenticated with check (bucket_id='product-images' and public.has_role(auth.uid(),'admin'));
create policy "admin update images" on storage.objects for update to authenticated using (bucket_id='product-images' and public.has_role(auth.uid(),'admin'));
create policy "admin delete images" on storage.objects for delete to authenticated using (bucket_id='product-images' and public.has_role(auth.uid(),'admin'));

insert into public.categories (catalog, kind, name, slug, sort_order) values
('tiles','material','Marble','marble',1),('tiles','material','Stone','stone',2),('tiles','material','Wood','wood',3),('tiles','material','Cement','cement',4),('tiles','material','Clay','clay',5),('tiles','material','Metal','metal',6),
('tiles','application','Floor','floor',1),('tiles','application','Wall','wall',2),('tiles','application','Outdoor','outdoor',3),('tiles','application','Large Format','large-format',4),('tiles','application','Bathroom','bathroom',5),('tiles','application','Kitchen','kitchen',6),('tiles','application','Commercial','commercial',7),
('furniture','furniture','Sofas','sofas',1),('furniture','furniture','Armchairs','armchairs',2),('furniture','furniture','Bedroom','bedroom',3);

insert into public.products (catalog, slug, name, collection, sku, description, material, dimensions, sizes, color, finish, style, suitability, units, price_unit, featured, featured_order, tags, is_sample, status) values
('tiles','calacatta-gold-sample','Calacatta Gold (Sample)','Marble Essence','SAMPLE-T001','Sample listing — a warm white marble-effect porcelain with soft golden veining. Replace with approved product information.','Marble effect','120 x 260 cm','{"120x260 cm","60x120 cm"}','White / Gold','Polished','Classic','Indoor','{"m²","boxes"}','m²',true,1,'{"veined","luxury"}',true,'draft'),
('tiles','nordic-oak-sample','Nordic Oak (Sample)','Timber Line','SAMPLE-T002','Sample listing — a natural oak wood-effect porcelain plank. Replace with approved product information.','Wood effect','20 x 120 cm','{"20x120 cm"}','Natural Oak','Matt','Contemporary','Indoor','{"m²","boxes"}','m²',true,2,'{"plank","warm"}',true,'draft'),
('tiles','lava-stone-sample','Lava Stone (Sample)','Terra','SAMPLE-T003','Sample listing — a textured grey stone-effect porcelain. Replace with approved product information.','Stone effect','60 x 120 cm','{"60x120 cm","90x90 cm"}','Grey','Natural','Minimal','Indoor & Outdoor','{"m²","boxes"}','m²',true,3,'{"textured"}',true,'draft'),
('tiles','urban-cement-sample','Urban Cement (Sample)','Concrete Studio','SAMPLE-T004','Sample listing — a soft cement-effect porcelain for contemporary spaces. Replace with approved product information.','Cement effect','60 x 60 cm','{"60x60 cm","120x120 cm"}','Warm Grey','Matt','Industrial','Indoor','{"m²","boxes"}','m²',false,0,'{"urban"}',true,'draft'),
('tiles','terracotta-clay-sample','Terracotta Clay (Sample)','Origen','SAMPLE-T005','Sample listing — a handcrafted-look clay-effect tile. Replace with approved product information.','Clay effect','30 x 30 cm','{"30x30 cm"}','Terracotta','Satin','Mediterranean','Indoor & Outdoor','{"m²","boxes"}','m²',false,0,'{"handmade"}',true,'draft'),
('tiles','oxide-metal-sample','Oxide Metal (Sample)','Forge','SAMPLE-T006','Sample listing — a metal-effect porcelain with oxidised bronze tones. Replace with approved product information.','Metal effect','60 x 120 cm','{"60x120 cm"}','Bronze','Lappato','Industrial','Indoor','{"m²","boxes"}','m²',false,0,'{"feature wall"}',true,'draft'),
('furniture','lagoon-sofa-sample','Lagoon Sofa (Sample)','Lounge','SAMPLE-F001','Sample listing — a low, deep three-seat sofa. Replace with approved product information.',null,null,'{}','Sand','Bouclé','Modern',null,'{"units"}','unit',true,4,'{"3-seat"}',true,'draft'),
('furniture','arc-armchair-sample','Arc Armchair (Sample)','Lounge','SAMPLE-F002','Sample listing — a sculptural lounge armchair. Replace with approved product information.',null,null,'{}','Cognac','Leather','Modern',null,'{"units"}','unit',true,5,'{"lounge"}',true,'draft'),
('furniture','haven-bed-sample','Haven Bed (Sample)','Rest','SAMPLE-F003','Sample listing — an upholstered king-size bed frame. Replace with approved product information.',null,null,'{}','Stone','Linen','Contemporary',null,'{"units"}','unit',false,0,'{"king"}',true,'draft');

update public.products set images = array['/images/p-'||split_part(slug,'-sample',1)||'.jpg'];
update public.products set materials='Bouclé upholstery, hardwood frame', upholstery='Fixed cushions' where slug='lagoon-sofa-sample';

insert into public.product_categories select p.id, c.id from public.products p join public.categories c on c.catalog=p.catalog and (
 (p.slug like 'calacatta%' and c.slug in ('marble','floor','wall','bathroom','large-format')) or
 (p.slug like 'nordic%' and c.slug in ('wood','floor')) or
 (p.slug like 'lava%' and c.slug in ('stone','floor','outdoor','commercial')) or
 (p.slug like 'urban%' and c.slug in ('cement','floor','wall','commercial','kitchen')) or
 (p.slug like 'terracotta%' and c.slug in ('clay','floor','outdoor','kitchen')) or
 (p.slug like 'oxide%' and c.slug in ('metal','wall','commercial')) or
 (p.slug like 'lagoon%' and c.slug='sofas') or (p.slug like 'arc%' and c.slug='armchairs') or (p.slug like 'haven%' and c.slug='bedroom'));

insert into public.enquiry_types (form, name, sort_order) values
('quote','Tile Pricing',1),('quote','Furniture Pricing',2),('quote','Project / Bulk Order',3),('quote','General Enquiry',4),('quote','Other',5),
('contact','Tiles',1),('contact','Furniture',2),('contact','Pricing / Quote Request',3),('contact','Project / Bulk Order',4),('contact','Showroom Enquiry',5),('contact','Partnership',6),('contact','General Enquiry',7),('contact','Other',8);

insert into public.site_settings values
('notification_email','"vincent.mulka@gmail.com"'),
('contact','{"email":"info@tauperegam.com","phone":"+234 803 782 8351"}'),
('showrooms','["Lagos — Victoria Island","Port Harcourt"]'),
('homepage','{"headline":"Surfaces That Define Extraordinary Spaces.","subtext":"Creating beautiful spaces, one tile at a time. Premium Spanish ceramic and porcelain tiles from TAU Cerámica, exclusively distributed in Nigeria."}');

insert into public.leaders (name, role, bio, sort_order) values
('Onyirioha Nduka','Managing Director','Luxury goods distribution and brand development expert.',1),
('Opara Prosper','Operations Director','Manages logistics, warehousing, and customer fulfillment across Lagos and Port Harcourt.',2);

insert into public.certifications (name, description, sort_order) values
('LEED','Supports green building compliance under LEED-related criteria.',1),
('ISO 9001','Quality management systems standard.',2),
('FloorScore','Indoor air quality certification for flooring.',3),
('EPD','Environmental Product Declaration.',4);
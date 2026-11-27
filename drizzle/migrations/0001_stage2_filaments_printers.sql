
-- helper: same-org profiles
create or replace function public.shares_org(_user uuid) returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from organization_members a join organization_members b on a.organization_id=b.organization_id where a.user_id=auth.uid() and b.user_id=_user)
$$;
create policy "co-members read profiles" on public.profiles for select to authenticated using (public.shares_org(id));

create or replace function public.norm_name(t text) returns text language sql immutable as $$ select lower(regexp_replace(trim(t), '[\s\-_\.]+', '', 'g')) $$;

-- ===== catalog =====
create table public.filament_types(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  notes text, active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(id, organization_id));
create unique index filament_types_uniq on public.filament_types(organization_id, public.norm_name(name));

create table public.filament_brands(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  website text, active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(id, organization_id));
create unique index filament_brands_uniq on public.filament_brands(organization_id, public.norm_name(name));

create table public.filament_colors(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  hex text check (hex is null or hex ~ '^#[0-9A-Fa-f]{6}$'),
  brand_id uuid, brand_reference text, description text,
  created_at timestamptz not null default now(),
  unique(id, organization_id),
  foreign key (brand_id, organization_id) references public.filament_brands(id, organization_id));
create unique index filament_colors_uniq on public.filament_colors(organization_id, public.norm_name(name), coalesce(brand_id,'00000000-0000-0000-0000-000000000000'::uuid));

create table public.filaments(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 120),
  type_id uuid not null, brand_id uuid, color_id uuid,
  color_code text,
  diameter_mm numeric(4,2) not null default 1.75 check (diameter_mm > 0),
  default_spool_g numeric(10,2) check (default_spool_g is null or default_spool_g > 0),
  min_stock_g numeric(10,2) not null default 0 check (min_stock_g >= 0),
  description text, image_path text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(id, organization_id),
  foreign key (type_id, organization_id) references public.filament_types(id, organization_id),
  foreign key (brand_id, organization_id) references public.filament_brands(id, organization_id),
  foreign key (color_id, organization_id) references public.filament_colors(id, organization_id));
create trigger filaments_updated before update on public.filaments for each row execute function public.set_updated_at();

create table public.filament_purchases(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  filament_id uuid not null,
  spool_count int not null check (spool_count between 1 and 200),
  net_weight_g numeric(10,2) not null check (net_weight_g > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  total_price numeric(12,2) not null check (total_price >= 0),
  purchase_date date not null,
  supplier text, invoice_ref text, notes text,
  payable_id uuid, -- reservado p/ integração futura com Financeiro
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  unique(id, organization_id),
  foreign key (filament_id, organization_id) references public.filaments(id, organization_id));

create sequence public.filament_spool_code_seq;
create table public.filament_spools(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  filament_id uuid not null,
  purchase_id uuid,
  code text not null default ('R-' || lpad(nextval('public.filament_spool_code_seq')::text, 5, '0')),
  original_weight_g numeric(10,2) not null check (original_weight_g > 0),
  available_g numeric(10,2) not null default 0 check (available_g >= 0),
  acquisition_cost numeric(12,2) not null check (acquisition_cost >= 0),
  cost_per_g numeric(14,6) generated always as (acquisition_cost / original_weight_g) stored,
  purchase_date date not null,
  supplier text, lot_number text, notes text,
  status text not null default 'active' check (status in ('active','empty','archived')),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  unique(id, organization_id), unique(organization_id, code),
  foreign key (filament_id, organization_id) references public.filaments(id, organization_id),
  foreign key (purchase_id, organization_id) references public.filament_purchases(id, organization_id));

create type public.movement_kind as enum ('entry','consumption','loss','adjust_in','adjust_out');
create table public.inventory_movements(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  spool_id uuid not null,
  filament_id uuid not null,
  kind public.movement_kind not null,
  quantity_g numeric(10,2) not null check (quantity_g > 0),
  balance_before_g numeric(10,2) not null,
  balance_after_g numeric(10,2) not null check (balance_after_g >= 0),
  occurred_at timestamptz not null default now(),
  reason text, notes text, reference text,
  corrects_movement_id uuid references public.inventory_movements(id),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  foreign key (spool_id, organization_id) references public.filament_spools(id, organization_id),
  foreign key (filament_id, organization_id) references public.filaments(id, organization_id));
create index inv_mov_org_time on public.inventory_movements(organization_id, occurred_at desc);
create unique index inv_mov_one_correction on public.inventory_movements(corrects_movement_id) where corrects_movement_id is not null;

-- ===== printers =====
create type public.printer_status as enum ('available','operating','maintenance','inactive');
create table public.printers(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  brand text not null, model text not null,
  serial_number text, acquired_on date,
  initial_hours numeric(10,2) not null default 0 check (initial_hours >= 0),
  status public.printer_status not null default 'available',
  notes text, image_path text,
  integration_provider text, -- futuro: camada de integração (sem credenciais aqui)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(id, organization_id));
create trigger printers_updated before update on public.printers for each row execute function public.set_updated_at();

create table public.printer_cost_versions(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  printer_id uuid not null,
  acquisition_value numeric(12,2) check (acquisition_value is null or acquisition_value > 0),
  residual_value numeric(12,2) check (residual_value is null or residual_value >= 0),
  lifetime_hours numeric(10,2) check (lifetime_hours is null or lifetime_hours > 0),
  rated_power_w numeric(8,2) check (rated_power_w is null or rated_power_w > 0),
  avg_kwh_per_hour numeric(8,4) check (avg_kwh_per_hour is null or avg_kwh_per_hour > 0),
  maintenance_reserve_per_hour numeric(10,4) check (maintenance_reserve_per_hour is null or maintenance_reserve_per_hour >= 0),
  energy_notes text, change_reason text,
  effective_from timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  check (residual_value is null or acquisition_value is null or residual_value < acquisition_value),
  foreign key (printer_id, organization_id) references public.printers(id, organization_id));
create index pcv_printer on public.printer_cost_versions(printer_id, effective_from desc);

create type public.maintenance_kind as enum ('preventive','corrective','part_replacement','cleaning','calibration','other');
create table public.printer_maintenance(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  printer_id uuid not null,
  performed_on date not null,
  kind public.maintenance_kind not null,
  description text not null check (length(trim(description)) > 0),
  cost numeric(12,2) not null default 0 check (cost >= 0),
  hours_at numeric(10,2) check (hours_at is null or hours_at >= 0),
  parts_replaced text,
  next_due_on date, next_due_hours numeric(10,2),
  notes text,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  foreign key (printer_id, organization_id) references public.printers(id, organization_id));

create table public.printer_operation_logs(
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  printer_id uuid not null,
  logged_on date not null,
  hours numeric(10,2) not null check (hours <> 0 and hours between -10000 and 10000),
  kind text not null default 'manual' check (kind in ('manual','correction','production')),
  production_run_id uuid, -- futuro: vínculo com ordens de produção
  notes text,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  check (kind = 'correction' or hours > 0),
  foreign key (printer_id, organization_id) references public.printers(id, organization_id));

create or replace function public.check_printer_hours() returns trigger language plpgsql security definer set search_path=public as $$
declare total numeric;
begin
  select p.initial_hours + coalesce((select sum(hours) from printer_operation_logs where printer_id=p.id),0) + new.hours
    into total from printers p where p.id=new.printer_id;
  if total < 0 then raise exception 'negative_hours'; end if;
  if new.kind='correction' and coalesce(trim(new.notes),'')='' then raise exception 'reason_required'; end if;
  return new;
end $$;
create trigger printer_logs_check before insert on public.printer_operation_logs for each row execute function public.check_printer_hours();

-- ===== views =====
create view public.filament_stock with (security_invoker = true) as
select f.id as filament_id, f.organization_id,
  count(s.id) filter (where s.status='active' and s.available_g > 0) as spools_available,
  count(s.id) as spools_total,
  coalesce(sum(s.available_g) filter (where s.status <> 'archived'),0) as available_g,
  coalesce(sum(s.available_g * s.cost_per_g) filter (where s.status <> 'archived'),0) as stock_value,
  case when sum(s.original_weight_g) > 0 then sum(s.acquisition_cost)/sum(s.original_weight_g) end as avg_cost_per_g
from public.filaments f left join public.filament_spools s on s.filament_id=f.id
group by f.id, f.organization_id;

create view public.printer_overview with (security_invoker = true) as
select p.id as printer_id, p.organization_id,
  p.initial_hours + coalesce((select sum(l.hours) from public.printer_operation_logs l where l.printer_id=p.id),0) as total_hours,
  (select coalesce(sum(m.cost),0) from public.printer_maintenance m where m.printer_id=p.id) as maintenance_cost,
  (select max(m.performed_on) from public.printer_maintenance m where m.printer_id=p.id) as last_maintenance_on,
  (select min(m.next_due_on) from public.printer_maintenance m where m.printer_id=p.id and m.next_due_on >= current_date) as next_maintenance_on
from public.printers p;

-- ===== RPCs (stock is changed only here) =====
create or replace function public.record_movement(_spool uuid, _kind public.movement_kind, _qty numeric, _occurred_at timestamptz default now(), _reason text default null, _notes text default null, _reference text default null, _corrects uuid default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare s filament_spools; nb numeric; mid uuid;
begin
  select * into s from filament_spools where id=_spool for update;
  if not found or not is_org_member(s.organization_id) then raise exception 'permission denied'; end if;
  if _qty is null or _qty <= 0 then raise exception 'invalid_quantity'; end if;
  if s.status='archived' then raise exception 'spool_archived'; end if;
  if _kind in ('adjust_in','adjust_out') and coalesce(trim(_reason),'')='' then raise exception 'reason_required'; end if;
  nb := case when _kind in ('entry','adjust_in') then s.available_g + _qty else s.available_g - _qty end;
  if nb < 0 then raise exception 'insufficient_stock'; end if;
  if _kind='entry' and nb > s.original_weight_g then raise exception 'exceeds_original'; end if;
  insert into inventory_movements(organization_id, spool_id, filament_id, kind, quantity_g, balance_before_g, balance_after_g, occurred_at, reason, notes, reference, corrects_movement_id)
  values (s.organization_id, s.id, s.filament_id, _kind, _qty, s.available_g, nb, coalesce(_occurred_at, now()), nullif(trim(_reason),''), nullif(trim(_notes),''), nullif(trim(_reference),''), _corrects)
  returning id into mid;
  update filament_spools set available_g=nb, status = case when nb=0 then 'empty' else 'active' end where id=s.id;
  return mid;
end $$;

create or replace function public.correct_movement(_movement uuid, _reason text) returns uuid language plpgsql security definer set search_path=public as $$
declare m inventory_movements; k movement_kind;
begin
  select * into m from inventory_movements where id=_movement;
  if not found or not is_org_member(m.organization_id) then raise exception 'permission denied'; end if;
  if m.corrects_movement_id is not null then raise exception 'cannot_correct_correction'; end if;
  if exists(select 1 from inventory_movements where corrects_movement_id=_movement) then raise exception 'already_corrected'; end if;
  if coalesce(trim(_reason),'')='' then raise exception 'reason_required'; end if;
  k := case when m.kind in ('entry','adjust_in') then 'adjust_out'::movement_kind else 'adjust_in'::movement_kind end;
  return record_movement(m.spool_id, k, m.quantity_g, now(), 'Correção: ' || trim(_reason), null, null, _movement);
end $$;

create or replace function public.create_spool(_filament uuid, _original numeric, _available numeric, _cost numeric, _purchase_date date, _supplier text default null, _lot text default null, _notes text default null, _purchase uuid default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare f filaments; sid uuid;
begin
  select * into f from filaments where id=_filament;
  if not found or not is_org_member(f.organization_id) then raise exception 'permission denied'; end if;
  if _original is null or _original <= 0 then raise exception 'invalid_weight'; end if;
  if _available is null or _available < 0 or _available > _original then raise exception 'invalid_available'; end if;
  if _cost is null or _cost < 0 then raise exception 'invalid_cost'; end if;
  insert into filament_spools(organization_id, filament_id, purchase_id, original_weight_g, available_g, acquisition_cost, purchase_date, supplier, lot_number, notes, status)
  values (f.organization_id, f.id, _purchase, _original, 0, _cost, _purchase_date, nullif(trim(_supplier),''), nullif(trim(_lot),''), nullif(trim(_notes),''), case when _available=0 then 'empty' else 'active' end)
  returning id into sid;
  if _available > 0 then
    perform record_movement(sid, 'entry', _available, _purchase_date::timestamptz, case when _purchase is null then 'Cadastro de rolo' else 'Compra' end, null, null, null);
  end if;
  return sid;
end $$;

create or replace function public.register_purchase(_filament uuid, _count int, _net numeric, _unit_price numeric, _purchase_date date, _supplier text default null, _invoice text default null, _lot text default null, _notes text default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare f filaments; pid uuid; i int;
begin
  select * into f from filaments where id=_filament;
  if not found or not is_org_member(f.organization_id) then raise exception 'permission denied'; end if;
  if _count is null or _count < 1 or _count > 200 then raise exception 'invalid_count'; end if;
  insert into filament_purchases(organization_id, filament_id, spool_count, net_weight_g, unit_price, total_price, purchase_date, supplier, invoice_ref, notes)
  values (f.organization_id, f.id, _count, _net, _unit_price, round(_unit_price*_count,2), _purchase_date, nullif(trim(_supplier),''), nullif(trim(_invoice),''), nullif(trim(_notes),''))
  returning id into pid;
  for i in 1.._count loop
    perform create_spool(_filament, _net, _net, _unit_price, _purchase_date, _supplier, _lot, null, pid);
  end loop;
  return pid;
end $$;

revoke execute on function public.record_movement, public.correct_movement, public.create_spool, public.register_purchase from public, anon;
grant execute on function public.record_movement, public.correct_movement, public.create_spool, public.register_purchase to authenticated;

-- ===== grants + RLS =====
grant select, insert, update, delete on public.filament_types, public.filament_brands, public.filament_colors, public.filaments, public.printers to authenticated;
grant select on public.filament_purchases, public.inventory_movements to authenticated;
grant select, delete on public.filament_spools to authenticated;
grant update (supplier, lot_number, notes) on public.filament_spools to authenticated;
grant select, insert on public.printer_cost_versions, public.printer_operation_logs to authenticated;
grant select, insert, update, delete on public.printer_maintenance to authenticated;
grant select on public.filament_stock, public.printer_overview to authenticated;
grant all on public.filament_types, public.filament_brands, public.filament_colors, public.filaments, public.filament_purchases, public.filament_spools, public.inventory_movements, public.printers, public.printer_cost_versions, public.printer_maintenance, public.printer_operation_logs to service_role;
grant usage on sequence public.filament_spool_code_seq to authenticated, service_role;

do $$ declare t text; begin
  foreach t in array array['filament_types','filament_brands','filament_colors','filaments','printers','printer_maintenance'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "members read" on public.%I for select to authenticated using (public.is_org_member(organization_id))', t);
    execute format('create policy "members insert" on public.%I for insert to authenticated with check (public.is_org_member(organization_id))', t);
    execute format('create policy "members update" on public.%I for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id))', t);
    execute format('create policy "admins delete" on public.%I for delete to authenticated using (public.has_org_role(organization_id, array[''owner'',''admin'']::org_role[]))', t);
  end loop;
  foreach t in array array['filament_purchases','inventory_movements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "members read" on public.%I for select to authenticated using (public.is_org_member(organization_id))', t);
  end loop;
  foreach t in array array['printer_cost_versions','printer_operation_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "members read" on public.%I for select to authenticated using (public.is_org_member(organization_id))', t);
    execute format('create policy "members insert" on public.%I for insert to authenticated with check (public.is_org_member(organization_id) and created_by = auth.uid())', t);
  end loop;
end $$;
alter table public.filament_spools enable row level security;
create policy "members read" on public.filament_spools for select to authenticated using (public.is_org_member(organization_id));
create policy "members update" on public.filament_spools for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "admins delete" on public.filament_spools for delete to authenticated using (public.has_org_role(organization_id, array['owner','admin']::org_role[]));

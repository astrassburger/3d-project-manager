create type public.product_status as enum ('active','inactive','archived');
create type public.version_status as enum ('draft','active','obsolete');
create type public.extra_cost_kind as enum ('component','finishing','labor','packaging','other');

create table public.product_categories(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete restrict,
 name text not null check (length(trim(name)) between 1 and 80),
 active boolean not null default true,
 created_at timestamptz not null default now(),
 unique(organization_id,id)
);
create unique index product_categories_name_uq on public.product_categories(organization_id, public.norm_name(name));

create table public.products(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete restrict,
 name text not null check (length(trim(name)) between 1 and 120),
 sku text not null check (length(trim(sku)) between 1 and 60),
 category_id uuid,
 description text,
 image_path text,
 height_mm numeric(10,2) check (height_mm>0),
 width_mm numeric(10,2) check (width_mm>0),
 depth_mm numeric(10,2) check (depth_mm>0),
 est_weight_g numeric(12,2) check (est_weight_g>=0),
 status public.product_status not null default 'active',
 created_by uuid not null default auth.uid(),
 updated_by uuid not null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(organization_id,id),
 foreign key (organization_id,category_id) references public.product_categories(organization_id,id) on delete restrict
);
create unique index products_sku_uq on public.products(organization_id, lower(trim(sku)));
create index products_category_idx on public.products(organization_id,category_id);

create table public.product_versions(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 product_id uuid not null,
 version_number text not null check (version_number ~ '^[0-9]+(\.[0-9]+){0,2}$'),
 name text not null check (length(trim(name)) between 1 and 120),
 change_description text,
 status public.version_status not null default 'draft',
 notes text,
 source_version_id uuid references public.product_versions(id) on delete set null,
 tech_description text,
 est_weight_g numeric(12,2) check (est_weight_g>=0),
 height_mm numeric(10,2) check (height_mm>0),
 width_mm numeric(10,2) check (width_mm>0),
 depth_mm numeric(10,2) check (depth_mm>0),
 print_minutes numeric(10,1) check (print_minutes>=0),
 parts_count integer check (parts_count>=1),
 tech_notes text,
 printer_id uuid,
 printer_snapshot jsonb,
 layer_height_mm numeric(5,3) check (layer_height_mm>0 and layer_height_mm<=2),
 infill_pct numeric(5,2) check (infill_pct between 0 and 100),
 infill_pattern text,
 walls integer check (walls between 0 and 50),
 nozzle_temp_c numeric(5,1) check (nozzle_temp_c between 0 and 500),
 bed_temp_c numeric(5,1) check (bed_temp_c between 0 and 200),
 print_speed_mm_s numeric(7,1) check (print_speed_mm_s>0),
 supports_required boolean,
 support_type text,
 orientation text,
 print_profile text,
 slicer text,
 print_notes text,
 activated_at timestamptz,
 created_by uuid not null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(organization_id,id),
 unique(product_id,version_number),
 foreign key (organization_id,product_id) references public.products(organization_id,id) on delete restrict,
 foreign key (organization_id,printer_id) references public.printers(organization_id,id) on delete restrict
);
create unique index product_versions_one_active on public.product_versions(product_id) where status='active';
create index product_versions_product_idx on public.product_versions(organization_id,product_id);

create table public.product_components(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 version_id uuid not null,
 name text not null check (length(trim(name)) between 1 and 120),
 description text,
 quantity integer not null default 1 check (quantity>=1),
 est_weight_g numeric(12,2) check (est_weight_g>=0),
 print_minutes numeric(10,1) check (print_minutes>=0),
 printer_id uuid,
 printer_snapshot jsonb,
 notes text,
 position integer not null default 0,
 created_at timestamptz not null default now(),
 unique(organization_id,id),
 unique(version_id,id),
 foreign key (organization_id,version_id) references public.product_versions(organization_id,id) on delete cascade,
 foreign key (organization_id,printer_id) references public.printers(organization_id,id) on delete restrict
);
create index product_components_version_idx on public.product_components(version_id);

create table public.product_materials(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 version_id uuid not null,
 component_id uuid,
 filament_id uuid not null,
 color_id uuid,
 spool_id uuid,
 quantity_g numeric(12,2) not null check (quantity_g>0),
 pieces integer check (pieces>=1),
 notes text,
 snapshot jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 foreign key (organization_id,version_id) references public.product_versions(organization_id,id) on delete cascade,
 foreign key (version_id,component_id) references public.product_components(version_id,id) on delete cascade,
 foreign key (organization_id,filament_id) references public.filaments(organization_id,id) on delete restrict,
 foreign key (organization_id,color_id) references public.filament_colors(organization_id,id) on delete restrict,
 foreign key (organization_id,spool_id) references public.filament_spools(organization_id,id) on delete restrict
);
create index product_materials_version_idx on public.product_materials(version_id);
create index product_materials_filament_idx on public.product_materials(organization_id,filament_id);

create table public.product_extra_costs(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 version_id uuid not null,
 kind public.extra_cost_kind not null,
 description text not null check (length(trim(description)) between 1 and 200),
 quantity numeric(12,3) not null default 1 check (quantity>0),
 unit text,
 unit_cost numeric(12,4) check (unit_cost>=0),
 labor_minutes numeric(10,1) check (labor_minutes>=0),
 notes text,
 created_at timestamptz not null default now(),
 foreign key (organization_id,version_id) references public.product_versions(organization_id,id) on delete cascade
);
create index product_extra_costs_version_idx on public.product_extra_costs(version_id);

create table public.product_files(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null,
 product_id uuid not null,
 version_id uuid,
 component_id uuid,
 storage_path text not null unique,
 file_name text not null,
 format text not null,
 size_bytes bigint not null check (size_bytes>0),
 description text,
 is_gallery boolean not null default false,
 uploaded_by uuid not null default auth.uid(),
 created_at timestamptz not null default now(),
 removed_at timestamptz,
 removed_by uuid,
 foreign key (organization_id,product_id) references public.products(organization_id,id) on delete restrict,
 foreign key (organization_id,version_id) references public.product_versions(organization_id,id) on delete restrict,
 foreign key (organization_id,component_id) references public.product_components(organization_id,id) on delete restrict,
 check (storage_path like organization_id::text || '/%')
);
create index product_files_product_idx on public.product_files(organization_id,product_id);
create index product_files_version_idx on public.product_files(version_id);

create table public.product_history(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete restrict,
 product_id uuid not null,
 version_id uuid,
 action text not null,
 details jsonb not null default '{}'::jsonb,
 actor_id uuid default auth.uid(),
 created_at timestamptz not null default now()
);
create index product_history_product_idx on public.product_history(organization_id,product_id,created_at desc);

-- grants
grant select,insert,update on public.product_categories,public.products,public.product_versions to authenticated;
grant delete on public.products,public.product_versions to authenticated;
grant select,insert,update,delete on public.product_components,public.product_materials,public.product_extra_costs to authenticated;
grant select,insert on public.product_files to authenticated;
grant update(removed_at,removed_by,description) on public.product_files to authenticated;
grant select on public.product_history to authenticated;
grant all on public.product_categories,public.products,public.product_versions,public.product_components,public.product_materials,public.product_extra_costs,public.product_files,public.product_history to service_role;

alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_versions enable row level security;
alter table public.product_components enable row level security;
alter table public.product_materials enable row level security;
alter table public.product_extra_costs enable row level security;
alter table public.product_files enable row level security;
alter table public.product_history enable row level security;

create policy "members read" on public.product_categories for select to authenticated using (public.is_org_member(organization_id));
create policy "members insert" on public.product_categories for insert to authenticated with check (public.is_org_member(organization_id));
create policy "members update" on public.product_categories for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members read" on public.products for select to authenticated using (public.is_org_member(organization_id));
create policy "members insert" on public.products for insert to authenticated with check (public.is_org_member(organization_id));
create policy "members update" on public.products for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members delete" on public.products for delete to authenticated using (public.is_org_member(organization_id));
create policy "members read" on public.product_versions for select to authenticated using (public.is_org_member(organization_id));
create policy "members insert" on public.product_versions for insert to authenticated with check (public.is_org_member(organization_id));
create policy "members update" on public.product_versions for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members delete draft" on public.product_versions for delete to authenticated using (public.is_org_member(organization_id) and status='draft');
create policy "members all" on public.product_components for all to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members all" on public.product_materials for all to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members all" on public.product_extra_costs for all to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members read" on public.product_files for select to authenticated using (public.is_org_member(organization_id));
create policy "members insert" on public.product_files for insert to authenticated with check (public.is_org_member(organization_id));
create policy "members update" on public.product_files for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members read" on public.product_history for select to authenticated using (public.is_org_member(organization_id));

-- storage policies: product-files/{org}/...
create policy "product files read" on storage.objects for select to authenticated using (bucket_id='product-files' and public.is_org_member(((storage.foldername(name))[1])::uuid));
create policy "product files insert" on storage.objects for insert to authenticated with check (bucket_id='product-files' and public.is_org_member(((storage.foldername(name))[1])::uuid));

-- authorship
create or replace function public.product_authorship() returns trigger language plpgsql set search_path=public as $$ begin
 if tg_op='INSERT' then
  if auth.uid() is not null then new.created_by:=auth.uid(); new.updated_by:=auth.uid(); end if;
 else
  new.created_by:=old.created_by; new.created_at:=old.created_at; new.organization_id:=old.organization_id;
  if auth.uid() is not null then new.updated_by:=auth.uid(); end if;
  new.updated_at:=now();
 end if; return new; end $$;
create trigger products_authorship before insert or update on public.products for each row execute function public.product_authorship();

-- version guard: only drafts editable; active->obsolete allowed
create or replace function public.guard_product_version() returns trigger language plpgsql set search_path=public as $$ begin
 if tg_op='INSERT' then
  if auth.uid() is not null then new.created_by:=auth.uid(); end if;
  if new.status<>'draft' then raise exception 'version_must_start_draft'; end if;
 elsif tg_op='UPDATE' then
  if new.organization_id<>old.organization_id or new.product_id<>old.product_id or new.created_by<>old.created_by or new.created_at<>old.created_at then raise exception 'immutable_history'; end if;
  if old.status<>'draft' then
   if (to_jsonb(new) - array['status','notes','updated_at','activated_at']) <> (to_jsonb(old) - array['status','notes','updated_at','activated_at']) then raise exception 'version_locked'; end if;
   if old.status='obsolete' and new.status<>'obsolete' then raise exception 'version_locked'; end if;
   if old.status='active' and new.status='draft' then raise exception 'version_locked'; end if;
  end if;
  if new.status='active' and old.status<>'active' then new.activated_at:=now(); end if;
  new.updated_at:=now();
 end if;
 if new.printer_id is not null and (tg_op='INSERT' or new.printer_id is distinct from old.printer_id) then
  select jsonb_build_object('name',p.name,'brand',p.brand,'model',p.model,'cost_version_id',(select c.id from printer_cost_versions c where c.printer_id=p.id order by effective_from desc limit 1)) into new.printer_snapshot from printers p where p.id=new.printer_id;
 elsif new.printer_id is null then new.printer_snapshot:=null; end if;
 return new; end $$;
create trigger product_version_guard before insert or update on public.product_versions for each row execute function public.guard_product_version();

-- child guard: children of non-draft versions immutable
create or replace function public.guard_version_child() returns trigger language plpgsql set search_path=public as $$ declare st version_status; vid uuid; begin
 vid := case when tg_op='DELETE' then old.version_id else new.version_id end;
 select status into st from product_versions where id=vid;
 if st is not null and st<>'draft' then raise exception 'version_locked'; end if;
 if tg_op='UPDATE' and old.version_id<>new.version_id then raise exception 'immutable_history'; end if;
 if tg_op='DELETE' then return old; end if; return new; end $$;
create trigger components_guard before insert or update or delete on public.product_components for each row execute function public.guard_version_child();
create trigger extras_guard before insert or update or delete on public.product_extra_costs for each row execute function public.guard_version_child();

create or replace function public.component_printer_snapshot() returns trigger language plpgsql set search_path=public as $$ begin
 if new.printer_id is not null and (tg_op='INSERT' or new.printer_id is distinct from old.printer_id) then
  select jsonb_build_object('name',p.name,'brand',p.brand,'model',p.model) into new.printer_snapshot from printers p where p.id=new.printer_id;
 elsif new.printer_id is null then new.printer_snapshot:=null; end if; return new; end $$;
create trigger components_snapshot before insert or update on public.product_components for each row execute function public.component_printer_snapshot();

create or replace function public.prepare_product_material() returns trigger language plpgsql set search_path=public as $$ declare s filament_spools; f filaments; begin
 if tg_op<>'DELETE' and new.spool_id is not null then
  select * into s from filament_spools where id=new.spool_id;
  if s.filament_id<>new.filament_id then raise exception 'spool_filament_mismatch'; end if;
 end if;
 if tg_op='INSERT' or (tg_op='UPDATE' and (new.filament_id,new.color_id,new.spool_id) is distinct from (old.filament_id,old.color_id,old.spool_id)) then
  select * into f from filaments where id=new.filament_id;
  if new.color_id is null then new.color_id:=f.color_id; end if;
  new.snapshot := jsonb_build_object(
   'filament_name',f.name,
   'type',(select name from filament_types where id=f.type_id),
   'brand',(select name from filament_brands where id=f.brand_id),
   'color',(select name from filament_colors where id=new.color_id),
   'color_hex',(select hex from filament_colors where id=new.color_id),
   'diameter_mm',f.diameter_mm,
   'spool_code',(select code from filament_spools where id=new.spool_id),
   'cost_per_g',coalesce((select cost_per_g from filament_spools where id=new.spool_id),(select avg_cost_per_g from filament_stock where filament_id=f.id)),
   'captured_at',now());
 end if;
 return new; end $$;
create trigger materials_guard before insert or update or delete on public.product_materials for each row execute function public.guard_version_child();
create trigger materials_prepare before insert or update on public.product_materials for each row execute function public.prepare_product_material();

-- files: cannot remove files of locked versions; author forced
create or replace function public.guard_product_file() returns trigger language plpgsql set search_path=public as $$ declare st version_status; begin
 if tg_op='INSERT' then
  if auth.uid() is not null then new.uploaded_by:=auth.uid(); end if;
  new.removed_at:=null; new.removed_by:=null;
  if new.component_id is not null and not exists(select 1 from product_components c where c.id=new.component_id and c.version_id=new.version_id) then raise exception 'invalid_reference'; end if;
  if new.version_id is not null and not exists(select 1 from product_versions v where v.id=new.version_id and v.product_id=new.product_id) then raise exception 'invalid_reference'; end if;
 else
  if old.removed_at is not null then raise exception 'immutable_history'; end if;
  if new.removed_at is not null then
   select status into st from product_versions where id=old.version_id;
   if st is not null and st<>'draft' then raise exception 'file_locked'; end if;
   new.removed_by:=auth.uid(); new.removed_at:=now();
  end if;
 end if; return new; end $$;
create trigger product_files_guard before insert or update on public.product_files for each row execute function public.guard_product_file();

-- history
create or replace function public.log_product_event() returns trigger language plpgsql security definer set search_path=public as $$ declare a text; d jsonb:='{}'; pid uuid; vid uuid; begin
 if tg_table_name='products' then
  pid:=new.id;
  a:=case when tg_op='INSERT' then 'product_created' when new.status<>old.status then 'product_status' else 'product_updated' end;
  d:=jsonb_build_object('name',new.name,'sku',new.sku,'status',new.status);
  if tg_op='UPDATE' and new.status<>old.status then d:=d||jsonb_build_object('from',old.status); end if;
 elsif tg_table_name='product_versions' then
  pid:=new.product_id; vid:=new.id;
  a:=case when tg_op='INSERT' and new.source_version_id is not null then 'version_duplicated' when tg_op='INSERT' then 'version_created' when new.status<>old.status then 'version_status' else 'version_updated' end;
  d:=jsonb_build_object('version',new.version_number,'name',new.name,'status',new.status);
  if tg_op='UPDATE' and new.status<>old.status then d:=d||jsonb_build_object('from',old.status); end if;
  if new.source_version_id is not null then d:=d||jsonb_build_object('source',(select version_number from product_versions where id=new.source_version_id)); end if;
 else
  pid:=new.product_id; vid:=new.version_id;
  a:=case when tg_op='INSERT' then 'file_uploaded' when new.removed_at is not null then 'file_removed' else 'file_updated' end;
  d:=jsonb_build_object('file',new.file_name,'format',new.format);
 end if;
 insert into product_history(organization_id,product_id,version_id,action,details,actor_id) values (new.organization_id,pid,vid,a,d,auth.uid());
 return new; end $$;
create trigger products_history after insert or update on public.products for each row execute function public.log_product_event();
create trigger versions_history after insert or update on public.product_versions for each row execute function public.log_product_event();
create trigger files_history after insert or update on public.product_files for each row execute function public.log_product_event();

-- product deletion only without versions/files/history beyond creation is enforced by FK restrict; history references product without FK so block explicitly
create or replace function public.guard_product_delete() returns trigger language plpgsql set search_path=public as $$ begin
 if exists(select 1 from product_versions where product_id=old.id) or exists(select 1 from product_files where product_id=old.id) then raise exception 'has_history'; end if;
 return old; end $$;
create trigger products_delete_guard before delete on public.products for each row execute function public.guard_product_delete();

-- activation: atomically obsolete previous active
create or replace function public.activate_product_version(_version uuid) returns void language plpgsql security definer set search_path=public as $$ declare v product_versions; begin
 select * into v from product_versions where id=_version;
 if not found or not is_org_member(v.organization_id) then raise exception 'permission denied'; end if;
 if v.status<>'draft' then raise exception 'version_locked'; end if;
 perform 1 from products where id=v.product_id for update;
 update product_versions set status='obsolete' where product_id=v.product_id and status='active';
 update product_versions set status='active' where id=_version;
end $$;

-- duplicate version with components/materials/extras (transactional)
create or replace function public.duplicate_product_version(_source uuid, _number text, _name text, _changes text default null, _target_product uuid default null) returns uuid language plpgsql security definer set search_path=public as $$
declare v product_versions; nid uuid; c record; ncid uuid; tp uuid;
begin
 select * into v from product_versions where id=_source;
 if not found or not is_org_member(v.organization_id) then raise exception 'permission denied'; end if;
 tp:=coalesce(_target_product,v.product_id);
 if not exists(select 1 from products where id=tp and organization_id=v.organization_id) then raise exception 'permission denied'; end if;
 insert into product_versions(organization_id,product_id,version_number,name,change_description,status,notes,source_version_id,tech_description,est_weight_g,height_mm,width_mm,depth_mm,print_minutes,parts_count,tech_notes,printer_id,layer_height_mm,infill_pct,infill_pattern,walls,nozzle_temp_c,bed_temp_c,print_speed_mm_s,supports_required,support_type,orientation,print_profile,slicer,print_notes)
 values (v.organization_id,tp,trim(_number),trim(_name),nullif(trim(_changes),''),'draft',v.notes,v.id,v.tech_description,v.est_weight_g,v.height_mm,v.width_mm,v.depth_mm,v.print_minutes,v.parts_count,v.tech_notes,v.printer_id,v.layer_height_mm,v.infill_pct,v.infill_pattern,v.walls,v.nozzle_temp_c,v.bed_temp_c,v.print_speed_mm_s,v.supports_required,v.support_type,v.orientation,v.print_profile,v.slicer,v.print_notes)
 returning id into nid;
 -- keep original printer snapshot
 update product_versions set printer_snapshot=v.printer_snapshot where id=nid;
 for c in select * from product_components where version_id=v.id order by position loop
  insert into product_components(organization_id,version_id,name,description,quantity,est_weight_g,print_minutes,printer_id,notes,position)
  values (c.organization_id,nid,c.name,c.description,c.quantity,c.est_weight_g,c.print_minutes,c.printer_id,c.notes,c.position) returning id into ncid;
  update product_components set printer_snapshot=c.printer_snapshot where id=ncid;
  insert into product_materials(organization_id,version_id,component_id,filament_id,color_id,spool_id,quantity_g,pieces,notes)
   select organization_id,nid,ncid,filament_id,color_id,spool_id,quantity_g,pieces,notes from product_materials where component_id=c.id;
 end loop;
 insert into product_materials(organization_id,version_id,component_id,filament_id,color_id,spool_id,quantity_g,pieces,notes)
  select organization_id,nid,null,filament_id,color_id,spool_id,quantity_g,pieces,notes from product_materials where version_id=v.id and component_id is null;
 insert into product_extra_costs(organization_id,version_id,kind,description,quantity,unit,unit_cost,labor_minutes,notes)
  select organization_id,nid,kind,description,quantity,unit,unit_cost,labor_minutes,notes from product_extra_costs where version_id=v.id;
 return nid;
end $$;

-- duplicate product: new independent product + copy of chosen version as draft 1.0
create or replace function public.duplicate_product(_product uuid, _name text, _sku text) returns uuid language plpgsql security definer set search_path=public as $$
declare p products; nid uuid; src uuid;
begin
 select * into p from products where id=_product;
 if not found or not is_org_member(p.organization_id) then raise exception 'permission denied'; end if;
 insert into products(organization_id,name,sku,category_id,description,image_path,height_mm,width_mm,depth_mm,est_weight_g,status)
 values (p.organization_id,trim(_name),trim(_sku),p.category_id,p.description,null,p.height_mm,p.width_mm,p.depth_mm,p.est_weight_g,'active') returning id into nid;
 select id into src from product_versions where product_id=p.id order by (status='active') desc, created_at desc limit 1;
 if src is not null then perform duplicate_product_version(src,'1.0','Versão inicial','Copiado de '||p.sku,nid); end if;
 return nid;
end $$;

revoke execute on function public.activate_product_version(uuid), public.duplicate_product_version(uuid,text,text,text,uuid), public.duplicate_product(uuid,text,text) from public, anon;
grant execute on function public.activate_product_version(uuid), public.duplicate_product_version(uuid,text,text,text,uuid), public.duplicate_product(uuid,text,text) to authenticated;

create view public.product_version_summary with (security_invoker=true) as
select v.id as version_id, v.organization_id, v.product_id,
 (select count(*) from product_components c where c.version_id=v.id) as components_count,
 (select coalesce(sum(c.quantity),0) from product_components c where c.version_id=v.id) as pieces_total,
 (select sum(c.quantity*c.est_weight_g) from product_components c where c.version_id=v.id) as components_weight_g,
 (select sum(c.quantity*c.print_minutes) from product_components c where c.version_id=v.id) as components_minutes,
 (select coalesce(sum(m.quantity_g * coalesce(c.quantity,1)),0) from product_materials m left join product_components c on c.id=m.component_id where m.version_id=v.id) as materials_g
from product_versions v;
grant select on public.product_version_summary to authenticated;
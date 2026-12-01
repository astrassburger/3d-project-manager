revoke update, delete on public.printer_maintenance from authenticated;
create or replace function public.guard_printer_identity() returns trigger language plpgsql set search_path=public as $$ begin
if new.organization_id<>old.organization_id or new.initial_hours<>old.initial_hours then raise exception 'immutable_history'; end if; return new; end $$;
create trigger printer_identity_guard before update on public.printers for each row execute function public.guard_printer_identity();
create or replace function public.check_printer_hours() returns trigger language plpgsql security definer set search_path=public as $$ declare total numeric; begin
perform 1 from printers where id=new.printer_id and organization_id=new.organization_id for update;
select p.initial_hours+coalesce((select sum(hours) from printer_operation_logs where printer_id=p.id),0)+new.hours into total from printers p where p.id=new.printer_id;
if total<0 then raise exception 'negative_hours'; end if;
if new.kind='production' then raise exception 'manual_only'; end if;
if new.kind='correction' and coalesce(trim(new.notes),'')='' then raise exception 'reason_required'; end if;
return new; end $$;
create or replace function public.validate_movement_correction() returns trigger language plpgsql set search_path=public as $$ declare m inventory_movements; begin
if new.corrects_movement_id is not null then
select * into m from inventory_movements where id=new.corrects_movement_id;
if m.id is null or m.organization_id<>new.organization_id or m.spool_id<>new.spool_id or m.corrects_movement_id is not null or m.quantity_g<>new.quantity_g or (m.kind in ('entry','adjust_in') and new.kind<>'adjust_out') or (m.kind in ('consumption','loss','adjust_out') and new.kind<>'adjust_in') then raise exception 'invalid_correction'; end if;
end if; return new; end $$;
create trigger movement_correction_guard before insert on public.inventory_movements for each row execute function public.validate_movement_correction();
create or replace function public.save_printer(_org uuid, _id uuid, _data jsonb, _cost jsonb default null) returns uuid language plpgsql security invoker set search_path=public as $$ declare pid uuid; begin
if not is_org_member(_org) then raise exception 'permission denied'; end if;
if _id is null then
insert into printers(organization_id,name,brand,model,serial_number,acquired_on,initial_hours,status,notes,image_path) values (_org,_data->>'name',_data->>'brand',_data->>'model',nullif(_data->>'serial_number',''),nullif(_data->>'acquired_on','')::date,coalesce((_data->>'initial_hours')::numeric,0),coalesce((_data->>'status')::printer_status,'available'),_data->>'notes',_data->>'image_path') returning id into pid;
else
update printers set name=_data->>'name',brand=_data->>'brand',model=_data->>'model',serial_number=nullif(_data->>'serial_number',''),acquired_on=nullif(_data->>'acquired_on','')::date,status=(_data->>'status')::printer_status,notes=_data->>'notes',image_path=_data->>'image_path' where id=_id and organization_id=_org returning id into pid;
if pid is null then raise exception 'permission denied'; end if;
end if;
if _cost is not null then
insert into printer_cost_versions(organization_id,printer_id,acquisition_value,residual_value,lifetime_hours,rated_power_w,avg_kwh_per_hour,maintenance_reserve_per_hour,energy_notes,change_reason) values (_org,pid,(_cost->>'acquisition_value')::numeric,(_cost->>'residual_value')::numeric,(_cost->>'lifetime_hours')::numeric,(_cost->>'rated_power_w')::numeric,(_cost->>'avg_kwh_per_hour')::numeric,(_cost->>'maintenance_reserve_per_hour')::numeric,_cost->>'energy_notes',_cost->>'change_reason');
end if; return pid; end $$;
revoke execute on function public.save_printer from public,anon;
grant execute on function public.save_printer to authenticated;

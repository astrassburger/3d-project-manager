revoke all on public.filament_spools,public.inventory_movements,public.filament_purchases,public.printer_cost_versions,public.printer_operation_logs,public.printer_maintenance from authenticated,anon;
grant select,delete on public.filament_spools to authenticated;
grant update(supplier,lot_number,notes) on public.filament_spools to authenticated;
grant select on public.inventory_movements,public.filament_purchases to authenticated;
grant select,insert on public.printer_cost_versions,public.printer_operation_logs,public.printer_maintenance to authenticated;
revoke all on public.filament_types,public.filament_brands,public.filament_colors,public.filaments,public.printers,public.filament_stock,public.printer_overview from anon;
create or replace function public.force_record_author() returns trigger language plpgsql set search_path=public as $$ begin
if auth.uid() is not null then new.created_by:=auth.uid(); end if; return new; end $$;
create trigger maintenance_author before insert on public.printer_maintenance for each row execute function public.force_record_author();
create trigger costs_author before insert on public.printer_cost_versions for each row execute function public.force_record_author();
create trigger logs_author before insert on public.printer_operation_logs for each row execute function public.force_record_author();

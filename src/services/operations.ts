import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate, Database, Json } from "@/integrations/supabase/types";

export type Filament = Tables<"filaments">;
export type Spool = Tables<"filament_spools">;
export type Printer = Tables<"printers">;
export type CostVersion = Tables<"printer_cost_versions">;
export type LookupTable = "filament_types" | "filament_brands" | "filament_colors";
export const movementLabels = { entry: "Entrada", consumption: "Consumo", loss: "Perda", adjust_in: "Ajuste positivo", adjust_out: "Ajuste negativo" };
export const printerStatusLabels = { available: "Disponível", operating: "Em operação", maintenance: "Em manutenção", inactive: "Inativa" };
export const maintenanceLabels = { preventive: "Preventiva", corrective: "Corretiva", part_replacement: "Substituição de componentes", cleaning: "Limpeza", calibration: "Calibração", other: "Outro" };

async function read<T extends keyof Database["public"]["Tables"]>(table: T, org: string) {
  const { data, error } = await supabase.from(table).select("*").filter("organization_id", "eq", org);
  if (error) throw error;
  return data as unknown as Tables<T>[];
}
export async function filamentData(org: string) {
  const [filaments, spools, purchases, movements, types, brands, colors, stock, profiles] = await Promise.all([
    read("filaments",org), read("filament_spools",org), read("filament_purchases",org), read("inventory_movements",org), read("filament_types",org), read("filament_brands",org), read("filament_colors",org),
    supabase.from("filament_stock").select("*").eq("organization_id",org), supabase.from("profiles").select("id,full_name")
  ]);
  if(stock.error) throw stock.error;
  if(profiles.error) throw profiles.error;
  const paths=filaments.flatMap(f=>f.image_path ? [f.image_path] : []);
  return { filaments, spools, purchases, movements: movements.sort((a,b)=>b.occurred_at.localeCompare(a.occurred_at)||b.created_at.localeCompare(a.created_at)), types, brands, colors, stock:stock.data, profiles:profiles.data, images: await imageUrls(paths) };
}
export const filamentsQuery = (org: string) => queryOptions({queryKey:["filaments",org],queryFn:()=>filamentData(org)});
export async function printerData(org: string) {
  const [printers,costs,maintenance,logs,overview,settings]=await Promise.all([
    read("printers",org),read("printer_cost_versions",org),read("printer_maintenance",org),read("printer_operation_logs",org),supabase.from("printer_overview").select("*").eq("organization_id",org),supabase.from("organization_settings").select("energy_rate_kwh").eq("organization_id",org).maybeSingle()
  ]);
  if(overview.error) throw overview.error;
  if(settings.error) throw settings.error;
  return {printers,costs:costs.sort((a,b)=>b.effective_from.localeCompare(a.effective_from)),maintenance:maintenance.sort((a,b)=>b.performed_on.localeCompare(a.performed_on)),logs:logs.sort((a,b)=>b.logged_on.localeCompare(a.logged_on)),overview:overview.data,tariff:settings.data?.energy_rate_kwh??null,images:await imageUrls(printers.flatMap(p=>p.image_path?[p.image_path]:[]))};
}
export const printersQuery=(org:string)=>queryOptions({queryKey:["printers",org],queryFn:()=>printerData(org)});
export async function saveFilament(org:string,id:string|null,patch:Omit<TablesInsert<"filaments">,"organization_id">){
  const res=id ? await supabase.from("filaments").update(patch).eq("id",id).eq("organization_id",org) : await supabase.from("filaments").insert({...patch,organization_id:org});
  if(res.error) throw res.error;
}
export async function setFilamentActive(org:string,id:string,active:boolean){
  const {error}=await supabase.from("filaments").update({active}).eq("id",id).eq("organization_id",org);if(error)throw error;
}
export async function saveLookup(table:LookupTable,record:TablesInsert<"filament_colors">){
  const base={organization_id:record.organization_id,name:record.name};
  const res=table==="filament_colors"?await supabase.from("filament_colors").insert(record):table==="filament_types"?await supabase.from("filament_types").insert(base):await supabase.from("filament_brands").insert(base);
  if(res.error)throw res.error;
}
export async function createSpool(args:Database["public"]["Functions"]["create_spool"]["Args"]){const {error}=await supabase.rpc("create_spool",args);if(error)throw error;}
export async function purchase(args:Database["public"]["Functions"]["register_purchase"]["Args"]){const {error}=await supabase.rpc("register_purchase",args);if(error)throw error;}
export async function movement(args:Database["public"]["Functions"]["record_movement"]["Args"]){const {error}=await supabase.rpc("record_movement",args);if(error)throw error;}
export async function correctMovement(id:string,reason:string){const {error}=await supabase.rpc("correct_movement",{_movement:id,_reason:reason});if(error)throw error;}
export async function savePrinter(org:string,id:string|null,data:Json,cost:Json|null){const {error}=await supabase.rpc("save_printer",{_org:org,_id:id as unknown as string,_data:data,_cost:cost as Json});if(error)throw error;}
export async function setPrinterStatus(org:string,id:string,status:Printer["status"]){const {error}=await supabase.from("printers").update({status}).eq("id",id).eq("organization_id",org);if(error)throw error;}
export async function addMaintenance(record:TablesInsert<"printer_maintenance">){const {error}=await supabase.from("printer_maintenance").insert(record);if(error)throw error;}
export async function addHours(record:TablesInsert<"printer_operation_logs">){const {error}=await supabase.from("printer_operation_logs").insert(record);if(error)throw error;}
export async function spoolNotes(org:string,id:string,patch:Pick<TablesUpdate<"filament_spools">,"notes"|"supplier"|"lot_number">){const {error}=await supabase.from("filament_spools").update(patch).eq("id",id).eq("organization_id",org);if(error)throw error;}
export async function uploadItemImage(org:string,file:File){
  if(!file.type.startsWith("image/")||file.size>5*1024*1024)throw new Error("Imagem deve ter até 5 MB.");
  const path=`${org}/${crypto.randomUUID()}.${file.name.split(".").pop()??"png"}`;
  const {error}=await supabase.storage.from("item-images").upload(path,file);if(error)throw error;return path;
}
async function imageUrls(paths:string[]):Promise<Record<string,string>>{
  if(!paths.length)return {};
  const {data,error}=await supabase.storage.from("item-images").createSignedUrls(paths,3600);if(error)throw error;
  return Object.fromEntries(data.flatMap(d=>d.path&&d.signedUrl?[[d.path,d.signedUrl]]:[]));
}
export function operationError(error:unknown){
  const msg=error && typeof error==="object" && "message" in error?String(error.message):String(error);
  const rules: [RegExp,string][]=[[/insufficient_stock/,"Saldo insuficiente no rolo."],[/exceeds_original/,"Entrada ultrapassa o peso original. Use um ajuste justificado."],[/reason_required/,"Informe a justificativa."],[/already_corrected|inv_mov_one_correction/,"Esta movimentação já foi corrigida."],[/negative_hours/,"As horas acumuladas não podem ficar negativas."],[/immutable_history/,"Este dado faz parte do histórico e não pode ser alterado."],[/duplicate key/,"Já existe um cadastro equivalente."],[/permission denied|row-level security/,"Você não tem permissão para esta operação."],[/check constraint|invalid_/,"Confira os valores informados."],[/foreign key/,"Este item possui registros relacionados."],[/Imagem deve/,msg]];
  return rules.find(([r])=>r.test(msg))?.[1]??"Não foi possível salvar. Confira os dados e tente novamente.";
}

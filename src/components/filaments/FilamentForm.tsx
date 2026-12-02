import { RecordForm, initialDraft, n, nullableNumber, text, localToday, validation, type Draft, type Field } from "@/components/common/OperationsUI";
import { createSpool, purchase, movement, correctMovement, saveFilament, saveLookup, uploadItemImage, movementLabels, type Filament, type LookupTable, type filamentData } from "@/services/operations";
import { costPerGram, nextBalance, type MovementKind } from "@/lib/calc";
import { formatCurrency, formatWeight } from "@/lib/format";
export type FilamentData=Awaited<ReturnType<typeof filamentData>>;
export type FilamentModal={kind:"filament";row?:Filament}|{kind:"spool"|"purchase"|"movement"}|{kind:"lookup";table:LookupTable}|{kind:"correction";id:string};
export const options=(rows:{id:string;name:string}[])=>rows.map(r=>({value:r.id,label:r.name}));
export const g=(v:number)=>formatWeight(v,"g");
export const fineCurrency=(v:number|null)=>v==null?"—":`${new Intl.NumberFormat("pt-BR",{minimumFractionDigits:4,maximumFractionDigits:6}).format(v)} R$/g`;
export const kinds=Object.entries(movementLabels).map(([value,label])=>({value,label}));
export function FilamentForm({modal:m,data,org,done,close}:{modal:FilamentModal;data:FilamentData;org:string;done:()=>Promise<void>;close:()=>void}){
 let fields:Field[]=[];let initial:Draft={};let title="";
 if(m.kind==="filament"){
  title=m.row?"Editar filamento":"Novo filamento";initial=m.row?initialDraft(m.row):{active:"true",diameter_mm:"1.75",min_stock_g:"0"};
  fields=[{key:"name",label:"Nome comercial",required:true},{key:"type_id",label:"Tipo",required:true,options:options(data.types)},{key:"brand_id",label:"Fabricante",options:options(data.brands)},{key:"color_id",label:"Cor",options:options(data.colors)},{key:"color_code",label:"Código / referência da cor"},{key:"diameter_mm",label:"Diâmetro (mm)",type:"number",min:0.01,required:true},{key:"default_spool_g",label:"Peso padrão do rolo (g)",type:"number",min:0.01},{key:"min_stock_g",label:"Estoque mínimo (g)",type:"number",min:0},{key:"active",label:"Status",required:true,options:[{value:"true",label:"Ativo"},{value:"false",label:"Inativo"}]},{key:"description",label:"Descrição",type:"textarea"}];
 }else if(m.kind==="lookup"){
  title=m.table==="filament_types"?"Novo tipo de material":m.table==="filament_brands"?"Novo fabricante":"Nova cor";fields=[{key:"name",label:"Nome",required:true}];
  if(m.table==="filament_colors")fields.push({key:"hex",label:"Código hexadecimal (ex.: #FF0000)"},{key:"brand_id",label:"Fabricante",options:options(data.brands)},{key:"brand_reference",label:"Referência do fabricante"},{key:"description",label:"Descrição",type:"textarea"});
 }else if(m.kind==="spool"||m.kind==="purchase"){
  title=m.kind==="spool"?"Novo rolo":"Registrar compra";initial={purchase_date:localToday(),count:"1"};
  fields=[{key:"filament",label:"Filamento",options:options(data.filaments),required:true},...(m.kind==="purchase"?[{key:"count",label:"Quantidade de rolos",type:"number",min:1,max:200,step:"1",required:true}]:[]),{key:"original",label:"Peso líquido por rolo (g)",type:"number",min:0.01,required:true},...(m.kind==="spool"?[{key:"available",label:"Peso disponível (g)",type:"number",min:0,required:true}]:[]),{key:"cost",label:"Valor de aquisição por rolo (R$)",type:"number",min:0,required:true},{key:"purchase_date",label:"Data da compra",type:"date",required:true},{key:"supplier",label:"Fornecedor"},{key:"lot",label:"Lote"},...(m.kind==="purchase"?[{key:"invoice",label:"Pedido / nota"}]:[]),{key:"notes",label:"Observações",type:"textarea"}];
 }else if(m.kind==="movement"){
  title="Movimentação de estoque";initial={kind:"consumption",date:localToday(),reason:"Testes"};fields=[{key:"spool",label:"Rolo / filamento",options:data.spools.filter(r=>r.status!=="archived").map(r=>({value:r.id,label:`${r.code} · ${data.filaments.find(f=>f.id===r.filament_id)?.name??""} · ${g(r.available_g)}`})),required:true},{key:"kind",label:"Tipo",options:kinds,required:true},{key:"qty",label:"Quantidade (g)",type:"number",min:0.01,required:true},{key:"date",label:"Data",type:"date",required:true},{key:"reason",label:"Motivo / justificativa",required:true},{key:"notes",label:"Observações",type:"textarea"},{key:"reference",label:"Referência opcional"}];
 }else{title="Corrigir movimentação";fields=[{key:"reason",label:"Justificativa da correção",required:true,type:"textarea"}];}
 const save=async(d:Draft,file:File|null)=>{
  if(m.kind==="filament"){
   if(!d["type_id"])validation("Cadastre e selecione um tipo de material.");
   let path=m.row?.image_path??null;if(file)path=await uploadItemImage(org,file);
   await saveFilament(org,m.row?.id??null,{name:d["name"]?.trim()??"",type_id:d["type_id"]??"",brand_id:text(d,"brand_id"),color_id:text(d,"color_id"),color_code:text(d,"color_code"),diameter_mm:n(d,"diameter_mm"),default_spool_g:nullableNumber(d,"default_spool_g"),min_stock_g:n(d,"min_stock_g"),active:d["active"]!=="false",description:text(d,"description"),image_path:path});
  }else if(m.kind==="lookup"){
   if(m.table==="filament_colors"){
    if(d["hex"]&&!/^#[0-9a-fA-F]{6}$/.test(d["hex"]))validation("Informe um código hexadecimal válido.");
    await saveLookup(m.table,{organization_id:org,name:d["name"]?.trim()??"",hex:text(d,"hex"),brand_id:text(d,"brand_id"),brand_reference:text(d,"brand_reference"),description:text(d,"description")});
   }else await saveLookup(m.table,{organization_id:org,name:d["name"]?.trim()??""});
  }else if(m.kind==="spool"){
   if(n(d,"available")>n(d,"original"))validation("O saldo inicial não pode superar o peso líquido original.");
   await createSpool({_filament:d["filament"]??"",_original:n(d,"original"),_available:n(d,"available"),_cost:n(d,"cost"),_purchase_date:d["purchase_date"]??"",_supplier:d["supplier"]??"",_lot:d["lot"]??"",_notes:d["notes"]??""});
  }else if(m.kind==="purchase")await purchase({_filament:d["filament"]??"",_count:n(d,"count"),_net:n(d,"original"),_unit_price:n(d,"cost"),_purchase_date:d["purchase_date"]??"",_supplier:d["supplier"]??"",_invoice:d["invoice"]??"",_lot:d["lot"]??"",_notes:d["notes"]??""});
  else if(m.kind==="movement"){
   const spool=data.spools.find(r=>r.id===d["spool"]);if(!spool)validation("Selecione um rolo.");
   const kind=(d["kind"]??"consumption") as MovementKind;const check=nextBalance(spool.available_g,spool.original_weight_g,kind,n(d,"qty"),d["reason"]);if(!check.ok)validation(check.error);
   await movement({_spool:spool.id,_kind:kind,_qty:n(d,"qty"),_occurred_at:`${d["date"]}T12:00:00-03:00`,_reason:d["reason"]??"",_notes:d["notes"]??"",_reference:d["reference"]??""});
  }else if(m.kind==="correction") await correctMovement(m.id,d["reason"]??"");
  await done();
 };
 return <RecordForm title={title} fields={fields} initial={initial} onSave={save} onClose={close} onFile={m.kind==="filament"}>{d=>m.kind==="purchase"?<p className="text-sm font-medium">Total: {formatCurrency(n(d,"count")*n(d,"cost"))} · {n(d,"count")} rolos individuais</p>:m.kind==="spool"?<p className="text-sm">Custo por grama: {fineCurrency(costPerGram(n(d,"cost"),n(d,"original")))}</p>:m.kind==="movement"?(()=>{const r=data.spools.find(r=>r.id===d["spool"]);if(!r)return null;const result=nextBalance(r.available_g,r.original_weight_g,(d["kind"]??"consumption") as MovementKind,n(d,"qty"),d["reason"]);return <p className="text-sm">Saldo atual: {g(r.available_g)} · {result.ok?`Após movimento: ${g(result.balance)}`:result.error}</p>;})():null}</RecordForm>;
}

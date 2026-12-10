import {describe,it,expect} from "vitest";
import {compositionSummary,validateProductFile,validateVersionNumber} from "./products";
describe("produtos",()=>{
 it("multiplica peso de cada peça pela quantidade por unidade",()=>expect(compositionSummary([{id:"a",quantity:3,est_weight_g:20,print_minutes:null}],[]).weight).toBe(60));
 it("multiplica tempo de cada peça pela quantidade por unidade",()=>expect(compositionSummary([{id:"a",quantity:3,est_weight_g:null,print_minutes:45}],[]).minutes).toBe(135));
 it("multiplica materiais dos componentes, sem multiplicar materiais gerais",()=>expect(compositionSummary([{id:"a",quantity:3,est_weight_g:20,print_minutes:45}],[{component_id:"a",quantity_g:20},{component_id:null,quantity_g:10}]).materials).toBe(70));
 it("não inventa totais quando faltam estimativas",()=>expect(compositionSummary([{id:"a",quantity:1,est_weight_g:null,print_minutes:null}],[]).weight).toBeNull());
 it("aceita numeração decimal de versão",()=>{expect(validateVersionNumber("1.1")).toBe(true);expect(validateVersionNumber("nova")).toBe(false);});
 it("aceita formatos técnicos sem permitir executáveis",()=>{expect(validateProductFile("modelo.STL",20)).toBeNull();expect(validateProductFile("programa.exe",20)).not.toBeNull();});
 it("limita tamanho dos arquivos a 50 MB",()=>{expect(validateProductFile("modelo.stl",50*1024*1024)).toBeNull();expect(validateProductFile("modelo.stl",50*1024*1024+1)).not.toBeNull();});
});

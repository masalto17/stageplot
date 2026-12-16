import test from 'node:test';
import assert from 'node:assert/strict';
import { canalesCsv } from '../src/lib/canalesCsv.ts';
const fila = {numero:1,nombre:'Voz "principal"',senal:'Micro',phantom:true,mic:'SM58',stand:'Recto',fase:false,nota:'Nota; segunda\nlínea'};
test('CSV español: BOM, completo, comillas, separador y salto',()=> {
 const s=canalesCsv([fila]);
 assert.ok(s.startsWith('\uFEFF"Canal";"Fuente"'));
 assert.ok(s.includes('"Voz ""principal"""'));
 assert.ok(s.includes('"Nota; segunda\nlínea"'));
 assert.ok(s.includes('"Sí";"SM58";"Recto";"No"'));
 assert.ok(s.endsWith('\r\n'));
});
test('inglés: headers, coma y flags',()=>assert.ok(canalesCsv([fila],'en').includes('"1","Voz ""principal""","Micro","Yes","SM58","Recto","No"')));
test('fórmulas: protección en campos editables',()=> {
 for (const nota of ['=1+1',' +1','@SUM(A1)','-2','\tfoo','\rfoo']) assert.ok(canalesCsv([{...fila,nota}]).includes('"'+"'"+nota+'"'));
});
test('orden de filas y numeración',()=>assert.ok(canalesCsv([fila,{...fila,numero:2,nombre:'Bajo'}]).indexOf('Voz')<canalesCsv([fila,{...fila,numero:2,nombre:'Bajo'}]).indexOf('Bajo')));
test('número inválido o repetido',()=>{assert.throws(()=>canalesCsv([fila,fila]));assert.throws(()=>canalesCsv([{...fila,numero:0}]));});
test('no acepta flags no booleanos',()=>assert.throws(()=>canalesCsv([{...fila,phantom:'yes'}])));

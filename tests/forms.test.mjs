import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const context=vm.createContext({});vm.runInContext(readFileSync(new URL('../google-apps-script/Code.gs',import.meta.url),'utf8'),context);
const adult={id:'12345678-1234-1234-1234-123456789abc',kind:'adult',adult:true,consent:true,age:'34',education:'Universitario',birthCountry:'Bolivia'};
test('Demografía: solo adulto, consentimiento, edad válida y campos nuevos',()=>{assert.equal(context.validate_(adult).row[2],34);for(const extra of [{adult:false},{consent:false},{age:'17'},{age:'130'},{education:'inventado'},{birthCountry:''}])assert.throws(()=>context.validate_({...adult,...extra}));});
test('Las respuestas libres no se convierten en fórmulas de Sheets',()=>{assert.equal(context.validate_({...adult,birthCountry:'=1+1'}).row[4],"'=1+1");});
test('Reportes requieren tipo, coordenadas y fotografía válida',()=>{const b={...adult,kind:'report',type:'Contenedor',name:'Punto',country:'Bolivia',address:'Plaza',lat:'-19',lng:'-65',materials:'Papel',photo:'not-an-image'};assert.throws(()=>context.validate_(b));for(const lat of ['',91,'abc'])assert.throws(()=>context.validate_({...b,lat}));});
test('La app estática no depende de correo ni del servidor anterior',()=>{const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');assert.ok(!app.includes("fetch('/api/"));assert.ok(!app.includes('/api/register'));assert.ok(!app.includes('data-form="login"'));});

test('Apps Script conserva los valores JSON de tipo y desafío sin doble escape',()=>{const html=readFileSync(new URL('../google-apps-script/Formulario.html',import.meta.url),'utf8');assert.ok(html.includes('<?!= JSON.stringify(kind) ?>'));assert.ok(html.includes('<?!= JSON.stringify(challenge.id) ?>'));});

test('El mapa solo exporta puntos aprobados, sin enlaces privados ni notas',()=>{
 const row=['id','2026-01-01','Aprobado','Contenedor oficial de EMAS','Mercado','Bolivia','Entrada',-19,-65,'Papel','URL privada','Nota privada'];
 const result=context.publicPlaces_([[],row,[...row.slice(0,2),'Pendiente',...row.slice(3)],[...row.slice(0,7),100,...row.slice(8)]]);
 assert.equal(result.length,1);
 assert.equal(result[0].type,'Contenedor oficial de EMAS');
 assert.ok(!JSON.stringify(result).includes('privada'));
});

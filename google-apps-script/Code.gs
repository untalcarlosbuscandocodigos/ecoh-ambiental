/** Run setup_ in the editor once. All trailing-underscore functions are private to google.script.run. */
function setup_(){
 const p=PropertiesService.getScriptProperties();
 if(p.getProperty('SHEET_ID'))throw new Error('Ya existe almacenamiento. No se creó otro.');
 const rootId=p.getProperty('ROOT_FOLDER_ID');
 if(!rootId)throw new Error('Configura ROOT_FOLDER_ID con la carpeta elegida.');
 const folder=DriveApp.getFolderById(rootId);
 if(folder.getSharingAccess()!==DriveApp.Access.PRIVATE)throw new Error('La carpeta debe tener acceso general Restringido antes de guardar datos.');
 const photos=folder.createFolder('Fotos pendientes');
 const ss=SpreadsheetApp.create('ECOH Ambiental · Respuestas y reportes');
 DriveApp.getFileById(ss.getId()).moveTo(folder);
 const a=ss.getSheets()[0];a.setName('Adultos');a.appendRow(['Código','Fecha UTC','Edad','Nivel de estudios','País de nacimiento','Aviso']);
 const r=ss.insertSheet('Reportes');r.appendRow(['Código','Fecha UTC','Estado','Tipo','Nombre','País del punto','Referencia','Latitud','Longitud','Materiales','Foto privada','Nota de revisión']);
 p.setProperties({SHEET_ID:ss.getId(),PHOTO_FOLDER_ID:photos.getId(),APP_URL:'',CONTACT_EMAIL:'',ENABLED:'false'});
 ScriptApp.newTrigger('cleanup_').timeBased().everyDays(1).create();
 console.log('Almacenamiento privado creado. Configura APP_URL y CONTACT_EMAIL en las propiedades y después ENABLED=true.');
}
function config_(){const p=PropertiesService.getScriptProperties().getProperties();if(p.ENABLED!=='true'||!p.SHEET_ID||!p.PHOTO_FOLDER_ID||!/^https:\/\/[^\s?#]+\/$/.test(p.APP_URL||'')||!p.CONTACT_EMAIL)throw new Error('El responsable todavía no habilitó los formularios.');return p;}
const REPORT_TYPES = ['Botadero clandestino','Contenedor oficial de EMAS','Punto de compra de reciclables','Contenedor','Punto de reciclaje','Otro punto de recolección'];
function publicPlaces_(rows){
 return rows.slice(1).filter(row=>row[2]==='Aprobado' && REPORT_TYPES.includes(row[3]) &&
  typeof row[7]==='number' && typeof row[8]==='number' && Math.abs(row[7])<=90 && Math.abs(row[8])<=180)
 .map(([id,date,,type,name,country,address,lat,lng,materials])=>({id,date,type,name,country,address,lat,lng,materials}));
}
function doGet(e){
 const mode=e?.parameter?.form;
 if(mode==='places'){
  try{
   const c=config_(), sh=SpreadsheetApp.openById(c.SHEET_ID).getSheetByName('Reportes');
   const places=publicPlaces_(sh.getDataRange().getValues());
   return ContentService.createTextOutput(JSON.stringify({places})).setMimeType(ContentService.MimeType.JSON);
  }catch(error){
   return ContentService.createTextOutput(JSON.stringify({error:'Mapa temporalmente no disponible'})).setMimeType(ContentService.MimeType.JSON);
  }
 }
 if(mode!=='report')return HtmlService.createHtmlOutput('<h1>ECOH Ambiental</h1><p>La encuesta anterior está cerrada.</p><a href="https://untalcarlosbuscandocodigos.github.io/ecoh-ambiental/">Abrir ECOH Ambiental</a>');
 try{const c=config_();const t=HtmlService.createTemplateFromFile('Formulario');t.kind=e&&e.parameter.form==='report'?'report':'adult';t.contact=c.CONTACT_EMAIL;t.appUrl=c.APP_URL;t.challenge=challenge_();return t.evaluate().setTitle('ECOH Ambiental · Formulario').addMetaTag('viewport','width=device-width, initial-scale=1');}
 catch(e){return HtmlService.createHtmlOutput('<h1>ECOH Ambiental</h1><p>Los formularios aún no están disponibles. Inténtalo más tarde.</p>');}
}
function challenge_(){const id=Utilities.getUuid();const a=2+Math.floor(Math.random()*8),b=1+Math.floor(Math.random()*8);CacheService.getScriptCache().put(id,JSON.stringify({answer:a+b,time:Date.now()}),900);return {id:id,label:a+' + '+b};}
function text_(v,max){if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw new Error('Revisa los campos del formulario.');return v.trim();}
function cell_(v){return /^[=+\-@\t\r]/.test(v)?"'"+v:v;}
function validate_(b){
 if(!b||b.consent!==true||b.website)throw new Error('Acepta el aviso para enviar el reporte.');
 if(!/^[a-f0-9-]{36}$/i.test(b.id||''))throw new Error('Código de envío inválido.');
 if(b.kind==='adult'){
  if(b.adult!==true)throw new Error('Confirma que eres adulto.');
  const age=Number(b.age);if(!Number.isInteger(age)||age<18||age>120)throw new Error('La edad debe estar entre 18 y 120.');
  const levels=['Sin estudios formales','Primaria','Secundaria','Técnico o tecnológico','Universitario','Posgrado','Prefiero no responder'];if(!levels.includes(b.education))throw new Error('Selecciona un nivel de estudios.');
  return {sheet:'Adultos',row:[b.id,new Date().toISOString(),age,b.education,cell_(text_(b.birthCountry,80)),'2026-11-24']};
 }
 if(b.kind!=='report'||!REPORT_TYPES.includes(b.type))throw new Error('Selecciona el tipo de lugar.');
 const lat=Number(b.lat),lng=Number(b.lng);if(b.lat==null||b.lng==null||String(b.lat).trim()===''||String(b.lng).trim()===''||!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)throw new Error('Revisa las coordenadas.');
 const row=[b.id,new Date().toISOString(),'Pendiente',b.type,cell_(text_(b.name,120)),cell_(text_(b.country,80)),cell_(text_(b.address,250)),lat,lng,b.materials?.trim()?cell_(text_(b.materials,300)):''];
 if(typeof b.photo!=='string'||b.photo.length>1100000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(b.photo))throw new Error('Adjunta una fotografía JPEG válida de hasta 800 KB.');
 const bytes=Utilities.base64Decode(b.photo.split(',')[1]);if(bytes.length>800000||bytes.length<4||(bytes[0]&255)!==255||(bytes[1]&255)!==216||(bytes[2]&255)!==255||(bytes[bytes.length-2]&255)!==255||(bytes[bytes.length-1]&255)!==217)throw new Error('La fotografía no es válida.');
 return {sheet:'Reportes',row:row,bytes:bytes};
}
function submitEntry(b){
 if(b?.kind!=='report')throw new Error('La encuesta anterior está cerrada.');
 const c=config_(),v=validate_(b),cache=CacheService.getScriptCache(),raw=cache.get(b.challengeId||'');
 if(!raw)throw new Error('El formulario expiró. Recarga esta página.');
 const challenge=JSON.parse(raw);if(challenge.used&&challenge.used!==b.id)throw new Error('Este formulario ya fue enviado. Recarga para un nuevo envío.');if(Number(b.answer)!==challenge.answer||Date.now()-challenge.time<2000)throw new Error('Revisa la suma de comprobación.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(10000))throw new Error('Hay otros envíos en curso. Inténtalo de nuevo.');
 let file,saved=false;
 try{
  const current=JSON.parse(cache.get(b.challengeId)||'null');
  if(!current||(current.used&&current.used!==b.id))throw new Error('Abre un formulario nuevo.');
  const ss=SpreadsheetApp.openById(c.SHEET_ID),sh=ss.getSheetByName(v.sheet);
  const duplicate=sh.getLastRow()>1&&sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(b.id).matchEntireCell(true).findNext();
  if(duplicate)return {id:b.id,returnUrl:c.APP_URL+(b.kind==='adult'?'#entrada-adulta':'#lugares')};
  const p=PropertiesService.getScriptProperties(),day=new Date().toISOString().slice(0,10);let usage=JSON.parse(p.getProperty('DAILY_USAGE')||'{}');if(usage.day!==day)usage={day:day,adult:0,report:0};
  if(usage[b.kind]>=(b.kind==='report'?50:500))throw new Error('Se alcanzó el límite diario de envíos. Inténtalo mañana.');
  if(v.bytes){file=DriveApp.getFolderById(c.PHOTO_FOLDER_ID).createFile(Utilities.newBlob(v.bytes,'image/jpeg',b.id+'.jpg'));v.row.push(file.getUrl(),'');}
  sh.appendRow(v.row);saved=true;cache.put(b.challengeId,JSON.stringify({...challenge,used:b.id}),900);usage[b.kind]++;p.setProperty('DAILY_USAGE',JSON.stringify(usage));
  return {id:b.id,returnUrl:c.APP_URL+(b.kind==='adult'?'#entrada-adulta':'#lugares')};
 }catch(e){if(file&&!saved)file.setTrashed(true);throw new Error(e.message||'No se pudo guardar. Inténtalo nuevamente.');}finally{lock.releaseLock();}
}

function cleanup_(){
 const p=PropertiesService.getScriptProperties().getProperties();if(!p.SHEET_ID)return;
 const lock=LockService.getScriptLock();if(!lock.tryLock(10000))return;
 try{const ss=SpreadsheetApp.openById(p.SHEET_ID),cutoff=Date.now()-365*86400000;
 for(const name of ['Adultos','Reportes']){const sh=ss.getSheetByName(name),rows=sh.getDataRange().getValues();for(let i=rows.length-1;i>=1;i--){if(new Date(rows[i][1]).getTime()<cutoff){if(name==='Reportes'){const match=String(rows[i][10]).match(/[-\w]{25,}/);if(match)try{DriveApp.getFileById(match[0]).setTrashed(true);}catch{continue;}}sh.deleteRow(i+1);}}}
 }finally{lock.releaseLock();}
}

import { buildRound, answerRound, nextQuestion, sameAnswers } from './game.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const external = value => { try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? escape(u.href) : '#'; } catch { return '#'; } };
const iconPaths = {
  leaf:'M20 4C9 2 3 6 4 13c1 7 10 9 14 2 2-3 2-8 2-11ZM4 20 16 8',
  home:'m3 10 9-7 9 7v11h-6v-7H9v7H3Z',book:'M12 5v16M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2Z',
  game:'M7 8h10c4 0 7 11 3 12-2 1-4-4-6-4h-4c-2 0-4 5-6 4-4-1-1-12 3-12Zm1 3v5m-2-2h4m6-2h.1m2 3h.1M9 8V5h6',
  shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Zm-4 9 3 3 5-6',pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-7-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  play:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-11-4 6 4-6 4Z',news:'M5 4h15v15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8h2Zm3 4h8m-8 4h8m-8 4h8',
  people:'M16 21v-2c0-4-12-4-12 0v2m6-17a4 4 0 1 0 0 8 4 4 0 0 0 0-8m8 0c5 1 5 7 0 8m2 4c2 1 2 3 2 5',user:'M20 21v-2c0-6-16-6-16 0v2M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10',
  check:'m5 12 4 4L20 5',globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c-5 6-5 12 0 18 5-6 5-12 0-18',menu:'M4 6h16M4 12h16M4 18h16',
  star:'m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',sound:'m3 9 5 0 5-5v16l-5-5H3Zm14-2c3 3 3 7 0 10m3-13c5 5 5 11 0 16',mute:'m3 9 5 0 5-5v16l-5-5H3Zm14 0 5 6m0-6-5 6',settings:'M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name] || iconPaths.leaf}"/></svg>`;
const readSaved=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const saveLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
const state = {data:null,config:null,country:'BO',route:'inicio',audience:null,round:null,progress:readSaved('ecoh-progress-v2',[]),quiz:null,sound:true,offline:!navigator.onLine};
if (!['BO','GU'].includes(state.country)) state.country='BO';
const countryName = () => state.country==='BO'?'Bolivia':'Guatemala';
const admitted = () => ['adult','minor'].includes(state.audience);
const user = () => state.audience==='adult';
const categories = () => state.data.lessons.filter(v=>v.country===state.country);
const date = value => new Date(value).toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'});
const button = (label, action, kind='') => `<button class="btn ${kind}" data-action="${action}">${label}</button>`;
const flag = code => code==='BO'?'🇧🇴':'🇬🇹';
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),5500);}
function modal(content){$('#modal-body').innerHTML=content;$('#modal').showModal();}
function art(extra=''){const c=categories();return `<div class="${extra||'hero-art'}" aria-hidden="true"><div class="hero-circle"></div><img class="hero-bin" src="${escape(c[1].illustration)}" alt=""><img class="hero-object one" src="${escape(c[1].objects[0].image)}" alt=""><img class="hero-object two" src="${escape(c[2].objects[1].image)}" alt="">${extra?'':'<span class="hero-label">Cada residuo tiene su lugar</span>'}</div>`;}
function brand(){return `<a href="#inicio" class="brand"><img src="${escape(state.data.brand.icon)}" alt=""><div><strong>ECOH</strong><span>Ambiental</span></div></a>`;}
const navItems=[['inicio','home','Inicio'],['aprender','book','Aprende a separar'],['juegos','game','Juega y aprende'],['derechos','shield','Derechos y deberes'],['lugares','pin','Lugares de reciclaje'],['videos','play','Videos'],['noticias','news','Noticias'],['proyecto','people','Nuestro proyecto']];
function intro(label,title,description){return `<div class="page-intro"><div class="eyebrow">${label}</div><h1>${title}</h1><p>${description}</p></div>`;}
function home(){return `<div class="breadcrumb">Tu espacio ECOH / Inicio</div><section class="hero"><div class="hero-copy"><div class="eyebrow">Aprender también es cuidar</div><h1>Pequeñas acciones.<br><em>Un futuro más verde.</em></h1><p>Descubre cómo separar tus residuos y cuidar el lugar que compartimos. Hoy es un buen día para empezar.</p><a class="btn lime" href="#aprender">${icon('leaf')}Empieza a aprender</a></div>${art()}</section><div class="overview"><div class="overview-item"><div class="overview-icon">${icon('book')}</div><div><strong>6 tipos de residuos</strong><span>Explora el material de ${countryName()}</span></div></div><div class="overview-item"><div class="overview-icon">${icon('game')}</div><div><strong>3 retos para aprender</strong><span>Practica a tu propio ritmo</span></div></div><div class="overview-item"><div class="overview-icon">${icon('globe')}</div><div><strong>Una comunidad, dos países</strong><span>Bolivia y Guatemala</span></div></div></div><div class="section-head"><div><h2>¿Por dónde empezamos?</h2><p class="small muted">Explora, practica y lleva lo aprendido a tu día a día.</p></div></div><div class="columns"><article class="card feature"><div class="feature-icon">${icon('book')}</div><h3>Cada residuo en su lugar</h3><p>Conoce las categorías y reconoce los objetos que usas todos los días.</p><a href="#aprender">Explorar las fichas</a></article><article class="card feature"><div class="feature-icon">${icon('game')}</div><h3>Aprender jugando</h3><p>Tres retos de clasificación, imágenes y contenedores. ¿Te animas?</p><a href="#juegos">Elegir un reto</a></article><article class="card feature"><div class="feature-icon">${icon('shield')}</div><h3>Un ambiente para todos</h3><p>Descubre nuestros derechos y las acciones que nos corresponden.</p><a href="#derechos">Conocer mis derechos y deberes</a></article></div><div class="home-bottom"><article class="card community">${icon('pin')}<div><h3>Hagamos visible el reciclaje.</h3><p>Encuentra lugares verificados. Si conoces uno, puedes proponerlo para revisión.</p><a class="btn outline tiny" href="#lugares">Explorar lugares</a></div></article><article class="card video-teaser"><span class="tag orange">Aprende mirando</span><h3>Ideas para cuidar nuestro entorno</h3><p>Explora la selección de videos del proyecto.</p><a href="#videos" class="btn secondary tiny">${icon('play')}Ver la playlist</a></article></div>`;}
function learn(){return `${intro('Aprende a separar','Guía de reciclaje','Descubre dónde va cada residuo y reconoce los objetos que usas en casa.')}<div class="columns">${categories().map((c,i)=>`<article class="card lesson"><div class="lesson-top"><span class="tag">${String(i+1).padStart(2,'0')} / ${countryName()}</span><img src="${escape(c.illustration)}" alt="Contenedor de ${escape(c.title)}"></div><div class="lesson-copy"><h3>${escape(c.title)}</h3><p>${escape(c.examples.slice(0,3).join(', '))}.</p><button class="btn secondary" data-lesson="${c.id}">Conocer esta categoría</button></div></article>`).join('')}</div><p class="note">Los colores corresponden al material de ECOH. Pueden cambiar según el municipio. Confirma qué residuos recibe cada punto local.</p>`;}
function showLesson(id){const c=state.data.lessons.find(v=>v.id===id);if(!c)return;modal(`<div class="lesson-detail-header"><img src="${escape(c.illustration)}" alt=""><div><span class="eyebrow">${c.country==='BO'?'Bolivia':'Guatemala'} · Aprende a separar</span><h2 id="modal-title">${escape(c.title)}</h2></div></div><p>${escape(c.description)}</p><h3>Reconoce estos objetos</h3><div class="object-gallery">${c.objects.map(v=>`<div class="object-tile"><img src="${escape(v.image)}" alt="${escape(v.label)}"><p>${escape(v.label)}</p></div>`).join('')}</div><p class="note">Clasificación educativa ECOH. Consulta las indicaciones del servicio de recolección de tu comunidad, especialmente para residuos peligrosos.</p>`);}
const levelNames=['','Reconoce el residuo','Descubre con imágenes','Cada objeto, en su lugar'];
function games(){if(state.round)return gameView();const cats=categories();return `${intro('Pon a prueba lo aprendido','Tres retos. Muchos buenos hábitos.','Practica con los objetos de '+countryName()+'. Puedes repetir cada reto y mejorar a tu ritmo.')}<div class="columns">${[1,2,3].map((n)=>{const p=state.progress.find(p=>p.country===state.country&&p.level===n);return `<article class="card game-level"><span class="level-number">RETO 0${n}</span><div class="game-illustration"><img src="${escape(cats[n-1].objects[0].image)}" alt=""><img src="${escape(cats[n-1].illustration)}" alt=""></div><h2>${levelNames[n]}</h2><p>${['','Lee el nombre de un objeto y elige a qué categoría pertenece.','Observa cada imagen y encuentra su categoría.','Arrastra cada objeto a su contenedor. También puedes tocar el objeto y luego el destino.'][n]}</p><button class="btn" data-level="${n}">Comenzar reto</button><div class="game-score">${p?`Tu mejor resultado: ${p.best} de 6 · ${p.attempts} intento(s)`:'6 preguntas · sin límite de tiempo'}</div></article>`;}).join('')}</div><p class="note">${user()?'Tu mejor resultado se guarda solo en este navegador.':'Juegas sin perfil ni registro. No guardamos tus resultados al cerrar la sesión.'}</p>`;}
function gameView(){const r=state.round;if(r.finished)return `<div class="card result">${icon('star')}<p class="eyebrow">Reto completado</p><h1>¡Cada intento cuenta!</h1><div class="result-number">${r.score}<span class="muted"> / 6</span></div><p>${r.score===6?'Reconociste todos los residuos. ¡Sigue practicando estos hábitos!':'Aprender es practicar. Revisa las fichas y vuelve a intentarlo cuando quieras.'}</p><p id="save-status" class="small muted">${escape(r.saveMessage||'')}</p><div class="actions"><button class="btn" data-level="${r.level}">Volver a jugar</button><button class="btn secondary" data-action="exit-game">Elegir otro reto</button></div></div>`;
 const q=r.questions[r.index];return `<div class="game-top"><div><p class="eyebrow">${countryName()} · Reto ${r.level}</p><h2>${levelNames[r.level]}</h2></div><div class="actions"><span class="tag">${r.index+1} de 6</span><button class="sound-button" data-action="sound" aria-label="${state.sound?'Desactivar':'Activar'} sonidos" aria-pressed="${state.sound}">${icon(state.sound?'sound':'mute')}</button><button class="btn secondary tiny" data-action="exit-game">Salir</button></div></div><div class="progress-track" role="progressbar" aria-label="Progreso del reto" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${r.index}"><div class="progress-fill progress-step-${r.index}"></div></div><div class="card"><div class="game-prompt"><p class="small muted">${r.level===3?'Arrastra el objeto, o selecciónalo y elige un contenedor.':'¿A qué categoría pertenece este objeto?'}</p>${r.level===1?`<h1>${escape(q.item.label)}</h1>`:r.level===3?`<button class="draggable" draggable="true" data-action="select-object" aria-pressed="false"><img src="${escape(q.item.image)}" alt=""><strong>${escape(q.item.label)}</strong></button>`:`<img src="${escape(q.item.image)}" alt="${escape(q.item.label)}"><h3>${escape(q.item.label)}</h3>`}</div><div class="${r.level===3?'drop-board':'answer-options'}">${q.choices.map(c=>`<button class="${r.level===3?'drop-target':'answer'}" data-answer="${c.id}" ${r.answered?'disabled':''}>${r.level!==2?`<img src="${escape(c.illustration)}" alt="">`:''}<span>${escape(c.title)}</span></button>`).join('')}</div><div id="feedback" aria-live="polite"></div><div class="game-controls"><span class="small muted" id="live-score">${r.score} acierto(s) · Un objeto solo puntúa una vez.</span><button class="btn hidden" data-action="next-question" id="next-question">${r.index===5?'Ver resultado':'Siguiente objeto'}</button></div></div>`;}
let gameAudio, musicTimer, musicBeat=0;
function stopMusic(){
 clearInterval(musicTimer);
 musicTimer=null;
 if(gameAudio?.state==='running')gameAudio.suspend().catch(()=>{});
}
function startMusic(){
 if(!state.sound||musicTimer||!window.AudioContext)return;
 gameAudio??=new AudioContext();
 gameAudio.resume().catch(()=>{});
 const tune=[72,76,79,76,74,77,81,77,72,76,79,84,79,76,74,71];
 function tick(){
  if(gameAudio.state!=='running')return;
  const now=gameAudio.currentTime, tone=gameAudio.createOscillator(), vol=gameAudio.createGain();
  tone.type='square';
  tone.frequency.value=440*Math.pow(2,(tune[musicBeat++%tune.length]-69)/12);
  vol.gain.setValueAtTime(.022,now);
  vol.gain.exponentialRampToValueAtTime(.001,now+.16);
  tone.connect(vol).connect(gameAudio.destination);
  tone.start(now);tone.stop(now+.18);
 }
 tick();musicTimer=setInterval(tick,220);
}
function playSound(name){if(!state.sound)return;const audio=new Audio(state.data.sounds[name]);audio.volume=.35;audio.play().catch(()=>{});}
async function answer(id){const r=state.round;if(!r)return;const result=answerRound(r,id);if(result===null)return;const q=r.questions[r.index],correct=q.choices.find(c=>c.id===q.correct);$$('[data-answer]').forEach(el=>{el.disabled=true;if(el.dataset.answer===id)el.classList.add('picked');if(el.dataset.answer===q.correct)el.classList.add('correct');if(el.dataset.answer===id&&!result)el.classList.add('incorrect');});const fb=$('#feedback');fb.className=`game-feedback ${result?'':'bad'}`;fb.textContent=result?'¡Bien hecho! Identificaste su categoría.':`Sigamos aprendiendo: en este material, ${q.item.label.toLowerCase()} pertenece a «${correct.title}».`;$('#live-score').textContent=`${r.score} acierto(s) · Un objeto solo puntúa una vez.`;$('#next-question').classList.remove('hidden');$('#next-question').focus();playSound(result?'correct':'incorrect');}
function rights(){if(state.quiz)return quizView();return `${intro('Cuidar es una responsabilidad compartida','Un ambiente saludable, para todos.','Conoce los derechos y deberes presentados en el material educativo original de ECOH.')}<div class="columns two">${state.data.rights.definitions.map(v=>`<article class="card"><div class="feature-icon">${icon('shield')}</div><h2>${escape(v.title)}</h2><p>${escape(v.text)}</p></article>`).join('')}</div><div class="card subtle section-head"><div><span class="eyebrow">Reflexiona con situaciones cotidianas</span><h2>¿Qué harías tú?</h2><p>Seis preguntas para descubrir cómo participar.</p></div><button class="btn" data-action="start-quiz">Comenzar preguntas</button></div><p class="note">Contenido educativo del proyecto. Las normas concretas y las responsabilidades institucionales deben consultarse en cada país.</p>`;}
function quizView(){const qz=state.quiz;if(qz.index===state.data.rights.questions.length)return `<div class="card result">${icon('shield')}<h1>¡Gracias por reflexionar!</h1><p>${qz.score} de 6 preguntas respondidas correctamente.</p><p>${escape(state.data.rights.closing)}</p><button class="btn" data-action="exit-quiz">Volver a derechos y deberes</button></div>`;const q=state.data.rights.questions[qz.index];return `<div class="game-top"><span class="tag">Pregunta ${qz.index+1} de 6</span><button class="btn secondary tiny" data-action="exit-quiz">Salir</button></div><div class="card"><h2>${escape(q.prompt)}</h2><p class="small muted">${q.multiple?'Hay varias respuestas correctas. Selecciona todas las que correspondan.':'Selecciona una respuesta.'}</p><div class="answer-options quiz-options">${q.options.map(v=>`<button class="answer quiz-option" data-quiz-option="${v.id}" aria-pressed="false"><img src="${escape(v.image)}" alt=""><strong>${escape(v.text)}</strong></button>`).join('')}</div><div id="quiz-feedback" aria-live="polite"></div><div class="actions"><button class="btn" data-action="check-quiz" id="check-quiz">Comprobar respuesta</button><button class="btn hidden" data-action="next-quiz" id="next-quiz">${qz.index===5?'Terminar':'Siguiente pregunta'}</button></div></div>`;}
const videoLessons = [
 ['deCsuEDdJyk','¿Dónde se generan los residuos sólidos?','Where is solid waste generated?','Identifica los lugares donde se producen residuos en la vida diaria.'],
 ['gXihcoV_7Jw','Efectos de una mala gestión de residuos sólidos','Effects of poor solid waste management','Descubre cómo una mala gestión afecta al ambiente y a la salud de la comunidad.'],
 ['PVNgPmEhI9w','Aprendamos a clasificar',"Let's learn to classify",'Aprende a separar los residuos según el material del que están hechos.'],
 ['ERHkx4eazpE','Recolección de residuos sólidos','Solid waste collection','Conoce qué papel cumple la recolección después de separar los residuos.'],
 ['LpnaaQ9wNHU','Lumbricultura en tus residuos sólidos orgánicos','Vermiculture for your organic solid waste','Explora cómo las lombrices ayudan a aprovechar los residuos orgánicos.']
];
const videoIds=videoLessons.map(([id])=>id);
function videos(){
 return `${intro('Videos de ECOH','Videos sobre residuos','Elige un video de la colección.')}<div class="columns two">${videoLessons.map(([id,title,english,description],index)=>`
  <article class="card">
   <h2>${escape(title)}</h2><p class="muted" lang="en">${escape(english)}</p><p>${escape(description)}</p>
   ${id==='gXihcoV_7Jw'?`<p>Disponible para reproducir en YouTube.</p><a class="btn" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">Ver video 2 en YouTube</a>`:`<div class="video-frame" data-player="${id}">
    <div class="video-placeholder">${icon('play')}<button class="btn" data-action="load-video" data-video="${id}" aria-label="Reproducir video ${index+1}">Reproducir</button></div>
   </div>
   <p><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer" aria-label="Abrir video ${index+1} en YouTube">Abrir en YouTube</a></p>`}
  </article>`).join('')}</div>`;
}
function project(){return `${intro('Dos países, un propósito','Conoce el proyecto ECOH.','Materiales y entidades presentes en la aplicación original. Una iniciativa de educación y cuidado ambiental.')}<p class="note">Esta sección conserva referencias históricas del proyecto. Su presencia no implica una nueva afiliación ni confirma que los vínculos sigan vigentes.</p><div class="columns two">${state.data.institutions.map(i=>`<article class="card institution"><div class="institution-logo"><img src="${escape(i.logo)}" alt="Logotipo de ${escape(i.name)}"></div><div><h3>${escape(i.name)}</h3><p>${escape(i.description)}</p>${i.url?`<a href="${external(i.url)}" target="_blank" rel="noopener noreferrer">Sitio de la institución</a>`:''}</div></article>`).join('')}</div>`;}
const statusName = value => ({pending:'Pendiente',approved:'Aprobado',rejected:'Rechazado'}[value]||value);
function formLink(kind){
 const value=state.config.formsUrl;try{const u=new URL(value);if(u.protocol!=='https:'||u.hostname!=='script.google.com'||!/^\/macros\/s\/[^/]+\/exec$/.test(u.pathname))return null;u.searchParams.set('form',kind);return u.href;}catch{return null;}
}
const onboarding = { step: 1, age: '', birth: '', education: '', sucre: '' };
const regionCodes = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
const regionNames = new Intl.DisplayNames(['es'], { type: 'region' });
const countries = regionCodes.map(code => [code, regionNames.of(code)])
 .sort((a,b) => a[1].localeCompare(b[1], 'es'));
const educationLevels = ['Ninguno', 'Inicial', 'Primaria', 'Secundaria', 'Técnico', 'Universitario', 'Posgrado', 'Prefiero no responder'];

function partners(){
 return `<div class="partners" aria-label="Identidad institucional">
  <div><img src="./assets/brand/target.png" alt="Centro de Competencia OH TARGET USFX"><img src="./assets/brand/one-health.png" alt="Una Salud"></div>
  <img class="partner-footer" src="./assets/brand/cih-footer.png" alt="CIH LMU, DAAD exceed y Ministerio Federal de Cooperación Económica y Desarrollo de Alemania">
 </div>`;
}

function gate(){
 const {step, age, birth, education, sucre} = onboarding;
 const choices = (entries, selected) => entries.map(([value, label]) =>
  `<option value="${escape(value)}"${value===selected?' selected':''}>${escape(label)}</option>`).join('');
 const screens = {
  1: `<h2 id="gate-title">Cuéntanos sobre ti</h2>
   <label>País de nacimiento<select name="birth" required><option value="">Selecciona un país</option>${choices(countries,birth)}</select></label>
   <label>Edad en años<input name="age" type="number" min="0" max="120" step="1" inputmode="numeric" value="${escape(age)}" required></label>`,
  2: `<h2 id="gate-title">Dos preguntas más</h2>
   <label>Nivel de estudios más alto alcanzado<select name="education" required><option value="">Selecciona un nivel</option>${choices(educationLevels.map(v=>[v,v]),education)}</select></label>
   <fieldset><legend>¿Vives en la ciudad de Sucre, Bolivia?</legend>
   <label><input type="radio" name="sucre" value="si" ${sucre==='si'?'checked':''} required> Sí</label>
   <label><input type="radio" name="sucre" value="no" ${sucre==='no'?'checked':''}> No</label></fieldset>`,
  3: `<h2 id="gate-title">Primera entrada</h2>
   <p>Ya puedes entrar a ECOH, aprender a separar residuos y jugar.</p>
   <p class="small">Tus respuestas se descartan al entrar.</p>`
 };
 $('#app').innerHTML=`<main class="gate" id="main" tabindex="-1">
  <section class="gate-story"><h1>ECOH Ambiental</h1>
   <img class="ecoh-cover" src="./assets/brand/ecoh.png" alt="Proyecto ECOH, Clasifiquemos. ¡Por un mundo saludable!">
   <p>Aprende a separar los residuos de casa y practica con juegos.</p>
  </section>
  <section class="gate-form" aria-labelledby="gate-title">
   <p class="eyebrow">Paso ${step} de 3</p>
   <form id="onboarding" autocomplete="off">${screens[step]}
    <div class="actions">${step>1?'<button class="btn secondary" type="button" data-action="onboarding-back">Volver</button>':''}
    <button class="btn" type="submit">${step===3?'Entrar a ECOH':'Continuar'}</button></div>
   </form>
   <button class="link-button" data-action="privacy">Privacidad y datos</button>
   ${partners()}
  </section>
 </main>`;
}

function rememberOnboarding(form){
 for(const [name,value] of new FormData(form)) onboarding[name]=value;
}
function moveOnboarding(step){
 onboarding.step=step;
 gate();
 const title=$('#gate-title');
 title.tabIndex=-1;
 title.focus();
}
document.addEventListener('submit', event=>{
 if(event.target.id!=='onboarding')return;
 event.preventDefault();
 rememberOnboarding(event.target);
 if(onboarding.step<3){moveOnboarding(onboarding.step+1);return;}
 state.audience=Number(onboarding.age)>=18?'adult':'minor';
 if(!user())state.progress=[];
 Object.assign(onboarding,{step:1,age:'',birth:'',education:'',sucre:''});
 navigate();
});
function shell(){$('#app').innerHTML=`<aside class="sidebar">${brand()}<p class="nav-label">EXPLORA Y PARTICIPA</p><nav class="nav" aria-label="Navegación principal">${navItems.map(([id,ico,title])=>`<a href="#${id}" class="${state.route===id?'active':''}" ${state.route===id?'aria-current="page"':''}>${icon(ico)}${title}</a>`).join('')}</nav><div class="sidebar-bottom"><a href="#privacidad">Privacidad y datos</a></div></aside><div class="shell"><header class="topbar"><button class="mobile-menu" aria-label="Abrir menú" aria-expanded="false" data-action="menu">${icon('menu')}</button><span class="topbar-title">Educación que se convierte en acción</span><div class="top-actions"><button class="btn secondary tiny" data-action="change-person">Cambiar de persona</button></div></header><main class="main" id="main" tabindex="-1">${state.offline?'<p class="note">Sin conexión. Puedes usar el material descargado. Los formularios, mapas y videos necesitan Internet.</p>':''}<div id="page"></div><footer class="page-footer"><span>ECOH Ambiental</span><a href="#privacidad">Privacidad y datos</a>${partners()}</footer></main></div>`;}
function privacy(){return `<h1 id="modal-title">Privacidad y datos</h1><p>Responsable: Carlos, ECOH Ambiental. ${state.config.contactEmail?escape(state.config.contactEmail):'Contacto pendiente de configurar antes de publicar.'}</p><h2>Preguntas de entrada</h2><p>Tu edad, país de nacimiento, nivel de estudios y respuesta sobre Sucre se usan durante la entrada y se descartan al terminar. La edad se usa durante la visita para gestionar el progreso de los juegos.</p><h2>Este navegador</h2><p>Recordamos el país de la guía de reciclaje como preferencia, independientemente de las preguntas de entrada. Solo para adultos, guardamos el progreso de juegos localmente. No almacenamos aquí las respuestas demográficas. Borrar los datos, usar otro navegador o navegación privada puede volver a mostrar la entrada. No identificamos personas únicas ni usamos la IP para recordar la entrada.</p><button class="btn secondary" data-action="clear-local">Borrar datos de este navegador</button><h2>Reportes</h2><p>Cualquier persona puede enviar la ubicación y una fotografía de un lugar público. Quedan pendientes en Drive hasta su revisión. No incluyas rostros, matrículas ni domicilios particulares. El mapa solo muestra los datos del lugar después de su aprobación. La foto original queda privada.</p><h2>Servicios externos</h2><p>Los formularios usan Google Apps Script y Drive. Los videos y mapas cargan YouTube y OpenStreetMap solo al abrirlos. El alojamiento y estos servicios pueden procesar datos técnicos de conexión según sus propias políticas. Borrar datos del navegador no elimina envíos anteriores en Drive; contacta al responsable con tu código de envío.</p>`;}
const placeTypes = {
 'Botadero clandestino':['⚠','#b35914'],
 'Contenedor oficial de EMAS':['▣','#287c3c'],
 'Punto de compra de reciclables':['♻','#225b92']
};
let placesMap, placeMarkers, publicPlaceRequest;
function places(){
 const link=formLink('report');
 return `<h1>Lugares de reciclaje</h1>
 <div id="places-map" class="places-map-feature" aria-label="Mapa de lugares aprobados"></div>
 ${link?`<a class="btn" href="${escape(link)}" target="_blank" rel="noopener">Reportar un lugar</a>`:''}
 <div class="place-tools"><label>Tipo de lugar <select id="place-filter"><option value="">Todos</option>${Object.keys(placeTypes).map(type=>`<option>${escape(type)}</option>`).join('')}</select></label></div>
 <p id="places-status" role="status">Cargando lugares aprobados…</p><div id="places-list" class="columns two"></div>`;
}
async function getPublicPlaces(){
 const url=formLink('places');
 if(!url)throw Error('El mapa no está conectado.');
 const response=await fetch(url);
 if(!response.ok)throw Error('No se pudo cargar el mapa.');
 const data=await response.json();
 if(!Array.isArray(data.places))throw Error('Los lugares no están disponibles.');
 return data.places.filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180);
}
async function mountPlaces(){
 const host=$('#places-map');
 if(!host)return;
 if(window.L){
  placesMap=L.map(host).setView([-19.047,-65.26],13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(placesMap);
  placeMarkers=L.layerGroup().addTo(placesMap);
 }
 try {
  publicPlaceRequest??=getPublicPlaces().catch(error=>{publicPlaceRequest=null;throw error;});
  const results=await publicPlaceRequest;
  if(!host.isConnected)return;
  const filter=$('#place-filter');
  function show(){
   const rows=results.filter(p=>!filter.value||p.type===filter.value);
   $('#places-status').textContent=rows.length?`${rows.length} lugares aprobados.`:'Aún no hay lugares aprobados para esta selección.';
   $('#places-list').innerHTML=rows.map(p=>`<article class="place-item"><h2>${escape(p.name)}</h2><p>${escape(p.type)} · ${escape(p.country)}</p><p>${escape(p.address)}</p>${p.materials?`<p>Materiales: ${escape(p.materials)}</p>`:''}</article>`).join('');
   if(!placeMarkers)return;
   placeMarkers.clearLayers();
   for(const p of rows){
    const [symbol,color]=Object.hasOwn(placeTypes,p.type)?placeTypes[p.type]:['●','#494f55'];
    const marker=L.divIcon({className:'ecoh-map-pin',iconSize:[34,34],iconAnchor:[17,17],html:`<span style="background:${color}">${symbol}</span>`});
    const item=L.marker([p.lat,p.lng],{icon:marker,title:p.name}).addTo(placeMarkers);
    const detail=document.createElement('div');detail.textContent=`${p.name} · ${p.type}`;item.bindPopup(detail);
   }
   if(rows.length===1){placesMap.setView([rows[0].lat,rows[0].lng],17);placeMarkers.getLayers()[0].openPopup();}
   else if(rows.length)placesMap.fitBounds(rows.map(p=>[p.lat,p.lng]),{maxZoom:17,padding:[25,25]});
  }
  filter.addEventListener('change',show);show();
 }catch {if(host.isConnected)$('#places-status').textContent='No se pudieron cargar los lugares aprobados. Intenta recargar la página.';}
}
function news(){return `${intro('Información para actuar','Noticias y buenas ideas','Selección del responsable con enlaces a las fuentes.')}<div class="columns">${state.config.news.filter(n=>n.status==='published'&&['ALL',state.country].includes(n.country)).map(n=>`<article class="card"><h2>${escape(n.title)}</h2><p>${escape(n.summary)}</p><a href="${external(n.sourceUrl)}" target="_blank" rel="noopener noreferrer">Leer fuente original</a></article>`).join('')||'<p>No hay noticias publicadas todavía.</p>'}</div>`;}
function finishRound(){const r=state.round;playSound(r.score>=4?'win':'lose');if(user()){let p=state.progress.find(p=>p.country===r.country&&p.level===r.level);if(!p){p={country:r.country,level:r.level,best:0,attempts:0};state.progress.push(p);}p.best=Math.max(p.best,r.score);p.attempts++;r.saveMessage=saveLocal('ecoh-progress-v2',state.progress)?'Resultado guardado solo en este navegador.':'No fue posible guardarlo en el navegador. Conservamos el resultado durante esta visita.';}else r.saveMessage='Resultado de esta sesión. No se guardó un perfil.';renderPage();}
function renderPage(){if(state.route!=='juegos'||!state.round||state.round.finished)stopMusic();if(placesMap){placesMap.remove();placesMap=null;placeMarkers=null;}const pages={inicio:home,aprender:learn,juegos:games,derechos:rights,lugares:places,videos,noticias:news,proyecto:project,privacidad:privacy};$('#page').innerHTML=(pages[state.route]||home)();if(state.route==='lugares')mountPlaces();}
function render(){if(!admitted())gate();else{shell();renderPage();}}
function navigate(){let h=location.hash.slice(1);if(h==='entrada-adulta'){history.replaceState(null,'',location.pathname+location.search+'#inicio');h='inicio';}if(h!==state.route){state.round=null;state.quiz=null;}state.route=h||'inicio';render();window.scrollTo(0,0);}
function resetLocal(){stopMusic();for(const k of ['ecoh-entry-v2','ecoh-progress-v2','ecoh-country-v2'])try{localStorage.removeItem(k);}catch{}Object.assign(onboarding,{step:1,age:'',birth:'',education:'',sucre:''});state.audience=null;state.progress=[];state.round=null;state.quiz=null;$('#modal').close();history.replaceState(null,'',location.pathname);render();}
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||el.disabled)return;
 if(el.dataset.lesson)return showLesson(el.dataset.lesson);
 if(el.dataset.level){state.round=buildRound(state.data.lessons,state.country,Number(el.dataset.level));musicBeat=0;startMusic();renderPage();return;}
 if(el.dataset.answer){if(state.round?.level===3&&!$('.draggable.selected'))return toast('Toca primero el objeto o arrástralo al contenedor.');return answer(el.dataset.answer);}
 if(el.dataset.quizOption){const z=state.quiz,q=state.data.rights.questions[z.index];if(z.checked)return;if(!q.multiple)z.selected=[];const id=el.dataset.quizOption;z.selected=z.selected.includes(id)?z.selected.filter(v=>v!==id):[...z.selected,id];$$('[data-quiz-option]').forEach(b=>{const yes=z.selected.includes(b.dataset.quizOption);b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',yes);});return;}

 switch(el.dataset.action){
 case 'onboarding-back':rememberOnboarding($('#onboarding'));moveOnboarding(onboarding.step-1);break;
 case 'privacy':modal(privacy());break;
 case 'clear-local':case 'change-person':resetLocal();break;
 case 'menu':el.setAttribute('aria-expanded',$('.sidebar').classList.toggle('open'));break;
 case 'exit-game':state.round=null;renderPage();break;
 case 'sound':state.sound=!state.sound;if(state.sound)startMusic();else stopMusic();el.innerHTML=icon(state.sound?'sound':'mute');el.setAttribute('aria-pressed',state.sound);el.setAttribute('aria-label',state.sound?'Desactivar sonidos':'Activar sonidos');break;
 case 'select-object':el.classList.toggle('selected');el.setAttribute('aria-pressed',el.classList.contains('selected'));toast('Elige el contenedor.');break;
 case 'next-question':if(nextQuestion(state.round)){if(state.round.finished)finishRound();else renderPage();}break;
 case 'start-quiz':state.quiz={index:0,score:0,selected:[],checked:false};renderPage();break;
 case 'exit-quiz':state.quiz=null;renderPage();break;
 case 'check-quiz':{const z=state.quiz;if(z.checked)return;if(!z.selected.length)return toast('Selecciona una respuesta.');const q=state.data.rights.questions[z.index],correct=sameAnswers(z.selected,q.correct);if(correct)z.score++;z.checked=true;$$('[data-quiz-option]').forEach(b=>{b.disabled=true;b.classList.toggle('correct',q.correct.includes(b.dataset.quizOption));b.classList.toggle('incorrect',z.selected.includes(b.dataset.quizOption)&&!q.correct.includes(b.dataset.quizOption));});$('#quiz-feedback').textContent=(correct?'¡Muy bien! ':'Sigamos aprendiendo. ')+q.feedback;el.classList.add('hidden');$('#next-quiz').classList.remove('hidden');break;}
 case 'next-quiz':state.quiz.index++;state.quiz.selected=[];state.quiz.checked=false;renderPage();break;
 case 'load-video':{
  const id=el.dataset.video;
  if(!videoIds.includes(id))break;
  const player=el.closest('[data-player]');
  player.classList.add('loaded');
  player.innerHTML=`<iframe title="Video ${videoIds.indexOf(id)+1} de ECOH" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  break;
 }

 }
});
document.addEventListener('dragstart',e=>{if(e.target.closest('.draggable'))e.dataTransfer.setData('text/plain',state.round.questions[state.round.index].item.id);});
document.addEventListener('dragover',e=>{
 const target=e.target.closest('.drop-target');
 if(target&&state.round?.level===3&&!state.round.answered){e.preventDefault();target.classList.add('drop-hover');}
});
document.addEventListener('dragleave',e=>e.target.closest('.drop-target')?.classList.remove('drop-hover'));
document.addEventListener('dragend',()=>$$('.drop-hover').forEach(el=>el.classList.remove('drop-hover')));
let touchDrag;
document.addEventListener('pointerdown',e=>{
 const object=e.target.closest('.draggable');
 if(!object||e.pointerType==='mouse'||state.round?.answered)return;
 touchDrag={object,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 object.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
 const d=touchDrag;if(!d||d.id!==e.pointerId)return;
 const x=e.clientX-d.x,y=e.clientY-d.y;
 if(!d.moved&&Math.hypot(x,y)<8)return;
 d.moved=true;
 d.object.style.translate=`${x}px ${y}px`;
 d.object.classList.add('touch-dragging');
 $$('.drop-hover').forEach(el=>el.classList.remove('drop-hover'));
 document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop-target')?.classList.add('drop-hover');
});
function endTouchDrag(e){
 const d=touchDrag;if(!d||d.id!==e.pointerId)return;
 touchDrag=null;
 const target=d.moved&&e.type==='pointerup'?document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop-target'):null;
 d.object.classList.remove('touch-dragging');d.object.style.translate='';
 $$('.drop-hover').forEach(el=>el.classList.remove('drop-hover'));
 if(d.moved){const block=event=>event.stopPropagation();d.object.addEventListener('click',block,{once:true,capture:true});setTimeout(()=>d.object.removeEventListener('click',block,true),350);}
 if(target)answer(target.dataset.answer);
}
document.addEventListener('pointerup',endTouchDrag);
document.addEventListener('pointercancel',endTouchDrag);
document.addEventListener('drop',e=>{const el=e.target.closest('[data-answer]');if(el){e.preventDefault();if(state.round&&!state.round.finished&&e.dataTransfer.getData('text/plain')===state.round.questions[state.round.index].item.id)answer(el.dataset.answer);}});
$('#close-modal').addEventListener('click',()=>$('#modal').close());
window.addEventListener('hashchange',navigate);
window.addEventListener('offline',()=>{state.offline=true;render();});window.addEventListener('online',()=>{state.offline=false;render();});
async function init(){try{const [d,c]=await Promise.all([fetch('./data/content.json'),fetch('./data/settings.json')]);if(!d.ok||!c.ok)throw new Error('No se pudieron cargar los materiales.');state.data=await d.json();state.config=await c.json();navigate();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});}catch(e){$('#app').innerHTML=`<main class="initial"><h1>No pudimos cargar ECOH.</h1><p>${escape(e.message)}</p></main>`;}}
init();

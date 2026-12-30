function ajustarRunner(){
  const c=document.getElementById('runner');
  const s=document.getElementById('scene');
  c.width=s.clientWidth;
  c.height=s.clientHeight;
}
window.addEventListener('resize',ajustarRunner);
ajustarRunner();

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const COLORS = ["red","blue","green","yellow","pink","orange","purple","black","white","brown"];
  const SIZES = ["20px","30px","40px","50px","60px","25px","35px","45px"];
  const ES = { red:"ROJO", blue:"AZUL", green:"VERDE", yellow:"AMARILLO", pink:"ROSA", orange:"NARANJA", purple:"MORADO", black:"NEGRO", white:"BLANCO", brown:"CAFÉ" };
  const THEMES = ["campo","ciudad","nieve","desierto","playa","bosque"];
  const paintOf = (c) => c === "white" ? "#eee" : c;

  const colorLevel = (prop, label) => (i) => {
    const c = COLORS[i % COLORS.length];
    return { code:`${prop}: ${c};`, paint:paintOf(c), graffiti: label ? `${label} ${ES[c]}` : ES[c], hint:`${prop}: ${c};` };
  };
  const sizeLevel = (prop, paint, label) => (i) => {
    const s = SIZES[i % SIZES.length];
    return { code:`${prop}: ${s};`, paint, graffiti: label || s, hint:`${prop}: ${s};` };
  };
  const stepLevel = (prop, paint, label) => (i) => {
    const v = (i % 5) * 5 + 5;
    const code = prop === "border" ? `border: ${(i % 5) + 1}px solid black;` : `${prop}: ${v}px;`;
    return { code, paint, graffiti:label, hint:code };
  };

  const LEVELS = [
    { id:1, world:"PULPITO", title:"1: Color de letras", mission:"Pinta las <b>letras</b> letra por letra. Son 25 ejercicios.", make:colorLevel("color") },
    { id:2, world:"PULPITO", title:"2: Fondo del vagón", mission:"Pinta el <b>fondo</b> del vagón 25 veces.", make:colorLevel("background","FONDO") },
    { id:3, world:"PULPITO", title:"3: Letras gigantes", mission:"Haz que la letra <b>crezca</b> mientras tipeas. 25 ejercicios.", make:sizeLevel("font-size","#ffd93d") },
    { id:4, world:"PULPITO", title:"4: Centra tu graffiti", mission:"Centra tu graffiti 25 veces.", make:()=>({ code:"text-align: center;", paint:"#c084fc", graffiti:"CENTRADO", hint:"text-align: center;" }) },
    { id:5, world:"TAGGER", title:"5: Ancho", mission:"Ancho del graffiti. 25 ejercicios.", make:sizeLevel("width","#ff9f00","ANCHO") },
    { id:6, world:"TAGGER", title:"6: Alto", mission:"Alto del graffiti. 25 ejercicios.", make:sizeLevel("height","#a55eea","ALTO") },
    { id:7, world:"TAGGER", title:"7: Borde", mission:"Borde de 1px a 5px. 25 ejercicios.", make:stepLevel("border","#222","BORDE") },
    { id:8, world:"TAGGER", title:"8: Esquinas redondas", mission:"Esquinas redondas. 25 ejercicios.", make:stepLevel("border-radius","#20bf6b","REDONDO") },
    { id:9, world:"WRITER", title:"9: Margin", mission:"Sepáralo. 25 ejercicios.", make:stepLevel("margin","#eb3b5a","AIRE") },
    { id:10, world:"WRITER", title:"10: Padding", mission:"Aire adentro. 25 ejercicios.", make:stepLevel("padding","#f7b731","PADDING") },
    { id:11, world:"WRITER", title:"11: Jefe Color", mission:"Jefe: 25 colores rápidos.", make:colorLevel("color","JEFE") },
    { id:12, world:"LEYENDA", title:"12: JEFE FINAL", mission:"Jefe final contra MORDIDA . 25 tamaños.", make:(i)=>{ const s = 40 + (i % 4) * 10; return { code:`font-size: ${s}px;`, paint:"#c084fc", graffiti:"LEYENDA", hint:`font-size: ${s}px;` }; } },
  ];

const num = (k,d) => { const v = parseInt(localStorage.getItem(k)); return Number.isFinite(v) ? v : d; };
  let idx = Math.min(Math.max(num('inkto_idx',0),0), LEVELS.length-1);
  let exIdx = Math.min(Math.max(num('inkto_ex',0),0),24);
  let ink = Math.max(num('inkto_ink',0),0);
  let inkNivel = 0; // 🫟 tinta ganada en este nivel
  let done = [];
try{ done = JSON.parse(localStorage.getItem('inkto_done') || "[]"); }catch{ done = []; }
  let lives = 3, distance = 0, current = null, lastThrowLen = 0, hintTimer = null, isGameOver = false;
  let burbuja = false, fantasmaHasta = 0, unlockedTracks = [0];
  try{ unlockedTracks = JSON.parse(localStorage.getItem('inkto_tracks') || "[0]"); }catch{ unlockedTracks = [0]; }
let currentTrack = unlockedTracks[Math.floor(Math.random()*unlockedTracks.length)];
  const PROTAGONISTAS=[
    {id:'inkto',nombre:'Inkto',precio:0,img:'imagenes/protagonista/inkto.png',push:'imagenes/protagonista/inkto-push.png'},
    {id:'lolo',nombre:'Lolo',precio:25,img:'imagenes/protagonista/lolo.png',push:'imagenes/protagonista/lolo-push.png'},
    {id:'omar',nombre:'Omar',precio:30,img:'imagenes/protagonista/omar.png',push:'imagenes/protagonista/omar-push.png'},
    {id:'nigel',nombre:'Nigel',precio:35,img:'imagenes/protagonista/nigel.png',push:'imagenes/protagonista/nigel-push.png'},
    {id:'sir-pinch',nombre:'Sir Pinch',precio:45,img:'imagenes/protagonista/sir-pinch.png',push:'imagenes/protagonista/sir-pinch-push.png'},
    {id:'sumi',nombre:'Sumi',precio:50,img:'imagenes/protagonista/sumi.png',push:'imagenes/protagonista/sumi-push.png'}
  ];
  const VILLANOS=[
    {id:'mordida',nombre:'Mordida',precio:0,img:'imagenes/villanos/mordida.png',push:'imagenes/villanos/mordida-push.png'},
    {id:'tilapio',nombre:'Tilapio',precio:25,img:'imagenes/villanos/tilapio.png',push:'imagenes/villanos/tilapio-push.png'},
    {id:'lady-gull',nombre:'Lady Gull',precio:30,img:'imagenes/villanos/lady-gull.png',push:'imagenes/villanos/lady-gull-push.png'},
    {id:'monsieur-poulpe',nombre:'Monsieur Poulpe',precio:40,img:'imagenes/villanos/monsieur-poulpe.png',push:'imagenes/villanos/monsieur-poulpe-push.png'},
    {id:'kawasemi',nombre:'Kawasemi',precio:50,img:'imagenes/villanos/kawasemi.png',push:'imagenes/villanos/kawasemi-push.png'},
    {id:'orca-winfrey',nombre:'Orca Winfrey',precio:60,img:'imagenes/villanos/orca-winfrey.png',push:'imagenes/villanos/orca-winfrey-push.png'}
  ];
  let personajesComprados=['inkto','mordida'];
  try{ personajesComprados=JSON.parse(localStorage.getItem('inkto_personajes')||'["inkto","mordida"]'); }catch{}
  let protaId=localStorage.getItem('inkto_prota')||'inkto';
  let villanoId=localStorage.getItem('inkto_villano')||'mordida';
  const protaActual=()=>PROTAGONISTAS.find(p=>p.id===protaId)||PROTAGONISTAS[0];
  const villanoActual=()=>VILLANOS.find(p=>p.id===villanoId)||VILLANOS[0];
  let modoPopup = 'typing';
  let enMenu = true; // true = estás en el menú, la corrida no arranca sola
// UN SOLO SISTEMA: la distancia SALE de las vidas
  // 3 vidas = 0 lejos, 2 = 33, 1 = 67, 0 = 100 te comió
  function sincronizarDistancia(){
    distance = Math.max(0, Math.min(100, Math.round((3 - lives) * 100 / 3)));
  }
const el = {
    input:$('input'), paint:$('paintLayer'), title:$('title'), mission:$('mission'),
    target:$('targetCode'), graffiti:$('graffitiText'), bar25:$('bar25'), prog:$('progLabel'),
    ej:$('ejercicios'), msg:$('msg'), inkCount:$('inkCount'), vagones:$('vagones'), rank:$('levelName'),
    lives:$('lives'), livesTop:$('livesTop'), mordidaBar:$('mordidaBar'), shark:$('sharkChar'), inkto:$('inktoChar'),
    caza:$('caza'),scene:$('scene'), dist:$('distLabel'), btnHint:$('btnHint'),
    btnMusic:$('btnMusic'), btnReset:$('btnReset'),
    banco:$('banco'), popup:$('popupPintar'), preview:$('previewPaint'), modoZona:$('modoZona'),
    manchas:[...document.querySelectorAll('.mancha')], overlay:document.querySelector('.graffitiOverlay'),
  };

  // Guarda el progreso: siempre en el celular, y si hay sesión, en la nube
  const save = () => {
    localStorage.setItem('inkto_idx',idx); localStorage.setItem('inkto_ex',exIdx);
    localStorage.setItem('inkto_ink',ink); localStorage.setItem('inkto_done',JSON.stringify(done));
    localStorage.setItem('inkto_tracks',JSON.stringify(unlockedTracks));
    // Si hay sesión de Google, también sube a Firestore
    if (window.inktoGuardar) window.inktoGuardar({ idx, exIdx, ink, done, unlockedTracks });
  };
  const setMsg = (t) => { el.msg.textContent = t; const r=$('runnerMsg'); if(r) r.textContent=t; };
  const shieldActive = () => burbuja || Date.now() < fantasmaHasta;
  const consumirBurbuja = () => {
    if(Date.now() < fantasmaHasta) return '👻 ¡Fantasma! Te atravesó el golpe.';
    if(burbuja){ burbuja = false; return '🫧 ¡La burbuja te salvó y explotó!'; }
    return null;
  };
  const isLetterLevel = () => LEVELS[idx].id === 1 || LEVELS[idx].id === 3;
  const palabra = () => current.code.replace(' ','');
  function paintGraffitiByLevel(pct, good){
    const L = LEVELS[idx];
    const text = current.graffiti;
    if(L.id === 1){
      el.paint.style.display = "none"; el.paint.style.height = "0%";
      el.graffiti.style.opacity = "1";
      el.graffiti.style.fontSize = "30px";
      el.graffiti.style.color = "white";
      const painted = Math.floor((pct/100) * text.length);
      let html = "";
      for(let i=0;i<text.length;i++){
        if(i < painted) html += `<span style="color:${current.paint};text-shadow:0 0 12px ${current.paint}">${text[i]}</span>`;
        else html += `<span style="color:rgba(255,255,255,0.25)">${text[i]}</span>`;
      }
      el.graffiti.innerHTML = html;
    } else if(L.id === 3){
      el.paint.style.display = "none"; el.paint.style.height = "0%";
      el.graffiti.style.opacity = "1";
      el.graffiti.style.color = "white";
      const targetSize = parseInt(current.code.match(/(\d+)px/)?.[1] || "40");
      const size = 14 + (pct/100) * (targetSize - 14);
      el.graffiti.style.fontSize = size + "px";
      el.graffiti.textContent = text;
    } else {
      el.paint.style.display = "block";
      el.graffiti.style.opacity = "0";
      el.graffiti.textContent = "";
      el.paint.style.height = pct + "%";
    }
  }
let inkEjercicio = -1;
  function render(){
    const L = LEVELS[idx]; current = L.make(exIdx); isGameOver = false;
    // 🫟 La tinta es por ejercicio: cada ejercicio arranca en cero
    const claveEj = idx * 100 + exIdx;
    if(claveEj !== inkEjercicio){ inkEjercicio = claveEj; inkNivel = 0; }
    if($('inkLabel')) $('inkLabel').textContent = '🫟 +' + inkNivel;
    aplicarEra();
    el.title.textContent = "Nivel " + L.title;
    el.mission.innerHTML = L.mission + " Si fallas, MORDIDA MARTILLO se acerca.";
    el.target.textContent = "OBJETIVO: " + current.graffiti;
    el.paint.style.background = current.paint;
    if(L.id === 1 || L.id === 3){ el.paint.style.display = "none"; el.paint.style.height = "0%"; }
    else { el.paint.style.display = "block"; el.paint.style.height = "0%"; }
    el.bar25.style.width = (exIdx / 25 * 100) + "%";
    el.prog.textContent = `Ejercicio ${exIdx + 1} / 25 • Nivel ${idx + 1} / 12 • ${L.world}`;
    if($('eraLabel')) $('eraLabel').textContent = eraDe().nombre;
    el.ej.textContent = `${exIdx} / 25`;
    el.input.value = ""; el.input.disabled = true; lastThrowLen = 0;
    if(el.popup) el.popup.style.display = "none";
    if(L.id === 1){
      el.graffiti.style.opacity = "1"; el.graffiti.style.fontSize = "30px";
      paintGraffitiByLevel(0, 0);
    } else if(L.id === 3){
      el.graffiti.textContent = current.graffiti; el.graffiti.style.opacity = "1"; el.graffiti.style.fontSize = "14px"; el.graffiti.style.color = "white";
    } else {
      el.graffiti.textContent = ""; el.graffiti.style.opacity = "0"; el.graffiti.style.fontSize = "26px"; el.graffiti.style.color = "white";
    }
    el.manchas.forEach(m => { m.style.opacity="0"; m.style.transform="scale(.2)"; m.style.color=current.paint; });
    el.inkto.classList.remove('pintando');
    update(); renderShop();
    if(!enMenu) iniciarRunner();
  }
/* ===== Runner: persecución por épocas ===== */
  const ERAS=[
    {id:'vapor',nombre:'🚂 Era Vapor',tren:'🚂',img:'imagenes/fondos/tren-vapor.png',fondo:'imagenes/fondos/fondo-vapor.png',vel:3,obs:['🪨','🪵','🛢️']},
    {id:'tranvia',nombre:'🚋 Era Tranvía',tren:'🚋',img:'imagenes/fondos/tren-tranvia.png',fondo:'imagenes/fondos/fondo-tranvia.png',vel:4,obs:['🪨','🚧','💡']},
    {id:'metro',nombre:'🚇 Era Metro',tren:'🚇',img:'imagenes/fondos/tren-metro.png',fondo:'imagenes/fondos/fondo-metro.png',vel:5,obs:['🚧','🧳','🪨']},
    {id:'neon',nombre:'🌃 Era Neón',tren:'🚈',img:'imagenes/fondos/tren-neon.png',fondo:'imagenes/fondos/fondo-neon.png',vel:6,obs:['🚧','📦','🛢️']},
    {id:'bala',nombre:'🚄 Era Bala',tren:'🚄',img:'imagenes/fondos/tren-bala.png',fondo:'imagenes/fondos/fondo-bala.png',vel:7.5,obs:['📦','🚧','🪨']}
  ];
 const eraDe=()=>ERAS[Math.min(4,Math.floor(idx/3))];
  const cv=$('runner'),ctx=cv.getContext('2d');
  const imgInkto=new Image(); imgInkto.src=protaActual().img;
  const imgInktoPush=new Image(); imgInktoPush.src=protaActual().push;
  const imgMordida=new Image(); imgMordida.src=villanoActual().img;
  const imgMordidaPush=new Image(); imgMordidaPush.src=villanoActual().push;
  function aplicarPersonajes(){
    imgInkto.src=protaActual().img; imgInktoPush.src=protaActual().push;
    imgMordida.src=villanoActual().img; imgMordidaPush.src=villanoActual().push;
    if(el.inkto) el.inkto.src=protaActual().img;
    if(el.shark) el.shark.src=villanoActual().img;
  }
  const imgCaja=new Image(); imgCaja.src='imagenes/obstaculos/caja.png';
  const imgLlanta=new Image(); imgLlanta.src='imagenes/obstaculos/llanta.png';
  const imgMurcielago=new Image(); imgMurcielago.src='imagenes/obstaculos/murcielago.png';
  const imgBurbuja=new Image(); imgBurbuja.src='imagenes/protagonista/inkto-burbuja.png';
  const imgFantasma=new Image(); imgFantasma.src='imagenes/protagonista/inkto-fantasma.png';
  const imgResbala=[1,2,3].map(n=>{ const i=new Image(); i.src=`imagenes/villanos/mordida-resbala-${n}.png`; return i; });
const imgTren=$('trainImg');
  let corriendo=false,bote=0,py=0,vy=0,agachado=0,cosas=[],spawn=0,frame=0,cazaT=0;
  let murcielagos=0,cosasCount=0,corazonT=0,resbalaT=0;
  let banco=[],letraT=50,turbo=0;
  let pausado=false,pausaDibujada=false;
  const btnPausa=$('btnPausa');
  btnPausa.addEventListener('pointerdown',e=>e.stopPropagation());
  function togglePausa(){
    if(!corriendo)return;
    pausado=!pausado;pausaDibujada=false;
    btnPausa.textContent=pausado?'▶️':'⏸️';
    soltarAbajo();
    try{ if(musicOn){ pausado?musicAudio.pause():musicAudio.play().catch(()=>{}); } }catch(e){}
    setMsg(pausado?'⏸️ Pausa':'▶️ ¡Sigue corriendo!');
  }
  btnPausa.addEventListener('click',e=>{e.stopPropagation();togglePausa();});
  function pintarBanco(){
    if(!el.banco||!current) return;
    const p=palabra();
    el.banco.textContent='🏦 '+p.split('').map((ch,i)=>i<banco.length?ch:'_').join(' ');
  }
  // Arranca la persecución
  function iniciarRunner(){
    // Esconde todas las pantallas, incluido el menú, y muestra la corrida
    ['menuView','mapView','logrosView','lienzoView','escuelaView'].forEach(v=>{ const e=$(v); if(e)e.style.display='none'; });
    $('gameView').style.display='block';
    // Limpia poderes y estados del intento anterior
    burbuja=false; fantasmaHasta=0; resbalaT=0; corazonT=0;
    isGameOver=false; pausado=false;
    sincronizarDistancia();
// Pone la época que toca según el nivel: tren, fondo y velocidad
    const era=eraDe();
    el.scene.dataset.era=era.id;
    $('trainImg').src=era.img;
    if(el.inkto) el.inkto.src='imagenes/inkto.png';
    if(el.shark) el.shark.src='imagenes/mordida.png';
    el.scene.classList.add('corriendo');
    // El canvas agarra el tamaño real de la escena; si mide 0 (pantalla oculta), usa 700x320
    cv.width=el.scene.clientWidth||700;cv.height=el.scene.clientHeight||320;
    // Reinicia la corrida: posición, obstáculos, banco de letras y pausa
    corriendo=true;bote=0;py=0;vy=0;agachado=0;cosas=[];spawn=70;cazaT=0;banco=[];letraT=50;turbo=0;pausado=false;pausaDibujada=false;btnPausa.textContent='⏸️';btnPausa.style.display='block';
    el.input.disabled=true;
    pintarBanco();
    setMsg(era.nombre+': junta las letras de '+palabra());
    // Arranca el loop de animación
    requestAnimationFrame(loopRunner);
  }
   // Controles tipo Dino: mantener abajo = agachado siempre, abajo en el aire = cae rápido
  let abajo=false;
  function brincar(){ if(corriendo && !pausado && py===0 && !abajo) vy=-11.5; }
  function agachar(){ if(corriendo && !pausado) abajo=true; }
  function soltarAbajo(){ abajo=false; agachado=0; }

document.addEventListener('keydown',e=>{
    if(!corriendo) return;
    const tecla=e.key.toLowerCase();
    if(tecla==='p'||e.key==='Escape'){ e.preventDefault(); togglePausa(); return; }
    if(pausado) return;
    if(e.code==='Space'||e.key==='ArrowUp'||tecla==='w'){ e.preventDefault(); if(!e.repeat)brincar(); }
    if(e.key==='ArrowDown'||tecla==='s'){ e.preventDefault(); agachar(); }
  });
  document.addEventListener('keyup',e=>{
    if(e.key==='ArrowDown'||e.key.toLowerCase()==='s') soltarAbajo();
  });
  let toqueY=null;
  cv.addEventListener('pointerdown',e=>{ toqueY=e.clientY; });
  cv.addEventListener('pointermove',e=>{
    if(toqueY===null) return;
    if(e.clientY-toqueY>30) agachar();
    else if(toqueY-e.clientY>30){ brincar(); toqueY=e.clientY; }
  });
  cv.addEventListener('pointerup',e=>{
    if(toqueY===null) return;
    if(!abajo && Math.abs(e.clientY-toqueY)<=30) brincar();
    soltarAbajo();
    toqueY=null;
  });
  cv.addEventListener('pointercancel',()=>{ soltarAbajo(); toqueY=null; });
  cv.addEventListener('pointerleave',()=>{ soltarAbajo(); toqueY=null; });

  // Llegaste al vagón: se abre el popup de pintar
  function alcanzarVagon(){
    corriendo=false;pausado=false;btnPausa.style.display='none';
    el.scene.classList.remove('corriendo');
    setMsg('🎨 ¡Lo alcanzaste! Pinta el vagón');
    abrirPopup();
  }
  function pintarPrevia(pct){
    if(!el.preview) return;
    el.preview.style.background=`linear-gradient(90deg, ${current.paint} ${pct}%, rgba(255,255,255,.08) ${pct}%)`;
    el.preview.textContent=current.graffiti;
  }
  function abrirPopup(){
    if(!el.popup){ el.input.disabled=false; el.input.focus(); return; }
    el.popup.style.display='flex';
    pintarPrevia(0);
    document.querySelectorAll('#popupPintar [data-modo]').forEach(b=>{
      b.onclick=()=>{ modoPopup=b.dataset.modo; pintarModo(); };
    });
    pintarModo();
  }
  function cerrarPopup(){ if(el.popup) el.popup.style.display='none'; }
  function pintarModo(){
    if(modoPopup==='bloques') modoBloques();
    else if(modoPopup==='ia') modoIA();
    else modoTyping();
  }
  function botonPintar(){
    const b=document.createElement('button');
    b.className='btn-paint'; b.textContent='🎨 PINTAR'; b.onclick=check;
    return b;
  }
  function modoTyping(){
    el.modoZona.innerHTML='';
    el.input.value=''; el.input.disabled=false;
    el.modoZona.appendChild(el.input);
    el.modoZona.appendChild(botonPintar());
    pintarPrevia(0);
    el.input.focus();
  }
  function modoBloques(){
    const partes=current.code.replace(';',' ;').replace(':',' :').split(' ').filter(Boolean);
    let paso=0;
    el.input.value=''; el.input.disabled=false;
    el.modoZona.innerHTML='<div id="bloqueLinea" style="min-height:34px;font-weight:900;font-size:20px"></div>';
    const linea=el.modoZona.querySelector('#bloqueLinea');
    const revueltos=[...partes].sort(()=>Math.random()-0.5);
    revueltos.forEach(tok=>{
      const b=document.createElement('button');
      b.textContent=tok;
      b.style.cssText='margin:4px;padding:12px 16px;border:none;border-radius:12px;font-weight:900;font-size:18px;cursor:pointer;background:#334155;color:white';
      b.onclick=()=>{
        if(tok===partes[paso]){
          paso++; b.disabled=true; b.style.opacity='.3';
          linea.textContent=partes.slice(0,paso).join(' ').replace(' :',':').replace(' ;',';');
          pintarPrevia(paso/partes.length*100);
          if(paso>=partes.length) el.input.value=current.code;
        }else{
          b.style.background='#ff2d55';
          setTimeout(()=>b.style.background='#334155',300);
        }
      };
      el.modoZona.appendChild(b);
    });
    el.modoZona.appendChild(botonPintar());
  }
  function modoIA(){
    const malo=current.code.replace(/: ([a-z]+)/,(m,v)=>': '+v.split('').reverse().join(''));
    el.input.value=''; el.input.disabled=false;
    el.modoZona.innerHTML=`<div style="font-size:14px;opacity:.85">🤖 La IA puso esto, ¿está bien?</div>
      <div style="font-weight:900;font-size:22px;margin:8px 0">${malo}</div>
      <div id="iaBtns"></div><div id="iaZona"></div>`;
    const btns=el.modoZona.querySelector('#iaBtns');
    const zona=el.modoZona.querySelector('#iaZona');
    const bBien=document.createElement('button'); bBien.textContent='✅ ESTÁ BIEN';
    const bMal=document.createElement('button'); bMal.textContent='❌ ESTÁ MAL';
    [bBien,bMal].forEach(b=>b.style.cssText='margin:4px;padding:12px 16px;border:none;border-radius:12px;font-weight:900;cursor:pointer;background:#334155;color:white');
    bBien.onclick=()=>setMsg('🤖 Revísalo bien, algo huele mal ahí...');
    bMal.onclick=()=>{
      btns.innerHTML='';
      zona.innerHTML='<div style="font-size:14px;opacity:.85">Corrígelo tú:</div>';
      zona.appendChild(el.input);
      zona.appendChild(botonPintar());
      el.input.focus();
    };
    btns.appendChild(bBien); btns.appendChild(bMal);
  }

// Dibuja solo si la imagen sí cargó, pa que no truene el loop
  const dibujar=(img,x,y,w,h)=>{ if(img && img.complete && img.naturalWidth) ctx.drawImage(img,x,y,w,h); };

function dibujarCosa(c){
    ctx.save();ctx.translate(c.x,c.y);
    ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.45)';
    if(c.t==='letra'){
      ctx.shadowColor=current.paint;ctx.shadowBlur=6;
      ctx.fillStyle=current.paint;
      ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='#fff';ctx.font='900 22px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(c.ch.toUpperCase(),0,1);
      ctx.textAlign='left';ctx.textBaseline='alphabetic';
    }else if(c.t==='power'){
      const iconos={burbuja:'🫧',mancha:'🪣',bomba:'💥',fantasma:'👻',pincel:'🖌️'};
      const pulso=1+Math.sin(frame/4)*0.12;
      ctx.shadowColor='#a855f7';ctx.shadowBlur=14;
      ctx.font=(42*pulso)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(iconos[c.e],0,0);
      ctx.shadowBlur=0;
      ctx.textAlign='left';ctx.textBaseline='alphabetic';
    }else if(c.e==='splat'){
      ctx.shadowColor='#a855f7';ctx.shadowBlur=6;
      ctx.font='38px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('🫟',0,0);
      ctx.shadowBlur=0;
      ctx.textAlign='left';ctx.textBaseline='alphabetic';
    }else if(c.e==='corazon'){
      const pulso=1+Math.sin(frame/4)*0.15;
      ctx.shadowColor='#ff2d55';ctx.shadowBlur=14;
      ctx.font=(42*pulso)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('❤️',0,0);
      ctx.shadowBlur=0;
      ctx.textAlign='left';ctx.textBaseline='alphabetic';
    }else if(c.e==='caja'){
      dibujar(imgCaja,-38,-46,76,54);
    }else if(c.e==='llanta'){
      dibujar(imgLlanta,-42,-41,84,49);
    }else{ // murciélago, pa agacharse
      const flap=Math.sin(frame/3)*5;
      dibujar(imgMurcielago,-42,-40+flap,84,81);
    }
    ctx.restore();
  }
// Obstáculo te pega: Mordida se acerca
  function activarCaza(){
    // Si traes burbuja o fantasma, el golpe no cuenta
    const salvado=consumirBurbuja();
    if(salvado){ setMsg(salvado); update(); return; }
    // Pierdes una vida y Mordida se acerca según las vidas que quedan
    lives--; cazaT=300; sincronizarDistancia(); save(); update();
    // Sin vidas, te atrapó, a menos que traigas revivir guardado
    if(lives<=0 && localStorage.getItem('inkto_vent_revivir')){
      localStorage.removeItem('inkto_vent_revivir'); lives=1; sincronizarDistancia();
      setMsg('❤️ ¡Reviviste sin reiniciar!'); save(); update(); return;
    }
    if(lives<=0){ gameOverByMordida(); return; }
    setMsg('💥 ¡Te pegaste! Mordida se acerca, te quedan '+lives+' ❤️');
  }
// Loop de la persecución
  function loopRunner(){
    if(!corriendo) return;
    if(pausado){
      if(!pausaDibujada){
        pausaDibujada=true;
        ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,cv.width,cv.height);
      }
      requestAnimationFrame(loopRunner);return;
    }
const era=eraDe(),W=cv.width,H=cv.height,suelo=H-42;
    frame++;
    if(corazonT>0)corazonT--;
    if(resbalaT>0)resbalaT--;
    // Un poder a la vez: al perderlo, 8s sin que salga otro power-up
    if(typeof powerT==='undefined'){powerT=0;poderAntes=false;}
    if(powerT>0)powerT--;
    const poderActivo = burbuja || Date.now()<fantasmaHasta;
    if(poderAntes && !poderActivo) powerT=480;
    poderAntes = poderActivo;
    if(cazaT>0&&--cazaT===0){update();setMsg('Se cansó del modo caza, pero sigue a ' + distance + '%');}
    vy+=0.5;py=Math.min(0,py+vy);if(py===0)vy=0;
    if(abajo){agachado=2;if(py<0)vy+=1.8;}else if(agachado>0)agachado--;
    // Letra siguiente de la palabra, si se te pasa vuelve a salir
    if(!turbo&&banco.length<palabra().length&&!cosas.some(c=>c.t==='letra')&&--letraT<=0){
      letraT=55;
      cosas.push({t:'letra',ch:palabra()[banco.length],x:W+40,y:suelo-(Math.random()<0.5?26:96)});
    }
if(--spawn<=0){
      const hueco=340-era.vel*18+Math.random()*220;
      spawn=Math.max(48,hueco/(era.vel+(turbo?3:0)));
      cosasCount++;
      // Si traes poder o estás en los 8s de espera, el power-up se pospone
      if((cosasCount===1 || cosasCount%12===0) && (burbuja || Date.now()<fantasmaHasta || powerT>0)) cosasCount--;
      // 🪣 PRIMER power-up a huevo: bote, pa testear que Mordida se resbale
      // ⚡ Después, power-up garantizado cada 12 cosas
      if((cosasCount===1 || cosasCount%12===0) && !burbuja && Date.now()>=fantasmaHasta && powerT<=0){
        const powers=['burbuja','mancha','mancha','bomba','fantasma','pincel'];
        const e = cosasCount===1 ? 'mancha' : powers[Math.floor(Math.random()*powers.length)];
        cosas.push({t:'power',e:e,x:W+40,y:suelo-40});
      }
     // 🎲 DADO DEL CORAZÓN: menos vidas = más chance, nunca seguidos
      else if(lives<3 && corazonT<=0 && !cosas.some(c=>c.t==='corazon') && Math.random()*100 < [0,35,20][lives]){
        corazonT=480; // 8 segundos sin otro corazón
        cosas.push({t:'corazon',x:W+40,y:suelo-(Math.random()<0.5?40:105),e:'corazon'});
      }
    // 🫟 cada 8 cosas: +1 tinta al agarrarlo
      else if(cosasCount%8===0){
        cosas.push({t:'splat',x:W+40,y:suelo-(Math.random()<0.5?40:105),e:'splat'});
      }else{
        const tipo=Math.random();
        if(tipo<0.65)cosas.push({t:'obs',x:W+40,y:suelo-6,e:Math.random()<0.5?'caja':'llanta'});
        else{
          murcielagos++;
          const enMedio=(murcielagos%5===4||murcielagos%5===0);
          cosas.push({t:'alto',x:W+40,y:enMedio?suelo-58:suelo-98,e:'murcielago',enMedio:enMedio});
        }
      }
    }
ctx.clearRect(0,0,W,H);
    ctx.globalAlpha=1;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,suelo+18,W,4);
    for(let x=-(frame*(era.vel+(turbo?3:0))%36);x<W;x+=36)ctx.fillRect(x,suelo+22,20,5);
    ctx.fillStyle='#ffffff';
    dibujar(imgTren,W-340,suelo-190+Math.sin(frame/6)*2,330,200);
    if(typeof pyM==='undefined'){pyM=0;vyM=0;agachadoM=0;mxActual=70+distance*1.4;}
    // Mordida más a la derecha pa que se vea, y al resbalar nomás retrocede 80
    mxActual+=((70+distance*1.4-(resbalaT>0?80:0))-mxActual)*0.06;
    if(mxActual<10)mxActual=10;
    const mx=mxActual+44;
    cosas.forEach(c=>{
      if(c.pegoM||c.t==='letra'||c.t==='splat'||c.t==='corazon'||c.t==='power')return;
      const dist=c.x-mx;
      if(c.t==='obs'&&dist>65&&dist<120&&pyM===0){c.pegoM=true;vyM=-11;}
      if(c.t==='alto'&&dist>40&&dist<95){c.pegoM=true;agachadoM=38;}
    });
    vyM+=0.5;pyM=Math.min(0,pyM+vyM);if(pyM===0)vyM=0;
    if(agachadoM>0)agachadoM--;
    ctx.shadowColor='#ff2d55';ctx.shadowBlur=6;
    // Caída en 3 tiempos: se va de espaldas, cae, y se queda tirada un rato
    if(resbalaT>0) dibujar(imgResbala[resbalaT>120?0:resbalaT>70?1:2],mxActual-10,suelo-(resbalaT>70?130:82),170,resbalaT>70?160:82);
    else dibujar(frame%36<18?imgMordida:imgMordidaPush,mxActual,suelo+pyM-(agachadoM?62:108)+Math.abs(Math.sin(frame/6))*-3,88,agachadoM?70:115);
    if(turbo)turbo++;
    const px=275+(turbo?turbo*1.1:0),pyy=suelo+py;
    ctx.shadowColor='#ff8fab';ctx.shadowBlur=6;
    const fantasma=Date.now()<fantasmaHasta;
if(fantasma)ctx.globalAlpha=frame%20<10?0.35:0.8;
    dibujar(fantasma?imgFantasma:burbuja?imgBurbuja:frame%(turbo?16:36)<(turbo?8:18)?imgInkto:imgInktoPush,px-44,pyy-(agachado?62:108)+Math.abs(Math.sin(frame/6))*-3,88,agachado?70:115);
    ctx.globalAlpha=1;
    ctx.shadowBlur=0;
    if(turbo&&px>=W-215){turbo=0;alcanzarVagon();return;}
    cosas=cosas.filter(c=>c.x>-60);
    cosas.forEach(c=>{
      c.x-=era.vel+(turbo?3:0);
      ctx.globalAlpha=1;
      dibujarCosa(c);
      const cerca=Math.abs(c.x-px)<34;
      if(cerca&&c.t==='letra'&&Math.abs(c.y-(pyy-54+(agachado?19:0)))<34){
        c.x=-99;banco.push(c.ch);pintarBanco();playSpray();
        if(banco.length>=palabra().length){turbo=1;setMsg('¡BANCO COMPLETO! ¡TURBO al vagón!');}
      }
         if(cerca&&c.t==='splat'&&Math.abs(c.y-(pyy-54))<60){
        const doble=localStorage.getItem('inkto_vent_doble')===String(idx)?2:1;
        c.x=-99;ink+=doble;inkNivel+=doble;save();update();playSpray();setMsg('🫟 +'+doble+' tinta');
      }
      if(cerca&&c.t==='corazon'&&Math.abs(c.y-(pyy-54))<60){
        c.x=-99;lives=Math.min(3,lives+1);sincronizarDistancia();save();update();playSpray();
        setMsg('❤️ ¡+1 vida! Mordida se aleja, tienes ' + lives + ' ❤️');
      }
   if(cerca&&c.t==='power'&&Math.abs(c.y-(pyy-54))<60){
        c.x=-99;playSpray();
        localStorage.setItem('inkto_powers',(+localStorage.getItem('inkto_powers')||0)+1);
        if(c.e==='burbuja'){burbuja=true;setMsg('🫧 ¡Burbuja de tinta! Aguantas 1 golpe.');}
        if(c.e==='mancha'){resbalaT=150;setMsg('🪣 ¡MORDIDA se resbaló!');}
        if(c.e==='bomba'){cosas=cosas.filter(o=>o.t!=='obs'&&o.t!=='alto');new Audio('music/explosion.mp3').play().catch(()=>{});setMsg('💥 ¡Bomba de pintura! Pantalla limpia.');}
        if(c.e==='fantasma'){fantasmaHasta=Date.now()+8000;setMsg('👻 ¡Pintura fantasma! 8s invencible, atraviesas todo.');}
        if(c.e==='pincel'&&banco.length<palabra().length){
          banco.push(palabra()[banco.length]);pintarBanco();
          cosas=cosas.filter(o=>o.t!=='letra');
          letraT=55;
          setMsg('🖌️ ¡Pincel mágico! Letra gratis.');
          if(banco.length>=palabra().length){turbo=1;setMsg('¡BANCO COMPLETO! ¡TURBO al vagón!');}
        }
        update();
  }
      if(cerca&&c.t==='obs'&&py>-34&&!c.pego&&!fantasma){
        c.pego=true;
        if(burbuja){burbuja=false;setMsg('🫧 ¡La burbuja aguantó el golpe!');}
        else if(turbo){turbo=0;banco.pop();pintarBanco();setMsg('¡Perdiste el turbo y una letra!');}
        else{activarCaza();}
      }
      if(cerca&&c.t==='alto'&&!agachado&&(!c.enMedio||py>-34)&&!c.pego&&!fantasma){
        c.pego=true;
        if(burbuja){burbuja=false;setMsg('🫧 ¡La burbuja aguantó el golpe!');}
        else if(turbo){turbo=0;banco.pop();pintarBanco();setMsg('¡Perdiste el turbo y una letra!');}
        else{activarCaza();}
      }
    });
    if(corriendo)requestAnimationFrame(loopRunner);
  }
  
function renderShop(){
    let shop = $('inktoShop');
    if(!shop){
      shop = document.createElement('div');
      shop.id = 'inktoShop';
      shop.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
      $('shopMenu').appendChild(shop);
    }
    const titulo=t=>`<div style="flex-basis:100%;font-weight:900;color:white;margin-top:14px">${t}</div>`;
    const trackBtns = TRACKS.map((t,i)=>{
      if(i===0) return `<button onclick="setTrack(0)" style="flex:1 1 42%;padding:8px;border:none;border-radius:12px;font-weight:800;font-size:12px;cursor:pointer;background:#334155;color:white">▶️ ${t.name}</button>`;
      const unlocked = unlockedTracks.includes(i);
      return `<button onclick="buyTrack(${i})" style="flex:1 1 42%;padding:8px;border:none;border-radius:12px;font-weight:800;font-size:12px;cursor:pointer;background:${unlocked?'#22c55e':'#a855f7'};color:white">${unlocked?`🎵 ${t.name} ✓`:`🎵 ${t.name} · ${t.price} tinta`}</button>`;
    }).join('');
    const btnPersonaje=(p,tipo)=>{
      const comprado=personajesComprados.includes(p.id);
      const elegido=(tipo==='prota'?protaId:villanoId)===p.id;
      return `<button onclick="buyPersonaje('${tipo}','${p.id}')" style="flex:1 1 28%;padding:6px;border:none;border-radius:12px;font-weight:800;font-size:12px;cursor:pointer;background:${elegido?'#22c55e':comprado?'#334155':'#a855f7'};color:white"><img src="${p.img}" style="width:42px;height:42px;object-fit:contain;display:block;margin:auto">${p.nombre}<br>${elegido?'✓ En uso':comprado?'Usar':p.precio+' tinta'}</button>`;
    };
    const ventajaBtns=Object.entries(VENTAJAS).map(([tipo,v])=>{
      const guardada=localStorage.getItem('inkto_vent_'+tipo);
      return `<button onclick="buyVentaja('${tipo}')" style="flex:1 1 42%;padding:8px;border:none;border-radius:12px;font-weight:800;font-size:12px;cursor:pointer;background:${guardada?'#22c55e':'#0ea5e9'};color:white">${v.nombre}<br>${guardada?'✓ Guardado':v.precio+' tinta'}</button>`;
    }).join('');
    shop.innerHTML = `
      ${titulo('❤️ VIDA')}
      <button onclick="buyLife()" style="flex:1 1 42%;padding:8px;border:none;border-radius:12px;font-weight:800;font-size:12px;cursor:pointer;background:#ff2d55;color:white">❤️ Vida +1 · 15 tinta</button>
      ${titulo('🎵 TEMAS MUSICALES')}
      ${trackBtns}
      ${titulo('🫧 POWER-UPS DE UN SOLO USO')}
      ${ventajaBtns}
      ${titulo('🐙 PROTAGONISTAS')}
      ${PROTAGONISTAS.map(p=>btnPersonaje(p,'prota')).join('')}
      ${titulo('🦈 VILLANOS')}
      ${VILLANOS.map(p=>btnPersonaje(p,'villano')).join('')}
    `;
  }
  function toggleTienda(){
    mostrarVista('tiendaView');
    renderShop();
    window.scrollTo(0,0);
  }
  function hideTienda(){ mostrarVista('menuView'); update(); }
  function buyLife(){
    if(lives >= 5){ alert("❤️ Máximo 5 vidas pa empezar un ejercicio."); setMsg("❤️ Máximo 5 vidas pa empezar un ejercicio."); return; }
    if(ink < 15){ setMsg("❌ Te faltan tinta. Necesitas 15, tienes " + ink); return; }
    ink -= 15; lives = Math.min(5, lives + 1); sincronizarDistancia(); save(); update(); renderShop();
    setMsg("❤️ ¡+1 vida! Ahora tienes " + lives + " vidas, Mordida se aleja.");
  }
  // Ventajas de un solo uso: se guardan y se gastan en la corrida
  const VENTAJAS = {
    burbuja:{precio:20, nombre:'🫧 Empezar con burbuja'},
    pincel:{precio:25, nombre:'🖌️ Empezar con 1 letra'},
    doble:{precio:30, nombre:'🫟 Tinta doble x2 este nivel'},
    revivir:{precio:40, nombre:'❤️ Revivir sin reiniciar'}
  };
 function buyVentaja(tipo){
    const v = VENTAJAS[tipo]; if(!v) return;
    if(localStorage.getItem('inkto_vent_'+tipo)){ setMsg(v.nombre + " ya lo traes guardado, úsalo primero."); return; }
    if(ink < v.precio){ setMsg("❌ Te faltan tinta. Necesitas " + v.precio + ", tienes " + ink); return; }
    ink -= v.precio;
    localStorage.setItem('inkto_vent_'+tipo, tipo==='doble' ? String(idx) : '1');
    save(); update(); renderShop();
    setMsg(v.nombre + " guardado pa tu próxima corrida.");
  }
  function buyPersonaje(tipo,id){
    const p=(tipo==='prota'?PROTAGONISTAS:VILLANOS).find(x=>x.id===id); if(!p) return;
    if(!personajesComprados.includes(id)){
      if(ink<p.precio){ setMsg("❌ Te faltan tinta. Necesitas "+p.precio+", tienes "+ink); return; }
      ink-=p.precio; personajesComprados.push(id);
    }
    if(tipo==='prota'){ protaId=id; localStorage.setItem('inkto_prota',id); }
    else { villanoId=id; localStorage.setItem('inkto_villano',id); }
    localStorage.setItem('inkto_personajes',JSON.stringify(personajesComprados));
    aplicarPersonajes(); save(); update(); renderShop();
    setMsg("🎨 ¡Ahora juegas con "+p.nombre+"!");
  }
 function buyTrack(i){
    if(unlockedTracks.includes(i)){ setTrack(i); return; }
    if(ink < TRACKS[i].price){ setMsg("❌ Te faltan tinta para esa pista. Necesitas " + TRACKS[i].price + ", tienes " + ink); return; }
    ink -= TRACKS[i].price; unlockedTracks.push(i); save(); renderShop(); update();
    setMsg("🎵 ¡Pista desbloqueada! Dale ▶️ para escucharla.");
    setTrack(i);
  }
  function setTrack(i){
    if(!unlockedTracks.includes(i)){ setMsg("🔒 Esa pista está bloqueada. Cómprala con " + TRACKS[i].price + " tinta."); return; }
    currentTrack = i; noteIdx = 0; musicOn = true; pintarMusic();
    setMsg("🎵 Pista: " + TRACKS[i].name);
    playTrack();
  }
function onType(){
    if(!current || isGameOver) return;
    const normalizar=s=>s.toLowerCase().replace(/\s+/g,'');
    const val = normalizar(el.input.value);
    const codigo = normalizar(current.code);
    let good = 0;
    while(good < val.length && val[good] === codigo[good]) good++;
    const pct = Math.min(100, (good / codigo.length)*100);
    paintGraffitiByLevel(pct, good);
    pintarPrevia(pct);
    el.input.classList.toggle('error', val.length>0 && !codigo.startsWith(val));
    if(val.length>0){
      if(val.length > lastThrowLen && good === val.length) throwSplat();
      lastThrowLen = val.length;
      if(isLetterLevel()){
        el.manchas.forEach(m=>{ m.style.opacity="0"; m.style.transform="scale(.2)"; });
      } else {
        el.manchas.forEach((m,i)=>{ const u=[10,35,60][i]; if(pct>=u){ m.style.opacity="0.95"; m.style.transform=`scale(${0.6 + (pct/100)*0.9})`; } else { m.style.opacity="0"; m.style.transform="scale(.2)"; } });
      }
      el.inkto.classList.add('pintando');
    } else { lastThrowLen=0; el.manchas.forEach(m=>{ m.style.opacity="0"; m.style.transform="scale(.2)"; }); el.inkto.classList.remove('pintando'); if(LEVELS[idx].id===1) paintGraffitiByLevel(0,0); if(LEVELS[idx].id===3) el.graffiti.style.fontSize="14px"; }
  }

function update(){
    el.mordidaBar.style.width = distance + "%";
    if(el.shark) el.shark.style.left = (2 + distance * 0.20) + "%";
    const danger = distance >= 70 && !shieldActive();
    if(Date.now()<fantasmaHasta) el.dist.textContent = "DISTANCIA: 👻 FANTASMA";
    else if(burbuja) el.dist.textContent = "DISTANCIA: 🫧 BURBUJA ACTIVA";
    else el.dist.textContent = danger ? "DISTANCIA: ¡PELIGRO!" : "DISTANCIA: SEGURA";
    el.lives.textContent = "🐙".repeat(Math.max(0,lives)) + "💀".repeat(Math.max(0,3-lives));
    const lt=$('livesTop'); if(lt) lt.textContent = "❤️".repeat(Math.max(0,lives)) + "🖤".repeat(Math.max(0,3-lives));
    const il=$('inkLabel'); if(il) il.textContent = '🫟 +' + inkNivel;
    el.inkCount.textContent = ink; el.vagones.textContent = done.length + " / 12";
    el.rank.textContent = done.length>=12 ? "LEYENDA" : done.length>=8 ? "WRITER" : done.length>=4 ? "TAGGER" : "PULPITO";
  }
  
// Mordida te atrapa, reinicia vidas pero NO el ejercicio
  function gameOverByMordida(){
    if(isGameOver) return; isGameOver = true;
    corriendo=false; btnPausa.style.display='none'; cerrarPopup();
    el.input.disabled = true;
    el.paint.style.display = "block";
    el.paint.style.background = "#ff2d55";
    el.paint.style.height = "100%";
    el.graffiti.textContent = "¡MORDIDA TE PINTÓ!";
    el.graffiti.style.opacity = "1"; el.graffiti.style.color = "#ff2d55";
    if(el.shark) el.shark.classList.add('Jump');
    setMsg("💀 ¡MORDIDA TE ATRAPÓ! Te pintó el tren de rojo.");
    setTimeout(()=>{
      if(el.shark) el.shark.classList.remove('Jump');
      lives = 3; sincronizarDistancia(); corriendo=false; isGameOver=false;
      save(); render();
      setMsg("🔄 MORDIDA te pintó. Sigues en el ejercicio " + (exIdx+1) + "/25");
    }, 1800);
  }
// Revisa respuesta, premia o castiga
  function check(){
    setMsg('check: input=' + el.input.value + ' disabled=' + el.input.disabled + ' gameOver=' + isGameOver + ' current=' + (current && current.code));
    if(!current || el.input.disabled || isGameOver) return;
    const normalizar=s=>s.toLowerCase().replace(/\s+/g,'');
    if(normalizar(el.input.value) === normalizar(current.code)){
      const gain = distance <= 20 ? 2 : 1; ink += gain; inkNivel += gain;
      if(LEVELS[idx].id === 1){
        el.graffiti.innerHTML = `<span style="color:${current.paint}">${current.graffiti}</span>`;
        el.graffiti.style.opacity="1"; el.graffiti.style.fontSize="30px";
        el.paint.style.display="none"; el.paint.style.height="0%";
      } else if(LEVELS[idx].id === 3){
        const targetSize = parseInt(current.code.match(/(\d+)px/)?.[1] || "40");
        el.graffiti.textContent = current.graffiti; el.graffiti.style.opacity="1"; el.graffiti.style.fontSize=targetSize+"px"; el.graffiti.style.color="white";
        el.paint.style.display="none"; el.paint.style.height="0%";
      } else {
        el.graffiti.textContent = current.graffiti; el.graffiti.style.opacity="1"; el.graffiti.style.color="white";
        el.paint.style.display="block"; el.paint.style.height="100%";
      }
      if(!isLetterLevel()){
        el.manchas.forEach(m=>{ m.style.opacity="1"; m.style.transform="scale(1.3)"; });
      }
      pintarPrevia(100);
      throwSplat(); setTimeout(throwSplat,100); setTimeout(throwSplat,200);
      playSpray();
      setMsg(`✅ ¡PUM! ${exIdx+1}/25. +${gain} tinta.`);
      el.inkto.classList.add('Jump'); setTimeout(()=>el.inkto.classList.remove('Jump'),250);
      exIdx++; save(); update(); renderShop();
      setTimeout(()=>{
        cerrarPopup();
        if(exIdx >= 25){
          if(!done.includes(LEVELS[idx].id)) done.push(LEVELS[idx].id);
          setMsg(`🏆 ¡NIVEL ${idx+1} COMPLETADO! 25/25.`); save(); update();
          setTimeout(()=>{
            if(idx >= LEVELS.length-1){ setMsg("🏆 ¡ERES LEYENDA! 12 niveles x 25 = 300 ejercicios."); el.input.disabled=true; }
            else {
              let prog={}; try{ prog=JSON.parse(localStorage.getItem('inkto_prog')||"{}"); }catch{ prog={}; }
              prog[idx]=0;
              idx++; exIdx=0; lives=3; inkNivel=0; sincronizarDistancia();
              prog[idx]=0;
              localStorage.setItem('inkto_prog',JSON.stringify(prog));
              save(); aplicarEra(); render();
            }
          },1200);
        } else render();
      },700);
    } else {
      if(Date.now()<fantasmaHasta){
        setMsg("👻 ¡Fantasma! Mordida no te ve, no pierdes vida.");
        update();
        return;
      }
      const salvado=consumirBurbuja();
      if(salvado){
        setMsg(salvado + " MORDIDA no se acerca.");
        update();
        return;
      }
      lives--; sincronizarDistancia();
      update();
      if(lives <= 0) gameOverByMordida();
      else setMsg(`❌ ¡MORDIDA se acerca! Te quedan ${lives} vidas. Distancia: ${distance}%`);
    }
  }
function aplicarEra(){
  const eraId = ['vapor','vapor','vapor','tranvia','tranvia','metro','metro','metro','neon','neon','bala','bala'][idx] || 'vapor';
  const sc = $('scene'); if(sc) sc.dataset.era = eraId;
  const mv = $('menuView'); if(mv) mv.dataset.era = eraId;
}
// Niveles: abre y cierra
  function showMap(){
    if($('mapView').style.display==='block'){ hideMap(); return; }
    mostrarVista('mapView');
    const g = $('mapGrid'); g.innerHTML="";
    LEVELS.forEach((l,i)=>{
      const d = document.createElement('div'); d.className="map-btn"+(done.includes(l.id)?" done":"");
      d.innerHTML=`<b>${l.id}</b>${l.world}<br>${l.title.split(':')[1]}<br><small>25 ejercicios</small>`;
      d.onclick=()=>{
        // Guarda dónde ibas en este nivel antes de cambiar
        let prog={}; try{ prog=JSON.parse(localStorage.getItem('inkto_prog')||"{}"); }catch{ prog={}; }
        prog[idx]=exIdx>=25?0:exIdx;
        idx=i;
        aplicarEra();
        // Regresa al ejercicio donde dejaste ese nivel, no al 1
        exIdx = Number.isFinite(prog[idx]) ? Math.min(Math.max(prog[idx],0),24) : 0;
        localStorage.setItem('inkto_prog',JSON.stringify(prog));
        lives=3; inkNivel=0; sincronizarDistancia(); save(); aplicarEra(); volverAlMenu();
      };
      g.appendChild(d);
    });
  }
  function hideMap(){ volverAlMenu(); }
  // ---------- MÚSICA MP3 - 5 PISTAS, SHUFFLE SIN REPETIR ----------
  const TRACKS = [
    { name:"Base Theme", src:"music/base-theme.mp3", price:0 },
    { name:"8-Bit Theme", src:"music/8-bit-theme.mp3", price:15 },
    { name:"Night Theme", src:"music/night-theme.mp3", price:30 },
    { name:"Graffiti Theme", src:"music/graffiti-theme.mp3", price:45 },
    { name:"Pursuit", src:"music/pursuit.mp3", price:60 },
  ];
  let musicOn=true, sfxOn=true, noteIdx=0, lastSpray=0, sprayT=0;
  const musicAudio = new Audio();
  musicAudio.loop = false;
  musicAudio.preload = 'auto';
  musicAudio.volume = 0.55;
  musicAudio.addEventListener('ended',()=>{
    if(!musicOn) return;
    const opciones=unlockedTracks.filter(i=>i!==currentTrack);
    if(opciones.length) currentTrack=opciones[Math.floor(Math.random()*opciones.length)];
    setMsg("🎵 Pista: " + TRACKS[currentTrack].name);
    playTrack();
  });
  const sprayAudio = new Audio('music/spray.mp3');
  sprayAudio.preload = 'auto';
  sprayAudio.volume = 0.8;
  function ensureAudio(){
    if(musicOn && musicAudio.paused && !pausado){
      if(musicAudio.src && musicAudio.src.includes(TRACKS[currentTrack].src)) musicAudio.play().catch(()=>{});
      else playTrack();
    }
    return true;
  }
  function playSpray(){
    try{
      if(!sfxOn) return;
      const now = Date.now();
      if(now - lastSpray < 140) return;
      lastSpray = now;
      sprayAudio.currentTime = 0;
      sprayAudio.play().catch(()=>{});
      clearTimeout(sprayT);
      sprayT=setTimeout(()=>{ sprayAudio.pause(); },350);
    }catch(e){}
  }
  function playTrack(){
    musicAudio.src = TRACKS[currentTrack].src;
    musicAudio.currentTime = 0;
    musicAudio.volume = 0.55;
    musicAudio.play().catch(()=>{});
  }
  function pintarMusic(){
    if(el.btnMusic){ el.btnMusic.textContent = musicOn ? "🔊 MÚSICA: ON" : "🔇 MÚSICA: OFF"; el.btnMusic.classList.toggle('off', !musicOn); }
  }
   function toggleMusic(){
    musicOn=!musicOn;
    pintarMusic();
    if(musicOn){
      musicAudio.onerror=()=>setMsg('🔇 No cargó el archivo: '+TRACKS[currentTrack].src);
      if(!musicAudio.src || !musicAudio.src.includes(TRACKS[currentTrack].src)){
        musicAudio.src=TRACKS[currentTrack].src;
        musicAudio.load();
      }
      musicAudio.volume=0.55;
      const p=musicAudio.play();
      if(p)p.catch(err=>setMsg('🔇 No sonó ('+err.name+'): '+TRACKS[currentTrack].src));
    } else { musicAudio.pause(); }
  }
  pintarMusic();

  el.input.addEventListener('input', onType);
  el.input.addEventListener('keydown', (e)=>{
    if(e.key==='Enter'){ check(); return; }
    if((e.ctrlKey||e.metaKey) && ['v','c','x'].includes(e.key.toLowerCase())){ e.preventDefault(); setMsg("🚫 ¡Anticheat! Tipea, no pegues."); }
  });
  const block=(e)=>{ e.preventDefault(); setMsg("🚫 ¡No se puede pegar! Tienes que tipearlo."); };
  el.input.addEventListener('paste',block); el.input.addEventListener('copy',block);
  el.input.addEventListener('cut',(e)=>e.preventDefault()); el.input.addEventListener('drop',(e)=>e.preventDefault());
  el.input.addEventListener('contextmenu',(e)=>e.preventDefault());
  el.btnHint.addEventListener('click',(e)=>{ e.preventDefault(); hint(); });
  el.btnMusic.addEventListener('click',toggleMusic);
  $('btnTienda').addEventListener('click',toggleTienda);
  document.addEventListener('pointerdown', e=>{ if(e.target!==el.btnMusic) ensureAudio(); });
  document.addEventListener('touchstart', e=>{ if(e.target!==el.btnMusic) ensureAudio(); }, { passive:true });
  document.addEventListener('keydown', e=>{ if(e.target!==el.btnMusic) ensureAudio(); });
  window.check=check; window.showMap=showMap; window.hideMap=hideMap;
  window.buyLife=buyLife; window.buyTrack=buyTrack; window.setTrack=setTrack;
  window.buyVentaja=buyVentaja; window.buyPersonaje=buyPersonaje;
  window.testSpray=playSpray;

// ---------- VISTAS ----------
  // Todas las pantallas del juego: solo se ve una a la vez
  const VISTAS=['menuView','gameView','mapView','logrosView','lienzoView','escuelaView','tiendaView'];

  // Muestra la pantalla que le pidas y esconde todas las demás
  // Si sales de la corrida, la persecución se detiene
  function mostrarVista(id){
    VISTAS.forEach(v=>{ const e=$(v); if(e)e.style.display=v===id?'block':'none'; });
    if(id!=='gameView') corriendo=false;
  }

  // Botón ▶️ del menú: entra a la corrida y arranca el ejercicio
  function jugar(){ enMenu=false; mostrarVista('gameView'); render(); }

  // Regresa al menú principal y apaga la corrida
  function volverAlMenu(){ enMenu=true; corriendo=false; cerrarPopup(); mostrarVista('menuView'); update(); renderShop(); }

  // Los botones VOLVER de niveles/logros/lienzo/escuela/tienda caen aquí:
  function volverAlJuego(){ volverAlMenu(); }

  // Pa que los onclick del HTML las puedan llamar
  window.jugar=jugar; window.volverAlMenu=volverAlMenu; window.hideTienda=hideTienda;

// ---------- 🏆 LOGROS DE PROGRESO ----------
  let logrosCobrados=[];
  try{ logrosCobrados=JSON.parse(localStorage.getItem('inkto_logros')||"[]"); }catch{ logrosCobrados=[]; }
  const LOGROS=[
    {id:'primer-trazo',icono:'🐙',nombre:'Primer trazo',desc:'Completa tu primer ejercicio',tinta:5,ok:()=>done.length*25+exIdx>=1},
    {id:'primer-power',icono:'🪣',nombre:'¡A volar, Mordida!',desc:'Activa tu primer power up',tinta:10,ok:()=>(+localStorage.getItem('inkto_powers')||0)>=1},
    {id:'primer-nivel',icono:'🚂',nombre:'Primer vagón',desc:'Completa tu primer nivel',tinta:20,ok:()=>done.length>=1},
    {id:'tres-niveles',icono:'🎨',nombre:'Tagger',desc:'Completa 3 niveles',tinta:30,ok:()=>done.length>=3},
    {id:'seis-niveles',icono:'🖌️',nombre:'Writer',desc:'Completa 6 niveles',tinta:50,ok:()=>done.length>=6},
    {id:'doce-niveles',icono:'👑',nombre:'Leyenda',desc:'Completa los 12 niveles',tinta:100,ok:()=>done.length>=12},
    {id:'cien-ejercicios',icono:'💯',nombre:'100 ejercicios',desc:'Pasa 100 ejercicios en total',tinta:40,ok:()=>done.length*25+exIdx>=100},
    {id:'primer-tema',icono:'🎵',nombre:'Con música',desc:'Desbloquea tu primer tema',tinta:15,ok:()=>unlockedTracks.length>=2},
    {id:'todos-temas',icono:'🔥',nombre:'DJ de la calle',desc:'Desbloquea todos los temas, incluido Pursuit',tinta:60,ok:()=>unlockedTracks.length>=5},
    {id:'cincuenta-tinta',icono:'🫟',nombre:'Tanque lleno',desc:'Junta 50 de tinta',tinta:25,ok:()=>ink>=50},
  ];
   // Logros: abre y cierra
  function showLogros(forzar){
    if(!forzar && $('logrosView').style.display==='block'){ hideLogros(); return; }
    mostrarVista('logrosView');
    $('logrosGrid').innerHTML=LOGROS.map(l=>{
      const cobrado=logrosCobrados.includes(l.id), listo=!cobrado&&l.ok();
      return `<div class="logro ${cobrado?'cobrado':listo?'listo':''}">
        <div class="icono">${l.icono}</div>
        <div class="info"><b>${l.nombre}</b><span>${l.desc} · +${l.tinta} tinta</span></div>
        <button onclick="claimLogro('${l.id}')" ${listo?'':'disabled'}>${cobrado?'✅ COBRADO':listo?'🎁 RECLAMAR':'🔒'}</button>
      </div>`;
    }).join('');
  }
  function claimLogro(id){
    const l=LOGROS.find(x=>x.id===id);
    if(!l||logrosCobrados.includes(id)||!l.ok())return;
    logrosCobrados.push(id); ink+=l.tinta;
    localStorage.setItem('inkto_logros',JSON.stringify(logrosCobrados));
    save(); update(); renderShop(); showLogros(true);
    setMsg(`🏆 ¡Logro "${l.nombre}"! +${l.tinta} tinta.`);
  }
  function hideLogros(){ volverAlJuego(); }

  // ---------- 🎨 LIENZO LIBRE ----------
  const PLANTILLAS={
    vagon:{html:`<div class="pared"><h1 class="titulo">INKTO</h1><p class="texto">Grafiti morado en el vagón</p><button class="boton">PINTAR</button></div>`,
      css:`.pared { background: #111; padding: 30px; text-align: center; }\n.titulo { color: purple; font-size: 60px; }\n.texto { color: white; }\n.boton { background: purple; color: white; border-radius: 20px; padding: 10px 20px; }`},
    cartel:{html:`<div class="pared"><h1 class="titulo">FIESTA</h1><p class="texto">Sábado en la calle</p><div class="caja">ENTRADA LIBRE</div></div>`,
      css:`.pared { background: yellow; padding: 30px; text-align: center; }\n.titulo { color: red; font-size: 70px; }\n.texto { color: black; font-size: 20px; }\n.caja { background: black; color: yellow; padding: 12px; }`},
    tarjeta:{html:`<div class="pared"><div class="foto">🐙</div><h1 class="titulo">Inkto</h1><p class="texto">Grafitero profesional</p><button class="boton">SEGUIR</button></div>`,
      css:`.pared { background: white; padding: 24px; text-align: center; }\n.foto { font-size: 70px; }\n.titulo { color: purple; font-size: 36px; }\n.texto { color: gray; }\n.boton { background: purple; color: white; border-radius: 999px; padding: 10px 24px; }`},
  };
  let plantillaActual='vagon';
  function pintarLienzo(){
    const p=PLANTILLAS[plantillaActual];
    $('lienzoPreview').srcdoc=`<style>body{font-family:sans-serif;margin:0}${$('lienzoCss').value}</style>${p.html}`;
    $('lienzoHtml').textContent=p.html;
  }
    // Lienzo: abre y cierra
  function showLienzo(){
    if($('lienzoView').style.display==='block'){ hideLienzo(); return; }
    mostrarVista('lienzoView');
    if(!$('lienzoCss').value) $('lienzoCss').value=PLANTILLAS[plantillaActual].css;
    const atajos=['color: ','background: ','font-size: ','text-align: center;','border-radius: ','padding: ','margin: ','display: flex;'];
    $('lienzoAtajos').innerHTML=atajos.map(a=>`<button type="button" onclick="atajoLienzo('${a}')">${a.trim()}</button>`).join('');
    pintarLienzo();
  }
  function atajoLienzo(txt){
    const ta=$('lienzoCss');
    ta.value+=`\n${txt}`; ta.focus(); pintarLienzo();
  }
  function hideLienzo(){ volverAlJuego(); }
  document.querySelectorAll('[data-plantilla]').forEach(b=>{
    b.onclick=()=>{ plantillaActual=b.dataset.plantilla; $('lienzoCss').value=PLANTILLAS[plantillaActual].css; pintarLienzo(); };
  });
  $('lienzoCss').addEventListener('input',pintarLienzo);
  // ---------- 🏫 ESCUELA DE LA CALLE ----------
  const ENTREVISTAS={
    clasica:[
      {q:'¿Qué propiedad pinta el color de las letras?',op:['color','background','font-size'],ok:0},
      {q:'El cliente te manda esto roto: color: morado; ¿Cómo va?',op:['color: purple;','color: morado;','color = purple;'],ok:0},
      {q:'¿Qué propiedad pone el fondo del vagón?',op:['border','background','margin'],ok:1},
      {q:'Completa: display: ___ pa poner cosas en fila',op:['block','flex','none'],ok:1},
      {q:'¿Cuál es la diferencia entre margin y padding?',op:['Margin es afuera, padding adentro','Son lo mismo','Padding es afuera'],ok:0},
    ],
    ia:[
      {q:'La IA te dio: .titulo { colour: purple; } ¿Está bien?',op:['Sí, perfecto','No, es color sin u','No, falta punto y coma'],ok:1},
      {q:'Cliente pidió título centrado. La IA puso text-align: left; ¿Lo aceptas?',op:['Sí','No, lo rechazo','Da igual'],ok:1},
      {q:'¿Cuál prompt pide mejor el encargo?',op:['hazme algo bonito','Pon el título morado, grande y centrado con CSS','css porfa'],ok:1},
      {q:'La IA dice: "margin es el espacio de adentro". ¿Verdadero?',op:['Verdadero','Falso, eso es padding'],ok:1},
      {q:'La IA te dio: font-size: 60; ¿Qué le falta?',op:['Nada','El px: 60px','Un color'],ok:1},
    ],
  };
  let entrevista={modo:'clasica',i:0,aciertos:0};
  // Escuela: abre y cierra
  function showEscuela(){
    if($('escuelaView').style.display==='block'){ hideEscuela(); return; }
    mostrarVista('escuelaView');
    $('escuelaZona').innerHTML='<div class="card">Elige arriba: <b>CLÁSICA</b> o <b>CON IA</b>. Son 5 retos, pasa 4 y te gradúas. 🎓</div>';
  }
  function hideEscuela(){ volverAlJuego(); }
  function empezarEntrevista(modo){ entrevista={modo:modo,i:0,aciertos:0}; pintarEntrevista(); }
  function pintarEntrevista(){
    const lista=ENTREVISTAS[entrevista.modo];
    if(entrevista.i>=lista.length){
      const paso=entrevista.aciertos>=4;
      const clave='inkto_diploma_'+entrevista.modo;
      let premio='';
      if(paso&&!localStorage.getItem(clave)){ localStorage.setItem(clave,'1'); ink+=40; save(); update(); premio='<p>🎁 +40 tinta</p>'; }
      $('escuelaZona').innerHTML=paso
        ? `<div class="diploma"><b>🎓 ¡GRADUADO ${entrevista.modo==='ia'?'CON IA':'CLÁSICO'}!</b><p>${entrevista.aciertos}/5 aciertos. Mordida te respeta.</p>${premio}</div>`
        : `<div class="card"><b>💀 Mordida te reprobó</b><p>${entrevista.aciertos}/5. Necesitas 4. Inténtalo otra vez.</p><button class="btn-paint" onclick="empezarEntrevista('${entrevista.modo}')">🔄 REINTENTAR</button></div>`;
      return;
    }
    const r=lista[entrevista.i];
    $('escuelaZona').innerHTML=`<div class="card">
      <p style="opacity:.8;font-size:12px">Reto ${entrevista.i+1}/5 · ✅ ${entrevista.aciertos}</p>
      <p style="font-size:17px;font-weight:800;margin:10px 0">🦈 ${r.q}</p>
      ${r.op.map((o,i)=>`<button class="btn-paint" style="margin-top:8px" onclick="responderEntrevista(${i})">${o}</button>`).join('')}
    </div>`;
  }
  function responderEntrevista(i){
    const r=ENTREVISTAS[entrevista.modo][entrevista.i];
    if(i===r.ok){ entrevista.aciertos++; setMsg('✅ ¡Bien! Mordida se aleja.'); }
    else setMsg('❌ ¡Mal! Mordida se acerca.');
    entrevista.i++; pintarEntrevista();
  }
  document.querySelectorAll('[data-entrevista]').forEach(b=>{
    b.onclick=()=>empezarEntrevista(b.dataset.entrevista);
  });

  window.showLogros=showLogros; window.hideLogros=hideLogros; window.claimLogro=claimLogro;
  window.showLienzo=showLienzo; window.hideLienzo=hideLienzo; window.atajoLienzo=atajoLienzo;
  window.showEscuela=showEscuela; window.hideEscuela=hideEscuela;
  window.empezarEntrevista=empezarEntrevista; window.responderEntrevista=responderEntrevista;

  [...PROTAGONISTAS,...VILLANOS].forEach(p=>{
    [p.img,p.push].forEach(src=>{ const im=new Image(); im.src=src; });
  });
  ['imagenes/protagonista/inkto-burbuja.png','imagenes/protagonista/inkto-fantasma.png',
   'imagenes/villanos/mordida-resbala-1.png','imagenes/villanos/mordida-resbala-2.png','imagenes/villanos/mordida-resbala-3.png'
  ].forEach(src=>{ const im=new Image(); im.src=src; });
  setInterval(()=>{
    if(corriendo) return;
    const t = Date.now() % 800 < 400;
    if(el.inkto) el.inkto.src = t ? protaActual().img : protaActual().push;
    if(el.shark) el.shark.src = t ? villanoActual().img : villanoActual().push;
  },400);
  render();
});

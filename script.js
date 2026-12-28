// INKTO - script.js v7.4 - Spray FUERTE sin bote + 3 dinamicas + 8 Pistas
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
  let done = [];
  try{ done = JSON.parse(localStorage.getItem('inkto_done') || "[]"); }catch{ done = []; }
  let lives = 3, distance = 30, current = null, lastThrowLen = 0, hintTimer = null, isGameOver = false;
  let shieldUntil = 0, unlockedTracks = [0];
  try{ unlockedTracks = JSON.parse(localStorage.getItem('inkto_tracks') || "[0]"); }catch{ unlockedTracks = [0]; }
  let currentTrack = 0;

  const el = {
    input:$('input'), paint:$('paintLayer'), title:$('title'), mission:$('mission'),
    target:$('targetCode'), graffiti:$('graffitiText'), bar25:$('bar25'), prog:$('progLabel'),
    ej:$('ejercicios'), msg:$('msg'), inkCount:$('inkCount'), vagones:$('vagones'), rank:$('levelName'),
    lives:$('lives'), mordidaBar:$('mordidaBar'), shark:$('sharkChar'), inkto:$('inktoChar'),
    caza:$('caza'), fren:$('frenesi'), scene:$('scene'), dist:$('distLabel'), btnHint:$('btnHint'),
    btnMusic:$('btnMusic'), btnSfx:$('btnSfx'), btnReset:$('btnReset'),
    manchas:[...document.querySelectorAll('.mancha')], overlay:document.querySelector('.graffitiOverlay'),
  };

  const save = () => {
    localStorage.setItem('inkto_idx',idx); localStorage.setItem('inkto_ex',exIdx);
    localStorage.setItem('inkto_ink',ink); localStorage.setItem('inkto_done',JSON.stringify(done));
    localStorage.setItem('inkto_tracks',JSON.stringify(unlockedTracks));
  };
  const setMsg = (t) => el.msg.textContent = t;
  const shieldActive = () => Date.now() < shieldUntil;
  const isLetterLevel = () => LEVELS[idx].id === 1 || LEVELS[idx].id === 3;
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
    } else if(L.id === 2){
      el.paint.style.display = "block";
      el.graffiti.style.opacity = "0";
      el.graffiti.textContent = "";
      el.paint.style.height = pct + "%";
    } else {
      el.paint.style.display = "block";
      el.graffiti.style.opacity = "0";
      el.graffiti.textContent = "";
      el.paint.style.height = pct + "%";
    }
  }

  function render(){
    const L = LEVELS[idx]; current = L.make(exIdx); isGameOver = false;
    el.title.textContent = "Nivel " + L.title;
    el.mission.innerHTML = L.mission + " Si fallas, MORDIDA MARTILLO se acerca.";
    el.target.textContent = "OBJETIVO: " + current.graffiti;
    el.paint.style.background = current.paint;
    if(L.id === 1 || L.id === 3){ el.paint.style.display = "none"; el.paint.style.height = "0%"; }
    else { el.paint.style.display = "block"; el.paint.style.height = "0%"; }
    el.bar25.style.width = (exIdx / 25 * 100) + "%";
    el.prog.textContent = `Ejercicio ${exIdx + 1} / 25 • Nivel ${idx + 1} / 12 • ${L.world}`;
    el.ej.textContent = `${exIdx} / 25`;
    el.input.value = ""; el.input.disabled = false; lastThrowLen = 0;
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
    if(exIdx===0) iniciarRunner(); else el.input.disabled=false;
  }
/* ===== Runner: persecución por épocas ===== */
  const ERAS=[
    {id:'vapor',nombre:'🚂 Era Vapor',tren:'🚂',img:'imagenes/tren-vapor.png',vel:3,obs:['🪨','🪵','🛢️']},
    {id:'tranvia',nombre:'🚋 Era Tranvía',tren:'🚋',img:'imagenes/tren-tranvia.png',vel:4,obs:['🪨','🚧','💡']},
    {id:'metro',nombre:'🚇 Era Metro',tren:'🚇',img:'imagenes/tren-metro.png',vel:5,obs:['🚧','🧳','🪨']},
    {id:'neon',nombre:'🌃 Era Neón',tren:'🚈',img:'imagenes/tren-neon.png',vel:6,obs:['🚧','📦','🛢️']},
    {id:'bala',nombre:'🚄 Era Bala',tren:'🚄',img:'imagenes/tren-bala.png',vel:7.5,obs:['📦','🚧','🪨']}
  ];
const eraDe=()=>ERAS[Math.min(4,Math.floor(idx/3))];
  const cv=$('runner'),ctx=cv.getContext('2d');
  const imgInkto=new Image(); imgInkto.src='imagenes/inkto.png';
  const imgInktoPush=new Image(); imgInktoPush.src='imagenes/inkto-push.png';
  const imgMordida=new Image(); imgMordida.src='imagenes/mordida.png';
  const imgMordidaPush=new Image(); imgMordidaPush.src='imagenes/mordida-push.png';
  let corriendo=false,bote=0,py=0,vy=0,agachado=0,cosas=[],spawn=0,frame=0;
  // Arranca la persecución
  function iniciarRunner(){
    const era=eraDe();
    el.scene.dataset.era=era.id;
    $('trainImg').src=era.img;
    if(el.inkto) el.inkto.src='imagenes/inkto.png';
    if(el.shark) el.shark.src='imagenes/mordida.png';
    el.scene.classList.add('corriendo');
    cv.width=el.scene.clientWidth;cv.height=320;
    corriendo=true;bote=0;py=0;vy=0;cosas=[];spawn=0;
    el.input.disabled=true;
    pintarBote();
    setMsg(era.nombre+': junta 3 latas pa alcanzar el vagón');
    requestAnimationFrame(loopRunner);
  }

  // Controles tipo Dino: mantener abajo = agachado siempre, abajo en el aire = cae rápido
  let abajo=false;
  function brincar(){ if(corriendo && py===0 && !abajo) vy=-13; }
  function agachar(){ if(corriendo) abajo=true; }
  function soltarAbajo(){ abajo=false; agachado=0; }

  document.addEventListener('keydown',e=>{
    if(!corriendo) return;
    if(e.code==='Space'||e.key==='ArrowUp'||e.key==='w'){ e.preventDefault(); if(!e.repeat)brincar(); }
    if(e.key==='ArrowDown'||e.key==='s'){ e.preventDefault(); agachar(); }
  });
  document.addEventListener('keyup',e=>{
    if(e.key==='ArrowDown'||e.key==='s') soltarAbajo();
  });
  let toqueY=null;
  cv.addEventListener('pointerdown',e=>{ toqueY=e.clientY; });
  cv.addEventListener('pointermove',e=>{
    if(toqueY!==null && e.clientY-toqueY>30) agachar();
  });
  cv.addEventListener('pointerup',e=>{
    if(toqueY===null) return;
    if(!abajo && Math.abs(e.clientY-toqueY)<=30) brincar();
    soltarAbajo();
    toqueY=null;
  });
  cv.addEventListener('pointercancel',()=>{ soltarAbajo(); toqueY=null; });
  // Pinta bote en HUD
  function pintarBote(){
    $('bote').textContent='🫙 bote: '+'●'.repeat(bote)+'○'.repeat(3-bote);
  }
  // Llegaste al vagón
  function alcanzarVagon(){
    corriendo=false;
    el.scene.classList.remove('corriendo');
    el.input.disabled=false;el.input.focus();
    setMsg('🎨 ¡Lo alcanzaste! Pinta el vagón');
  }
  // Dibuja solo si la imagen sí cargó, pa que no truene el loop
  const dibujar=(img,x,y,w,h)=>{ if(img && img.complete && img.naturalWidth) ctx.drawImage(img,x,y,w,h); };

function dibujarCosa(c){
    ctx.save();ctx.translate(c.x,c.y);
    ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.45)';
    if(c.t==='lata'){
      ctx.shadowColor='#22d3ee';ctx.shadowBlur=12;
      ctx.fillStyle='#e2e8f0';ctx.beginPath();ctx.roundRect(-11,-26,22,34,5);ctx.fill();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='#ff2d55';ctx.fillRect(-11,-12,22,12);
      ctx.fillStyle='#334155';ctx.fillRect(-7,-34,14,8);
      ctx.fillStyle='#94a3b8';ctx.fillRect(3,-38,8,5);
    }else if(c.e==='piedra'){
      ctx.fillStyle='#64748b';ctx.beginPath();
      ctx.moveTo(-20,8);ctx.lineTo(-12,-14);ctx.lineTo(4,-22);ctx.lineTo(20,-6);ctx.lineTo(16,8);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();
      ctx.moveTo(-12,-14);ctx.lineTo(4,-22);ctx.lineTo(8,-8);ctx.lineTo(-4,-4);ctx.closePath();ctx.fill();
    }else if(c.e==='caja'){
      ctx.fillStyle='#b45309';ctx.fillRect(-18,-24,36,32);ctx.strokeRect(-18,-24,36,32);
      ctx.strokeStyle='rgba(0,0,0,.35)';
      ctx.beginPath();ctx.moveTo(-18,-24);ctx.lineTo(18,8);ctx.moveTo(18,-24);ctx.lineTo(-18,8);ctx.stroke();
    }else if(c.e==='cono'){
      ctx.fillStyle='#f97316';ctx.beginPath();
      ctx.moveTo(0,-30);ctx.lineTo(16,8);ctx.lineTo(-16,8);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';ctx.fillRect(-9,-12,18,7);
      ctx.fillStyle='#c2410c';ctx.fillRect(-20,8,40,6);
    }else{ // ave, pa agacharse
      const ala=Math.sin(frame/4)*10;
      ctx.fillStyle='#38bdf8';
      ctx.beginPath();ctx.ellipse(0,0,20,12,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.arc(-18,-6,9,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#2563eb';
      ctx.beginPath();ctx.moveTo(-2,-4);ctx.quadraticCurveTo(8,-22-ala,24,-14-ala);ctx.quadraticCurveTo(10,-2,2,4);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#f59e0b';
      ctx.beginPath();ctx.moveTo(-26,-8);ctx.lineTo(-38,-4);ctx.lineTo(-26,-1);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-20,-8,3.5,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#111827';ctx.beginPath();ctx.arc(-21,-8,1.8,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#f59e0b';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(-4,11);ctx.lineTo(-6,18);ctx.moveTo(4,11);ctx.lineTo(2,18);ctx.stroke();
    }
    ctx.restore();
  }

// Loop de la persecución
  function loopRunner(){
    if(!corriendo) return;
    const era=eraDe(),W=cv.width,H=cv.height,suelo=H-42;
    frame++;
    if(typeof turbo==='undefined')turbo=0;
    if(typeof lataT==='undefined')lataT=900;
    vy+=0.7;py=Math.min(0,py+vy);if(py===0)vy=0;
    if(abajo){agachado=2;if(py<0)vy+=1.8;}else if(agachado>0)agachado--;
    // Lata: primera a los 15s, luego cada 18-25s
    if(--lataT<=0&&!turbo){
      lataT=1080+Math.random()*420;
      cosas.push({t:'lata',x:W,y:suelo-(Math.random()<0.5?8:64)});
    }
    if(--spawn<=0){
      spawn=100+Math.random()*70;
      const tipo=Math.random();
      if(tipo<0.55)cosas.push({t:'obs',x:W,y:suelo-6,e:['piedra','caja','cono'][Math.floor(Math.random()*3)]});
      else cosas.push({t:'alto',x:W,y:suelo-58,e:'ave'});
    }
    ctx.clearRect(0,0,W,H);
    ctx.globalAlpha=1;
    // Vías moviéndose
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,suelo+18,W,4);
    for(let x=-(frame*(era.vel+(turbo?3:0))%36);x<W;x+=36)ctx.fillRect(x,suelo+22,20,5);
    ctx.fillStyle='#ffffff';
    // Tren adelante, escapándose
    dibujar($('trainImg'),W-200,suelo-100+Math.sin(frame/6)*2,190,115);
// MORDIDA detrás según distancia, con IA básica
    if(typeof pyM==='undefined'){pyM=0;vyM=0;agachadoM=0;mxActual=distance*1.4;}
    mxActual+=(distance*1.4-mxActual)*0.04;
    const mx=mxActual+44;
    cosas.forEach(c=>{
      if(c.pegoM||c.t==='lata')return;
      const dist=c.x-mx;
      if(c.t==='obs'&&dist>55&&dist<105&&pyM===0){c.pegoM=true;vyM=-12.5;}
      if(c.t==='alto'&&dist>40&&dist<95){c.pegoM=true;agachadoM=38;}
    });
    vyM+=0.7;pyM=Math.min(0,pyM+vyM);if(pyM===0)vyM=0;
    if(agachadoM>0)agachadoM--;
    ctx.shadowColor='#ff2d55';ctx.shadowBlur=14;
    dibujar(frame%36<18?imgMordida:imgMordidaPush,mxActual,suelo+pyM-(agachadoM?62:108)+Math.abs(Math.sin(frame/6))*-3,88,agachadoM?70:115);
    // Pulpito, en turbo avanza hacia el tren
    if(turbo)turbo++;
    const px=230+(turbo?turbo*1.1:0),pyy=suelo+py;
    ctx.shadowColor='#ff8fab';ctx.shadowBlur=14;
    dibujar(frame%(turbo?16:36)<(turbo?8:18)?imgInkto:imgInktoPush,px-44,pyy-(agachado?62:108)+Math.abs(Math.sin(frame/6))*-3,88,agachado?70:115);
    ctx.shadowBlur=0;
    if(turbo&&px>=W-215){turbo=0;alcanzarVagon();return;}
    // Cosas que vienen
    cosas=cosas.filter(c=>c.x>-50);
    cosas.forEach(c=>{
      c.x-=era.vel+(turbo?3:0);
      ctx.globalAlpha=1;
      dibujarCosa(c);
      const cerca=Math.abs(c.x-px)<30;
      if(cerca&&c.t==='lata'&&Math.abs(c.y-pyy)<52){
        c.x=-99;bote++;pintarBote();playSpray();
        if(bote>=3){turbo=1;setMsg('¡TURBO! Alcanza el vagón, no choques');}
      }
      if(cerca&&c.t==='obs'&&py>-26&&!c.pego){
        c.pego=true;
        if(turbo){turbo=0;bote=2;pintarBote();setMsg('¡Perdiste el turbo y una lata!');}
        else{distance=Math.min(100,distance+12);update();setMsg('¡Te tropezaste! MORDIDA se acerca');}
        if(distance>=100){corriendo=false;gameOverByMordida();}
      }
      if(cerca&&c.t==='alto'&&!agachado&&py===0&&!c.pego){
        c.pego=true;
        if(turbo){turbo=0;bote=2;pintarBote();setMsg('¡Perdiste el turbo y una lata!');}
        else{distance=Math.min(100,distance+12);update();setMsg('¡Era pa agacharte! Desliza hacia abajo');}
        if(distance>=100){corriendo=false;gameOverByMordida();}
      }
    });
    if(corriendo)requestAnimationFrame(loopRunner);
  }
  function renderShop(){
    let shop = $('inktoShop');
    if(!shop){
      shop = document.createElement('div');
      shop.id = 'inktoShop';
      shop.style.cssText = 'margin-top:10px;display:flex;gap:8px;flex-wrap:wrap';
      const panel = document.querySelector('.panel') || document.querySelector('.card');
      if(panel) panel.appendChild(shop);
    }
    const trackBtns = TRACKS.map((t,i)=>{
      if(i===0) return `<button onclick="setTrack(0)" style="flex:1;padding:10px;border:none;border-radius:12px;font-weight:800;cursor:pointer;background:#334155;color:white">▶️ ${t.name}</button>`;
      const unlocked = unlockedTracks.includes(i);
      return `<button onclick="buyTrack(${i})" style="flex:1;padding:10px;border:none;border-radius:12px;font-weight:800;cursor:pointer;background:${unlocked?'#22c55e':'#a855f7'};color:white">${unlocked?`🎵 ${t.name} ✓`:`🎵 ${t.name} · 15 tinta`}</button>`;
    }).join('');
    shop.innerHTML = `
      <button onclick="buyShield()" style="flex:1;padding:10px;border:none;border-radius:12px;font-weight:800;cursor:pointer;background:#0ea5e9;color:white">🛡️ Escudo 10 tinta ${shieldActive()?'· ACTIVO':''}</button>
      <button onclick="buyLife()" style="flex:1;padding:10px;border:none;border-radius:12px;font-weight:800;cursor:pointer;background:#ff2d55;color:white">❤️ Vida +1 · 15 tinta</button>
      ${trackBtns}
    `;
  }
  function buyShield(){
    if(shieldActive()){ setMsg("🛡️ Ya tienes escudo activo."); return; }
    if(ink < 10){ setMsg("❌ Te faltan tinta. Necesitas 10, tienes " + ink); return; }
    ink -= 10; shieldUntil = Date.now() + 10000; save(); update(); renderShop();
    setMsg("🛡️ ¡Escudo activado 10s! MORDIDA no te puede alcanzar.");
    setTimeout(()=>{ renderShop(); update(); }, 10000);
  }
  function buyLife(){
    if(lives >= 4){ setMsg("❤️ Ya tienes el máximo de 4 vidas."); return; }
    if(ink < 15){ setMsg("❌ Te faltan tinta. Necesitas 15, tienes " + ink); return; }
    ink -= 15; lives = Math.min(4, lives + 1); save(); update(); renderShop();
    setMsg("❤️ ¡+1 vida! Ahora tienes " + lives + " vidas.");
  }
  function buyTrack(i){
    if(unlockedTracks.includes(i)){ setTrack(i); return; }
    if(ink < 15){ setMsg("❌ Te faltan tinta para esa pista. Necesitas 15, tienes " + ink); return; }
    ink -= 15; unlockedTracks.push(i); save(); renderShop(); update();
    setMsg("🎵 ¡Pista desbloqueada! Dale ▶️ para escucharla.");
    setTrack(i);
  }
  function setTrack(i){
    if(!unlockedTracks.includes(i)){ setMsg("🔒 Esa pista está bloqueada. Cómprala con 15 tinta."); return; }
    currentTrack = i; noteIdx = 0;
    setMsg("🎵 Pista: " + TRACKS[i].name);
    if(musicOn){ clearInterval(musicTimer); startMusicTimer(); }
  }

  function throwSplat(){
    if(!current) return;
    const s = el.scene.getBoundingClientRect(), o = el.overlay.getBoundingClientRect(), ik = el.inkto.getBoundingClientRect();
    const splat = document.createElement('div'); splat.className='flying-splat';
    splat.style.background = current.paint;
    splat.style.left = (ik.left - s.left + ik.width*0.7)+'px'; splat.style.top = (ik.top - s.top + 10)+'px';
    el.scene.appendChild(splat);
    requestAnimationFrame(()=>{ splat.style.left=(o.left - s.left + Math.random()*o.width)+'px'; splat.style.top=(o.top - s.top + Math.random()*o.height)+'px'; splat.style.transform='scale(1.8)'; });
    setTimeout(()=>splat.remove(),380);
  }

  function onType(){
    if(!current || isGameOver) return;
    const val = el.input.value; let good = 0;
    while(good < val.length && val[good] === current.code[good]) good++;
    const pct = Math.min(100, (good / current.code.length)*100);
    paintGraffitiByLevel(pct, good);
    el.input.classList.toggle('error', val.length>0 && !current.code.startsWith(val));
    if(val.length>0){
      if(val.length > lastThrowLen && good === val.length){ throwSplat(); playSpray(); }
      lastThrowLen = val.length;
      if(isLetterLevel()){
        el.manchas.forEach(m=>{ m.style.opacity="0"; m.style.transform="scale(.2)"; });
      } else {
        el.manchas.forEach((m,i)=>{ const u=[10,35,60][i]; if(pct>=u){ m.style.opacity="0.95"; m.style.transform=`scale(${0.6 + (pct/100)*0.9})`; } else { m.style.opacity="0"; m.style.transform="scale(.2)"; } });
      }
      el.inkto.classList.add('pintando');
    } else { lastThrowLen=0; el.manchas.forEach(m=>{ m.style.opacity="0"; m.style.transform="scale(.2)"; }); el.inkto.classList.remove('pintando'); if(LEVELS[idx].id===1) paintGraffitiByLevel(0,0); if(LEVELS[idx].id===3) el.graffiti.style.fontSize="14px"; }
  }

  function hint(){
    if(!current) return; clearTimeout(hintTimer);
    setMsg("💡 PISTA: " + current.hint); el.target.textContent = "PISTA: " + current.hint;
    hintTimer = setTimeout(()=>{ if(current) el.target.textContent = "OBJETIVO: " + current.graffiti; },5000);
    el.input.focus();
  }

  function update(){
    el.mordidaBar.style.width = distance + "%";
    if(el.shark) el.shark.style.left = (2 + distance * 0.20) + "%";
    const danger = distance >= 70 && !shieldActive(), frenesi = distance <= 20;
    el.caza.style.display = danger ? "block" : "none";
    el.fren.style.display = (!danger && frenesi) ? "block" : "none";
    el.scene.classList.toggle('danger', danger);
    if(shieldActive()) el.dist.textContent = "DISTANCIA: 🛡️ ESCUDO ACTIVO";
    else el.dist.textContent = danger ? "DISTANCIA: ¡PELIGRO!" : frenesi ? "DISTANCIA: FRENESÍ" : "DISTANCIA: SEGURA";
    el.lives.textContent = "🐙".repeat(Math.max(0,lives)) + "💀".repeat(Math.max(0,4-lives));
    el.inkCount.textContent = ink; el.vagones.textContent = done.length + " / 12";
    el.rank.textContent = done.length>=12 ? "LEYENDA" : done.length>=8 ? "WRITER" : done.length>=4 ? "TAGGER" : "PULPITO";
  }

 function gameOverByMordida(){
    if(isGameOver) return; isGameOver = true;
    el.input.disabled = true;
    el.paint.style.display = "block";
    el.paint.style.background = "#ff2d55";
    el.paint.style.height = "100%";
    el.graffiti.textContent = "¡MORDIDA TE PINTÓ!";
    el.graffiti.style.opacity = "1"; el.graffiti.style.color = "#ff2d55";
    if(el.shark) el.shark.classList.add('Jump');
    setMsg("💀 ¡MORDIDA TE ATRAPÓ! Te pintó el tren de rojo. Pierdes el nivel.");
    save();
    setTimeout(()=>{
      if(el.shark) el.shark.classList.remove('Jump');
      exIdx = 0; lives = 3; distance = 30; corriendo=false;
      save(); render();
      setMsg("🔄 MORDIDA te pintó. ¡Reintenta el nivel!");
    }, 1800);
  }

  function check(){
    if(!current || el.input.disabled || isGameOver) return;
    if(el.input.value.trim() === current.code){
      const gain = distance <= 20 ? 2 : 1; ink += gain; distance = Math.max(5, distance - 8);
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
      throwSplat(); setTimeout(throwSplat,100); setTimeout(throwSplat,200);
      playSpray();
      setMsg(`✅ ¡PUM! ${exIdx+1}/25. +${gain} tinta.`);
      el.inkto.classList.add('Jump'); setTimeout(()=>el.inkto.classList.remove('Jump'),250);
      exIdx++; save(); update(); renderShop();
      setTimeout(()=>{
        if(exIdx >= 25){
          if(!done.includes(LEVELS[idx].id)) done.push(LEVELS[idx].id);
          setMsg(`🏆 ¡NIVEL ${idx+1} COMPLETADO! 25/25.`); save(); update();
          setTimeout(()=>{
            if(idx >= LEVELS.length-1){ setMsg("🏆 ¡ERES LEYENDA! 12 niveles x 25 = 300 ejercicios."); el.input.disabled=true; }
            else { idx++; exIdx=0; lives=3; distance=30; save(); render(); }
          },1200);
        } else render();
      },500);
    } else {
      if(shieldActive()){
        setMsg("🛡️ ¡Escudo te salvó! MORDIDA no se acerca.");
        return;
      }
      lives--; distance = Math.min(100, distance + 18);
      update();
      if(lives <= 0 || distance >= 100) gameOverByMordida();
      else setMsg(`❌ ¡MORDIDA se acerca! Te quedan ${lives} vidas. Distancia: ${distance}%`);
    }
  }

  function showMap(){
    $('gameView').style.display="none"; $('mapView').style.display="block";
    const g = $('mapGrid'); g.innerHTML="";
    LEVELS.forEach((l,i)=>{
      const d = document.createElement('div'); d.className="map-btn"+(done.includes(l.id)?" done":"");
      d.innerHTML=`<b>${l.id}</b>${l.world}<br>${l.title.split(':')[1]}<br><small>25 ejercicios</small>`;
      d.onclick=()=>{ idx=i; exIdx=0; lives=3; distance=30; hideMap(); render(); };
      g.appendChild(d);
    });
  }
  function hideMap(){ $('gameView').style.display="block"; $('mapView').style.display="none"; }

  function resetGame(){
    if(!confirm("¿Seguro que quieres borrar todo tu progreso y empezar de cero?")) return;
    ['inkto_idx','inkto_ex','inkto_ink','inkto_done','inkto_tracks'].forEach(k=>localStorage.removeItem(k));
    idx=0; exIdx=0; ink=0; done=[]; lives=3; distance=30; unlockedTracks=[0]; currentTrack=0;
    hideMap(); render(); setMsg("🔄 Progreso borrado. ¡A empezar de nuevo!");
  }

  // ---------- MÚSICA 8-BIT - 8 PISTAS ----------
  const TRACKS = [
    { name:"Megaman 140 BPM", bpm:160, melody:[440,523,659,880,659,523,440,523,440,523,659,880,1046,880,659,523,440,523,659,880,659,523,440,349,440,523,659,880,1046,880,659,440], bass:[110,110,131,131,110,110,131,164,110,110,131,131,110,110,131,164] },
    { name:"Mario 113 BPM", bpm:199, melody:[659,784,1046,784,880,1046,880,784,659,784,880,1046,1046,880,784,659,784,880,1046,880,1046,880,784,659,880,1046,880,784,659,523,659,784], bass:[262,330,392,523,392,330,262,330,262,330,392,523,523,392,330,262] },
    { name:"Techno 145 BPM", bpm:155, melody:[262,262,392,523,392,262,392,523,262,392,523,659,523,392,262,392,262,392,523,659,784,659,523,392,262,262,392,523,392,262,196,262], bass:[65,65,98,98,87,87,98,131,65,65,98,98,87,98,131,98] },
    { name:"Megaman 2 - 150 BPM", bpm:150, melody:[523,659,784,1046,784,659,523,659,523,659,784,1046,1046,784,659,523,659,784,1046,784,659,523,440,523,659,784,1046,880,659,523,659,784], bass:[131,131,164,164,131,131,164,196,131,131,164,164,131,131,164,196] },
    { name:"Castlevania 130 BPM", bpm:173, melody:[330,392,523,659,523,392,330,392,330,392,523,659,784,659,523,392,330,392,523,659,523,392,330,262,330,392,523,659,784,659,523,392], bass:[82,82,98,98,82,82,98,123,82,82,98,98,82,82,98,123] },
    { name:"Sonic 135 BPM", bpm:166, melody:[784,880,1046,880,1046,1318,1046,880,784,880,1046,880,1046,1318,1046,880,784,880,1046,1318,1046,880,784,659,784,880,1046,880,784,659,784,880], bass:[392,392,523,523,392,392,523,659,392,392,523,523,392,392,523,659] },
    { name:"Kirby 120 BPM", bpm:187, melody:[523,659,784,659,784,880,784,659,523,659,784,880,880,784,659,523,659,784,880,1046,880,784,659,784,880,1046,1046,880,784,659,784,659], bass:[196,262,330,392,330,262,196,262,196,262,330,392,392,330,262,196] },
    { name:"Techno Hard 152 BPM", bpm:148, melody:[196,196,294,392,294,196,294,392,196,294,392,523,392,294,196,294,196,294,392,523,659,523,392,294,196,196,294,392,294,196,131,196], bass:[49,49,73,73,65,65,73,98,49,49,73,73,65,73,98,73] },
  ];
  let audioCtx=null, musicTimer=null, musicOn=false, sfxOn=true, noteIdx=0, lastSpray=0, sprayBuffer=null;
  function ensureAudio(){
    if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
    if(!sprayBuffer){
      const len = Math.floor(audioCtx.sampleRate * 0.35);
      sprayBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = sprayBuffer.getChannelData(0);
      let last = 0;
      for(let i=0;i<len;i++){
        const white = Math.random()*2-1;
        last = (last + 0.02*white) / 1.02;
        d[i] = last * 6;
      }
      const fade = Math.floor(audioCtx.sampleRate * 0.04);
      for(let i=0;i<fade;i++){
        d[i] *= i / fade;
        d[len-1-i] *= i / fade;
      }
    }
    return audioCtx;
  }
  function playDrum(type){
    if(!audioCtx) return;
    const t=audioCtx.currentTime, o=audioCtx.createOscillator(), g=audioCtx.createGain();
    if(type==='kick'){ o.type='sine'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(40,t+0.12); g.gain.setValueAtTime(0.25,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.12); }
    else { o.type='square'; o.frequency.value=1200; g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.05); }
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t+0.13);
  }
  function playNote(freq, vol=0.05, dur=0.14){
    ensureAudio();
    const o=audioCtx.createOscillator(), g=audioCtx.createGain();
    o.type="square"; o.frequency.value=freq; g.gain.value=vol;
    o.connect(g); g.connect(audioCtx.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime+dur); o.stop(audioCtx.currentTime+dur+0.02);
  }
  function playSpray(){
    try{
      if(!sfxOn) return;
      ensureAudio();
      const now = Date.now();
      if(now - lastSpray < 140) return;
      lastSpray = now;
      const t = audioCtx.currentTime;
      const src = audioCtx.createBufferSource(); src.buffer = sprayBuffer;
      const f = audioCtx.createBiquadFilter(); f.type='highpass'; f.frequency.value=2200;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.30, t+0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t+0.25);
      src.connect(f); f.connect(g); g.connect(audioCtx.destination);
      src.start(t); src.stop(t+0.27);
    }catch(e){}
  }
  function startMusicTimer(){
    const track = TRACKS[currentTrack];
    musicTimer=setInterval(()=>{
      const step=noteIdx%32;
      playNote(track.melody[step],0.05,0.14);
      if(step%2===0) playNote(track.bass[(step/2)%16],0.07,0.16);
      if(step%8===0) playDrum('kick');
      if(step%8===4) playDrum('snare');
      if(step%2===1) playDrum('snare');
      noteIdx++;
    }, track.bpm);
  }
  function toggleMusic(){
    musicOn=!musicOn;
    if(musicOn){
      ensureAudio();
      el.btnMusic.textContent="🔊 MÚSICA: ON"; el.btnMusic.classList.remove('off');
      noteIdx=0; startMusicTimer();
    } else { clearInterval(musicTimer); el.btnMusic.textContent="🔇 MÚSICA: OFF"; el.btnMusic.classList.add('off'); }
  }
function toggleSfx(){
    sfxOn=!sfxOn;
    if(el.btnSfx){ el.btnSfx.textContent = sfxOn ? "🔊 SONIDO: ON" : "🔇 SONIDO: OFF"; el.btnSfx.classList.toggle('off', !sfxOn); }
    if(sfxOn) playSpray();
  }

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
  if(el.btnSfx) el.btnSfx.addEventListener('click',toggleSfx);
  el.btnReset.addEventListener('click',resetGame);
  document.addEventListener('pointerdown', ()=>{ ensureAudio(); });
  document.addEventListener('touchstart', ()=>{ ensureAudio(); }, { passive:true });
  document.addEventListener('keydown', ()=>{ ensureAudio(); });
  window.check=check; window.showMap=showMap; window.hideMap=hideMap;
  window.buyShield=buyShield; window.buyLife=buyLife; window.buyTrack=buyTrack; window.setTrack=setTrack;
  window.testSpray=playSpray; window.toggleSfx=toggleSfx;

  ['imagenes/inkto.png','imagenes/inkto-push.png','imagenes/mordida.png','imagenes/mordida-push.png'].forEach(src=>{ const im=new Image(); im.src=src; });
  setInterval(()=>{
    if(corriendo) return;
    const t = Date.now() % 800 < 400;
    if(el.inkto) el.inkto.src = t ? 'imagenes/inkto.png' : 'imagenes/inkto-push.png';
    if(el.shark) el.shark.src = t ? 'imagenes/mordida.png' : 'imagenes/mordida-push.png';
  },400);

  render();
});

const COLORS=["red","blue","green","yellow","pink","orange","purple","black","white","brown"];
const SIZES=["20px","30px","40px","50px","60px","25px","35px","45px"];
const LEVELS=[
{id:1,world:"PULPITO",title:"1: Color de letras",mission:"Pinta las <b>letras</b> de colores. Son 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`color: ${COLORS[i%COLORS.length]};`,paint:COLORS[i%COLORS.length]==="white"?"#eee":COLORS[i%COLORS.length],graffiti:COLORS[i%COLORS.length].toUpperCase(),hint:`color: ${COLORS[i%COLORS.length]};`})},
{id:2,world:"PULPITO",title:"2: Fondo del vagón",mission:"Pinta el <b>fondo</b> del vagón 25 veces.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`background: ${COLORS[i%COLORS.length]};`,paint:COLORS[i%COLORS.length],graffiti:"FONDO",hint:`background: ${COLORS[i%COLORS.length]};`})},
{id:3,world:"PULPITO",title:"3: Letras gigantes",mission:"Haz letras de diferentes tamaños. 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`font-size: ${SIZES[i%SIZES.length]};`,paint:"#ffd93d",graffiti:SIZES[i%SIZES.length],hint:`font-size: ${SIZES[i%SIZES.length]};`})},
{id:4,world:"PULPITO",title:"4: Centra tu graffiti",mission:"Centra tu graffiti 25 veces.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`text-align: center;`,paint:"#c084fc",graffiti:"CENTRADO",hint:"text-align: center;"})},
{id:5,world:"TAGGER",title:"5: Ancho",mission:"Ancho del graffiti. 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`width: ${SIZES[i%SIZES.length]};`,paint:"#ff9f00",graffiti:"ANCHO",hint:`width: ${SIZES[i%SIZES.length]};`})},
{id:6,world:"TAGGER",title:"6: Alto",mission:"Alto del graffiti. 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`height: ${SIZES[i%SIZES.length]};`,paint:"#a55eea",graffiti:"ALTO",hint:`height: ${SIZES[i%SIZES.length]};`})},
{id:7,world:"TAGGER",title:"7: Borde",mission:"Borde de 1px a 5px. 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`border: ${(i%5)+1}px solid black;`,paint:"#222",graffiti:"BORDE",hint:`border: ${(i%5)+1}px solid black;`})},
{id:8,world:"TAGGER",title:"8: Esquinas redondas",mission:"Esquinas redondas. 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`border-radius: ${(i%5)*5+5}px;`,paint:"#20bf6b",graffiti:"REDONDO",hint:`border-radius: ${(i%5)*5+5}px;`})},
{id:9,world:"WRITER",title:"9: Margin",mission:"Sepáralo. 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`margin: ${(i%5)*5+5}px;`,paint:"#eb3b5a",graffiti:"AIRE",hint:`margin: ${(i%5)*5+5}px;`})},
{id:10,world:"WRITER",title:"10: Padding",mission:"Aire adentro. 25 ejercicios.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`padding: ${(i%5)*5+5}px;`,paint:"#f7b731",graffiti:"PADDING",hint:`padding: ${(i%5)*5+5}px;`})},
{id:11,world:"WRITER",title:"11: Jefe Color",mission:"Jefe: 25 colores rápidos.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`color: ${COLORS[(i+3)%COLORS.length]};`,paint:COLORS[(i+3)%COLORS.length],graffiti:"JEFE",hint:`color: ${COLORS[(i+3)%COLORS.length]};`})},
{id:12,world:"LEYENDA",title:"12: JEFE FINAL",mission:"Jefe final contra MORDIDA MARTILLO. 25 tamaños.",learn:"¿No te acuerdas? Pícale a PISTA.",make:(i)=>({code:`font-size: ${40+(i%4)*10}px;`,paint:"#c084fc",graffiti:"LEYENDA",hint:`font-size: ${40+(i%4)*10}px;`})},
];
let idx=parseInt(localStorage.getItem('inkto_idx')||0);
let exIdx=parseInt(localStorage.getItem('inkto_ex')||0);
let ink=parseInt(localStorage.getItem('inkto_ink')||0);
let done=JSON.parse(localStorage.getItem('inkto_done')||"[]");
let lives=3, distance=30;
let current=null;
const input=document.getElementById('input'), paintLayer=document.getElementById('paintLayer');
function save(){ localStorage.setItem('inkto_idx',idx); localStorage.setItem('inkto_ex',exIdx); localStorage.setItem('inkto_ink',ink); localStorage.setItem('inkto_done',JSON.stringify(done)); }
function render(){
  const L=LEVELS[idx]; current=L.make(exIdx);
  document.getElementById('title').textContent="Nivel "+L.title;
  document.getElementById('mission').innerHTML=L.mission+" Si fallas, MORDIDA MARTILLO se acerca.";
  document.getElementById('learn').innerHTML=L.learn;
  document.getElementById('targetCode').textContent="OBJETIVO: " + current.graffiti;
  document.getElementById('graffitiText').textContent="???";
  document.getElementById('graffitiText').style.fontSize="26px";
  paintLayer.style.height="0%"; paintLayer.style.width="100%"; paintLayer.style.background=current.paint;
  document.getElementById('bar25').style.width=(exIdx/25*100)+"%";
  document.getElementById('progLabel').textContent=`Ejercicio ${exIdx+1} / 25 • Nivel ${idx+1} / 12 • ${L.world}`;
  document.getElementById('ejercicios').textContent=`${exIdx} / 25`;
  input.value=""; input.disabled=false; input.focus(); update();
  document.querySelectorAll('.mancha').forEach(m=>{m.style.opacity="0";m.style.transform="scale(.2)";m.style.color=current.paint;});
  document.getElementById('inktoChar').classList.remove('pintando');
}
let lastThrowLen = 0;
function throwSplat(){
  const scene = document.getElementById('scene');
  const overlay = document.querySelector('.graffitiOverlay');
  const inkto = document.getElementById('inktoChar');
  if(!scene || !overlay || !inkto) return;
  const s = scene.getBoundingClientRect();
  const o = overlay.getBoundingClientRect();
  const ik = inkto.getBoundingClientRect();
  const splat = document.createElement('div');
  splat.className = 'flying-splat';
  splat.style.background = current.paint;
  splat.style.color = current.paint;
  splat.style.left = (ik.left - s.left + ik.width*0.7) + 'px';
  splat.style.top = (ik.top - s.top + 10) + 'px';
  scene.appendChild(splat);
  requestAnimationFrame(()=>{
    const tx = (o.left - s.left) + Math.random()*o.width;
    const ty = (o.top - s.top) + Math.random()*o.height;
    splat.style.left = tx + 'px';
    splat.style.top = ty + 'px';
    splat.style.transform = 'scale(1.8)';
  });
  setTimeout(()=> splat.remove(), 380);
}
function onType(){
  let good=0;
  for(let i=0;i<input.value.length;i++){ if(input.value[i]===current.code[i]) good++; else break; }
  let pct=Math.min(100,(good/current.code.length)*100);
  paintLayer.style.height=pct+"%";
  paintLayer.style.width="100%";
  input.classList.toggle('error', input.value && !current.code.startsWith(input.value));
  const manchas=document.querySelectorAll('.mancha');
  const inktoEl=document.getElementById('inktoChar');
  if(input.value.length>0){
    if(input.value.length > lastThrowLen && good === input.value.length){ throwSplat(); }
    lastThrowLen = input.value.length;
    manchas.forEach((m,i)=>{
      const umbral=[10,35,60][i];
      if(pct>=umbral){ m.style.opacity="0.95"; m.style.transform=`scale(${0.6+(pct/100)*0.9})`; }
      else { m.style.opacity="0"; m.style.transform="scale(.2)"; }
    });
    inktoEl.classList.add('pintando');
  }else{
    lastThrowLen = 0;
    manchas.forEach(m=>{m.style.opacity="0";m.style.transform="scale(.2)";});
    inktoEl.classList.remove('pintando');
  }
}
input.addEventListener('input',onType);
input.addEventListener('keydown',e=>{ if(e.key==='Enter') check(); });
input.addEventListener('paste',e=>{ e.preventDefault(); document.getElementById('msg').textContent="🚫 ¡No se puede pegar! Tienes que tipearlo."; });
input.addEventListener('copy',e=>{ e.preventDefault(); document.getElementById('msg').textContent="🚫 ¡No se puede copiar!"; });
input.addEventListener('cut',e=>{ e.preventDefault(); });
input.addEventListener('drop',e=>{ e.preventDefault(); });
input.addEventListener('contextmenu',e=>{ e.preventDefault(); });
input.addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&(e.key==='v'||e.key==='c'||e.key==='x')){ e.preventDefault(); document.getElementById('msg').textContent="🚫 ¡Anticheat! Tipea, no pegues."; } });
function hint(){
  document.getElementById('msg').textContent="💡 PISTA: "+current.hint;
  document.getElementById('targetCode').textContent="PISTA: "+current.hint;
  setTimeout(()=>{ if(current) document.getElementById('targetCode').textContent="OBJETIVO: "+current.graffiti; },3000);
  input.focus();
}
document.getElementById('btnHint').addEventListener('click', function(e){ e.preventDefault(); hint(); });
function update(){
  document.getElementById('mordidaBar').style.width=distance+"%";
  document.getElementById('sharkChar').style.left=(10+distance*0.8)+"px";
  const caza=document.getElementById('caza'), fren=document.getElementById('frenesi'), scene=document.getElementById('scene');
  if(distance>=70){ caza.style.display="block"; fren.style.display="none"; scene.classList.add('danger'); document.getElementById('distLabel').textContent="DISTANCIA: ¡PELIGRO!"; }
  else if(distance<=20){ caza.style.display="none"; fren.style.display="block"; scene.classList.remove('danger'); document.getElementById('distLabel').textContent="DISTANCIA: FRENESÍ"; }
  else { caza.style.display="none"; fren.style.display="none"; scene.classList.remove('danger'); document.getElementById('distLabel').textContent="DISTANCIA: SEGURA"; }
  document.getElementById('lives').textContent="🟣".repeat(lives)+"💀".repeat(3-lives);
  document.getElementById('inkCount').textContent=ink;
  document.getElementById('vagones').textContent=done.length+" / 12";
  let rank="PULPITO"; if(done.length>=4) rank="TAGGER"; if(done.length>=8) rank="WRITER"; if(done.length>=12) rank="LEYENDA";
  document.getElementById('levelName').textContent=rank;
}
function check(){
  if(input.value.trim()===current.code){
    let gain=distance<=20?2:1; ink+=gain; distance=Math.max(5,distance-8);
    document.getElementById('graffitiText').textContent=current.graffiti;
    paintLayer.style.height="100%"; paintLayer.style.width="100%";
    document.querySelectorAll('.mancha').forEach(m=>{m.style.opacity="1";m.style.transform="scale(1.3)";});
    throwSplat(); setTimeout(throwSplat,100); setTimeout(throwSplat,200);
    document.getElementById('msg').textContent=`✅ ¡PUM! ${exIdx+1}/25. +${gain} tinta.`;
    const inktoEl=document.getElementById('inktoChar');
    inktoEl.classList.add('inktoJump'); setTimeout(()=>inktoEl.classList.remove('inktoJump'),250);
    exIdx++; save(); update();
    setTimeout(()=>{
      if(exIdx>=25){
        if(!done.includes(LEVELS[idx].id)) done.push(LEVELS[idx].id);
        document.getElementById('msg').textContent=`🏆 ¡NIVEL ${idx+1} COMPLETADO! 25/25. ¡VAMOS AL SIGUIENTE!`;
        save(); update();
        setTimeout(()=>{
          if(idx>=LEVELS.length-1){ document.getElementById('msg').textContent="🏆 ¡ERES LEYENDA! Terminaste los 12 niveles x 25 = 300 ejercicios."; input.disabled=true; }
          else { idx++; exIdx=0; lives=3; distance=30; save(); render(); }
        },1200);
      } else { render(); }
    },500);
  } else {
    lives--; distance=Math.min(95,distance+18);
    document.getElementById('msg').textContent=lives>0?`❌ ¡MORDIDA MARTILLO te mordió! Te quedan ${lives}.`:`💀 ¡TE COMIÓ MORDIDA MARTILLO!`;
    if(lives<=0){ setTimeout(()=>{ lives=3; update(); document.getElementById('msg').textContent="🔄 Reintenta, no te rindas."; },700); }
    update();
  }
}
function showMap(){
  document.getElementById('gameView').style.display="none"; document.getElementById('mapView').style.display="block";
  const g=document.getElementById('mapGrid'); g.innerHTML="";
  LEVELS.forEach((l,i)=>{ const d=document.createElement('div'); d.className="map-btn"+(done.includes(l.id)?" done":""); d.innerHTML=`<b>${l.id}</b>${l.world}<br>${l.title.split(':')[1]}<br><small>25 ejercicios</small>`; d.onclick=()=>{ idx=i; exIdx=0; lives=3; distance=30; hideMap(); render(); }; g.appendChild(d); });
}
function hideMap(){ document.getElementById('mapView').style.display="none"; document.getElementById('gameView').style.display="block"; }
render();

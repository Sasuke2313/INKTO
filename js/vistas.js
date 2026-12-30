// ---------- 🖥️ VISTAS: todas las pantallas del juego ----------
// Solo se ve una a la vez
const VISTAS=['menuView','gameView','mapView','logrosView','lienzoView','escuelaView','tiendaView'];

// Muestra la pantalla que le pidas y esconde todas las demás
// Si sales de la corrida, la persecución se detiene
function mostrarVista(id){
  VISTAS.forEach(v=>{ const e=document.getElementById(v); if(e)e.style.display=v===id?'block':'none'; });
  if(id!=='gameView') corriendo=false;
}

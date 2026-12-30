// ---------- ESTADO: lo que se guarda del jugador ----------
const num = (k,d) => { const v = parseInt(localStorage.getItem(k)); return Number.isFinite(v) ? v : d; };
let idx = Math.min(Math.max(num('inkto_idx',0),0),11);
let exIdx = Math.min(Math.max(num('inkto_ex',0),0),24);
let ink = Math.max(num('inkto_ink',0),0);
let done = [];
try{ done = JSON.parse(localStorage.getItem('inkto_done') || "[]"); }catch{ done = []; }
let unlockedTracks = [0];
try{ unlockedTracks = JSON.parse(localStorage.getItem('inkto_tracks') || "[0]"); }catch{ unlockedTracks = [0]; }
let personajesComprados=['inkto','mordida'];
try{ personajesComprados=JSON.parse(localStorage.getItem('inkto_personajes')||'["inkto","mordida"]'); }catch{}
let protaId=localStorage.getItem('inkto_prota')||'inkto';
let villanoId=localStorage.getItem('inkto_villano')||'mordida';
let enMenu = true;

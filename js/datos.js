  // ---------- MÚSICA MP3 - 5 PISTAS, SHUFFLE SIN REPETIR ----------
  const TRACKS = [
    { name:"Base Theme", src:"music/base-theme.mp3", price:0 },
    { name:"8-Bit Theme", src:"music/8-bit-theme.mp3", price:15 },
    { name:"Night Theme", src:"music/night-theme.mp3", price:30 },
    { name:"Graffiti Theme", src:"music/graffiti-theme.mp3", price:45 },
    { name:"Pursuit", src:"music/pursuit.mp3", price:60 },
  ];
  // ---------- PROTAGONISTAS: se compran y equipan en la tienda ----------
 const PROTAGONISTAS=[
    {id:'inkto',nombre:'Inkto',precio:0,img:'imagenes/protagonista/inkto.png',push:'imagenes/protagonista/inkto-push.png'},
    {id:'lolo',nombre:'Lolo',precio:25,img:'imagenes/protagonista/lolo.png',push:'imagenes/protagonista/lolo-push.png'},
    {id:'omar',nombre:'Omar',precio:30,img:'imagenes/protagonista/omar.png',push:'imagenes/protagonista/omar-push.png'},
    {id:'nigel',nombre:'Nigel',precio:35,img:'imagenes/protagonista/nigel.png',push:'imagenes/protagonista/nigel-push.png'},
    {id:'sir-pinch',nombre:'Sir Pinch',precio:45,img:'imagenes/protagonista/sir-pinch.png',push:'imagenes/protagonista/sir-pinch-push.png'},
    {id:'sumi',nombre:'Sumi',precio:50,img:'imagenes/protagonista/sumi.png',push:'imagenes/protagonista/sumi-push.png'}
  ];
// ---------- 🦈 VILLANOS: se compran y equipan en la tienda ----------
  const VILLANOS=[
    {id:'mordida',nombre:'Mordida',precio:0,img:'imagenes/villanos/mordida.png',push:'imagenes/villanos/mordida-push.png'},
    {id:'tilapio',nombre:'Tilapio',precio:25,img:'imagenes/villanos/tilapio.png',push:'imagenes/villanos/tilapio-push.png'},
    {id:'lady-gull',nombre:'Lady Gull',precio:30,img:'imagenes/villanos/lady-gull.png',push:'imagenes/villanos/lady-gull-push.png'},
    {id:'monsieur-poulpe',nombre:'Monsieur Poulpe',precio:40,img:'imagenes/villanos/monsieur-poulpe.png',push:'imagenes/villanos/monsieur-poulpe-push.png'},
    {id:'kawasemi',nombre:'Kawasemi',precio:50,img:'imagenes/villanos/kawasemi.png',push:'imagenes/villanos/kawasemi-push.png'},
    {id:'orca-winfrey',nombre:'Orca Winfrey',precio:60,img:'imagenes/villanos/orca-winfrey.png',push:'imagenes/villanos/orca-winfrey-push.png'}
  ];
// ---------- 🚂 ERAS: tren y velocidad según el nivel ----------
const ERAS=[
    {id:'vapor',   nombre:'🚂 Era Vapor',   img:'imagenes/fondos/tren-vapor.png',   vel:3},
    {id:'tranvia', nombre:'🚋 Era Tranvía', img:'imagenes/fondos/tren-tranvia.png', vel:4},
    {id:'metro',   nombre:'🚇 Era Metro',   img:'imagenes/fondos/tren-metro.png',   vel:5},
    {id:'neon',    nombre:'🌃 Era Neón',    img:'imagenes/fondos/tren-neon.png',    vel:6},
    {id:'bala',    nombre:'🚄 Era Bala',    img:'imagenes/fondos/tren-bala.png',    vel:7.5}
  ];
// ---------- 🎁 VENTAJAS: consumibles de un solo uso ----------
const VENTAJAS = {
    burbuja:{precio:20, nombre:'🫧 Empezar con burbuja'},
    pincel:{precio:25, nombre:'🖌️ Empezar con 1 letra'},
    doble:{precio:30, nombre:'🫟 Tinta doble x2 este nivel'},
    revivir:{precio:40, nombre:'❤️ Revivir sin reiniciar'}
  };
  // ---------- 🎨 LIENZO LIBRE ----------
  const PLANTILLAS={
    vagon:{html:`<div class="pared"><h1 class="titulo">INKTO</h1><p class="texto">Grafiti morado en el vagón</p><button class="boton">PINTAR</button></div>`,
      css:`.pared { background: #111; padding: 30px; text-align: center; }\n.titulo { color: purple; font-size: 60px; }\n.texto { color: white; }\n.boton { background: purple; color: white; border-radius: 20px; padding: 10px 20px; }`},
    cartel:{html:`<div class="pared"><h1 class="titulo">FIESTA</h1><p class="texto">Sábado en la calle</p><div class="caja">ENTRADA LIBRE</div></div>`,
      css:`.pared { background: yellow; padding: 30px; text-align: center; }\n.titulo { color: red; font-size: 70px; }\n.texto { color: black; font-size: 20px; }\n.caja { background: black; color: yellow; padding: 12px; }`},
    tarjeta:{html:`<div class="pared"><div class="foto">🐙</div><h1 class="titulo">Inkto</h1><p class="texto">Grafitero profesional</p><button class="boton">SEGUIR</button></div>`,
      css:`.pared { background: white; padding: 24px; text-align: center; }\n.foto { font-size: 70px; }\n.titulo { color: purple; font-size: 36px; }\n.texto { color: gray; }\n.boton { background: purple; color: white; border-radius: 999px; padding: 10px 24px; }`},
  };

// ---------- 🏫 ENTREVISTAS: preguntas de la Escuela ----------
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

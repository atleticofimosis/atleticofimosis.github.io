/* =========================================================
   ATLÉTICO FIMOSIS · DATOS DE LA WEB
   ---------------------------------------------------------
   Todo lo que sale en la web se edita AQUÍ.
   Si un dato está a null o "", la web muestra "—" o lo oculta.
   ========================================================= */

window.FIMO = {
  club: {
    nombre: "Atlético Fimosis",
    corto: "Fimosis",
    fundado: 2026,
    ciudad: "Granada",
    liga: "GRX League",
    division: "3ª División",
    temporada: "2026/27",
    campo: "",                 // ej: "Pabellón Municipal X"
    patrocinador: "Easy Dona",
    patrocinadorWeb: "https://www.instagram.com/easydona/",
    // Patrocinadores secundarios. logo: ruta a una imagen (opcional); web: enlace (opcional)
    patrocinadores: [
      { nombre: "Nocturna", logo: "", web: "https://www.instagram.com/nocturnagranada/" },
      { nombre: "Taberna de Nico", logo: "", web: "https://www.instagram.com/latabernadelnico/" }
    ],
    marcaEquipacion: "Z",
    lema: "",                  // frase bajo el nombre en la portada (vacío = no sale)
    redes: {
      instagram: "https://www.instagram.com/atleticofimosiscf/",
      tiktok: "",
      youtube: ""
    }
  },

  /* ---------- COPA FÁCIL (datos en directo) ----------
     La web lee sola de Copa Fácil los goles, asistencias y partidos jugados
     de cada jugador, y la clasificación de la división.
     Cuando subáis a 2ª: cambia torneo a "-vezu5@3vwtb" y division a "2ª División".
     Divisiones de la GRX League: 1ª "-vezu5@r5rcc" · 2ª "-vezu5@3vwtb" · 3ª "-vezu5@64rhc"
     Cada jugador se une por su campo copaFacil (el nombre tal cual sale en Copa Fácil). */
  copaFacil: {
    activo: true,
    torneo: "-vezu5@64rhc",
    equipo: "Atlético Fimosis",
    enlace: "https://copafacil.com/-vezu5@64rhc"
  },

  /* ---------- SOCIOS (popup de registro gratuito) ----------
     endpoint: dirección donde se envían los registros (Google Apps Script, Formspree…).
     Mientras esté vacío, el formulario funciona en MODO PRUEBA: no envía nada,
     solo lo guarda en el navegador de quien se registra.
     contacto: email para darse de baja (sale en el texto legal). */
  socios: {
    activo: true,
    endpoint: "https://script.google.com/macros/s/AKfycbxVJYwrXe15W6ZTL_1fEXCGheajoVc2MKegyGI6XSNh2pHsepvn0bvBDBOTizXORP27/exec",
    contacto: "atleticofimosiscontacto@gmail.com",
    retrasoSegundos: 3,     // cuánto tarda en salir el popup al entrar
    volverAMostrarDias: 7   // si lo cierran sin registrarse, cuándo vuelve a salir
  },

  /* ---------- PORRA (solo socios) ----------
     endpoint: dirección del script de Google que comprueba socios y guarda las porras.
     Se desbloquea con un código de 4 cifras único para cada socio (columna "Código porra" de la hoja), que le llega por correo. */
  porra: {
    activo: true,
    endpoint: "https://script.google.com/macros/s/AKfycbxVJYwrXe15W6ZTL_1fEXCGheajoVc2MKegyGI6XSNh2pHsepvn0bvBDBOTizXORP27/exec",
    puntosExacto: 3,
    puntosSigno: 1
  },

  /* ---------- VITRINA (palmarés) ----------
     colectivo: títulos del club. estado: "ganado" (trofeo conseguido) | "en juego" (se está disputando).
     individual: premios ganados por jugadores. jugador: id de la plantilla.
     Los líderes de la temporada (pichichi, asistentes) y los récords se calculan solos. */
  vitrina: {
    colectivo: [
      { titulo: "Liga · 3ª División", competicion: "GRX League", temporada: "2026/27", estado: "en juego", detalle: "Líderes e invictos. A por el primer título de la historia del club." }
    ],
    individual: [
      // Ejemplo: { titulo: "Pichichi 3ª División", temporada: "2026/27", jugador: "lucho", detalle: "15 goles" }
    ]
  },

  /* ---------- NAVIDAD ----------
     Entre estas fechas (incluidas) la web se viste de Navidad sola, y al día
     siguiente de "hasta" vuelve sola a la normal. Para verla antes: añade ?navidad=1 a la URL. */
  navidad: {
    desde: "2026-12-11",
    hasta: "2027-01-06",
    mensaje: "Feliz Navidad, afición fimosista. Líderes e invictos… y el mejor regalo: seguir sumando en 2027. ¡Vamos, Fimosis!"
  },

  /* ---------- TIENDA ----------
     precio / precioPersonalizacion: número en euros o null ("precio por confirmar").
     whatsapp: número con prefijo, solo cifras (ej: "34600111222"). email: alternativa.
     espalda: base de las fotos de la espalda (880x1040). Hacen falta 4 versiones:
       -original.jpg (con su texto), -sin-nombre.jpg, -sin-numero.jpg y .jpg (sin nada).
     texto: dónde va el centro de la línea base del nombre y del número, en píxeles de esa foto.
     Si no hay ni whatsapp ni email, el botón de pedir sale como "Pedidos muy pronto". */
  tienda: {
    activo: true,
    // Tienda oficial del proveedor: se muestra dentro de la página de tienda.
    // Si está vacía, vuelve el sistema de pedido propio (tallas + WhatsApp/email).
    zentral: "https://zentralsports.com/producto/atletico-fimosis/",
    precio: null,
    precioPersonalizacion: null,
    whatsapp: "",
    email: "",
    maxLetras: 12,
    tallas: {
      "Niños": ["4 años", "6 años", "8 años", "10 años", "12 años", "14 años"],
      "Adultos": ["S", "M", "L", "XL", "XXL"]
    },
    productos: [
      { id: "verde", nombre: "Camiseta 1ª equipación", detalle: "Rayas verdes y negras · Temporada 2026/27", foto: "assets/img/club/equipacion.jpg", estilo: "verde", espalda: "assets/img/club/espalda-jugador", texto: { nombre: [423, 200], numero: [425, 445], contorno: true } },
      { id: "roja",  nombre: "Camiseta de portero",    detalle: "Roja · Temporada 2026/27",                foto: "assets/img/club/equipacion-portero.jpg", estilo: "roja", espalda: "assets/img/club/espalda-portero", texto: { nombre: [420, 200], numero: [433, 445], contorno: false } }
    ]
  },

  // Próximo partido. Si es null, la web usa el primer partido sin resultado del calendario.
  proximo: null,
  // Ejemplo:
  // proximo: { rival: "Fernando FC", fecha: "2026-12-20T18:00", campo: "Pabellón X", local: true },

  /* ---------- PLANTILLA ----------
     dorsal: número o null
     posicion: "Portero" | "Cierre" | "Ala" | "Pívot" | "Míster" | ""
     celebracion: póster de celebración de gol (sale dentro del perfil)
     video: vídeo de presentación (sustituye a la foto en la ficha). "" = sin vídeo
     stats: pj = partidos jugados, goles, asist. null = sin dato
     (los goles "en vídeo" se calculan solos a partir de los clips) */
  jugadores: [
    { id: "alex", nombre: "Alex", apellido: "Fernández", dorsal: 26, posicion: "", apodo: "", video: "assets/video/presentacion/alex.mp4", foto: "assets/img/players/alex.jpg", celebracion: "assets/img/players/alex.jpg", cara: "assets/img/faces/alex.jpg", copaFacil: "Alejandro Fernández Arráez", stats: {pj: null, goles: null, asist: null} },
    { id: "brayan", nombre: "Brayan", apellido: "Venegas", dorsal: 23, posicion: "", apodo: "", video: "assets/video/presentacion/brayan.mp4", foto: "assets/img/players/brayan.jpg", celebracion: "assets/img/players/brayan.jpg", cara: "assets/img/faces/brayan.jpg", copaFacil: "Brayan Andrés Venegas Nilo", stats: {pj: null, goles: null, asist: null} },
    { id: "fabregas", nombre: "Álvaro", apellido: "Fábregas", dorsal: 8, posicion: "", apodo: "Fábregas", video: "", foto: "assets/img/players/fabregas.jpg", celebracion: "assets/img/players/fabregas.jpg", cara: "assets/img/faces/fabregas.jpg", copaFacil: "Álvaro Fábregas Fernández-Montesinos", stats: {pj: null, goles: null, asist: null} },
    { id: "jose", nombre: "José", apellido: "Cano", dorsal: 7, posicion: "", apodo: "", video: "assets/video/presentacion/jose.mp4", foto: "assets/img/players/jose.jpg", celebracion: "assets/img/players/jose.jpg", cara: "assets/img/faces/jose.jpg", copaFacil: "José Antonio Cano Azor", stats: {pj: null, goles: null, asist: null} },
    { id: "joseq", nombre: "JoseQ", apellido: "Quiñones", dorsal: 10, posicion: "", apodo: "Joseqt", video: "", foto: "assets/img/players/joseq.jpg", celebracion: "assets/img/players/joseq.jpg", cara: "assets/img/faces/joseq.jpg", copaFacil: "Jose Quiñones Torres", stats: {pj: null, goles: null, asist: null} },
    { id: "lino", nombre: "Lino", apellido: "Ferrer", dorsal: 12, posicion: "", apodo: "Linofer", video: "assets/video/presentacion/lino.mp4", foto: "assets/img/players/lino.jpg", celebracion: "assets/img/players/lino.jpg", cara: "assets/img/faces/lino.jpg", extra: "assets/img/players/lino-gta.jpg", copaFacil: "Lino Ferrer del Aguila", stats: {pj: null, goles: null, asist: null} },
    { id: "lucho", nombre: "Lucho", apellido: "Bárbaro", dorsal: 11, posicion: "", apodo: "", video: "assets/video/presentacion/lucho.mp4", foto: "assets/img/players/lucho.jpg", celebracion: "assets/img/players/lucho.jpg", cara: "assets/img/faces/lucho.jpg", copaFacil: "Lucio Bárbaro", stats: {pj: null, goles: null, asist: null} },
    { id: "maza", nombre: "Ángel", apellido: "Maza", dorsal: 13, posicion: "Portero", apodo: "Maza", video: "", foto: "assets/img/players/maza.jpg", celebracion: "assets/img/players/maza.jpg", cara: "assets/img/faces/maza.jpg", copaFacil: "", stats: {pj: null, goles: null, asist: null} },
    { id: "pablo", nombre: "Pablo", apellido: "Hernández", dorsal: 6, posicion: "", apodo: "", video: "assets/video/presentacion/pablo.mp4", foto: "assets/img/players/pablo.jpg", celebracion: "assets/img/players/pablo.jpg", cara: "assets/img/faces/pablo.jpg", copaFacil: "pablo hernández muñoz", stats: {pj: null, goles: null, asist: null} },
    { id: "paco", nombre: "Paco", apellido: "Álvarez", dorsal: 21, posicion: "", apodo: "Bongonda", video: "assets/video/presentacion/paco.mp4", foto: "assets/img/players/paco.jpg", celebracion: "assets/img/players/paco.jpg", cara: "assets/img/faces/paco.jpg", copaFacil: "Francisco Álvarez Nievas", stats: {pj: null, goles: null, asist: null} },
    { id: "pedro", nombre: "Pedro", apellido: "Rodríguez", dorsal: 88, posicion: "", apodo: "Mr Escondido", video: "", foto: "assets/img/players/pedro.jpg", celebracion: "assets/img/players/pedro.jpg", cara: "assets/img/faces/pedro.jpg", copaFacil: "Pedro Rodríguez Miranda", stats: {pj: null, goles: null, asist: null} },
    { id: "sergio", nombre: "Sergio", apellido: "Conde", dorsal: 5, posicion: "", apodo: "Sergy", video: "assets/video/presentacion/sergio.mp4", foto: "assets/img/players/sergio.jpg", celebracion: "assets/img/players/sergio.jpg", cara: "assets/img/faces/sergio.jpg", extra: "assets/img/players/sergio-gta.jpg", copaFacil: "Sergio Conde Sánchez", stats: {pj: null, goles: null, asist: null} }
  ],

  cuerpoTecnico: [
    { id: "mister", nombre: "El Míster", cargo: "Entrenador", foto: "assets/img/players/mister.jpg", cara: "assets/img/faces/mister.jpg" }
  ],

  /* ---------- PARTIDOS ----------
     Calendario de GRX League · 3ª División (1ª vuelta), sacado de Copa Fácil.
     Resultados y goleadores comprobados partido a partido contra la clasificación.
     fecha: "2026-12-20T18:00" cuando se sepa. nota: texto aclaratorio opcional.
     golesFimo / golesRival: número o null (null = resultado por confirmar)
     goleadores: ids de jugadores, uno por gol (se repite si marcó varios)
     alineacion: ids de jugadores titulares (opcional) */
  partidos: [
    { id: "j1-canovas", jornada: 1, fecha: "", rival: "Cánovas", local: true, golesFimo: 4, golesRival: 1, goleadores: ["lucho","lucho","brayan","joseq"], alineacion: [], cronica: "" },
    { id: "j2-payo-vallecano", jornada: 2, fecha: "", rival: "Payo Vallecano", local: false, golesFimo: 6, golesRival: 1, goleadores: ["lucho","lucho","lucho","pablo","pablo","brayan"], alineacion: [], cronica: "" },
    { id: "j3-macarrillas", jornada: 3, fecha: "", rival: "Macarrillas", local: true, golesFimo: 4, golesRival: 2, goleadores: ["lucho","pablo","lino","fabregas"], alineacion: [], cronica: "" },
    { id: "j4-pena-alhambra", jornada: 4, fecha: "", rival: "Peña Alhambra", local: false, golesFimo: 2, golesRival: 2, goleadores: ["jose","pablo"], alineacion: [], cronica: "", nota: "Copa Fácil da 1 punto extra a Peña Alhambra en este partido." },
    { id: "j5-cabalas", jornada: 5, fecha: "", rival: "Cábalas FC", local: true, golesFimo: 3, golesRival: 0, goleadores: [], alineacion: [], cronica: "", nota: "Los 3 goles constan como goles en propia puerta de Cábalas FC." },
    { id: "j6-cisneros", jornada: 6, fecha: "", rival: "Atlético Cisneros", local: true, golesFimo: 9, golesRival: 1, goleadores: ["lucho","lucho","lucho","lucho","lucho","brayan","brayan","lino","pedro"], alineacion: [], cronica: "" },
    { id: "j7-tronchamulas", jornada: 7, fecha: "", rival: "Tronchamulas", local: false, golesFimo: 16, golesRival: 0, goleadores: ["lucho","lucho","lucho","lucho","pablo","pablo","pablo","pablo","paco","paco","paco","alex","brayan","jose","lino","sergio"], alineacion: [], cronica: "" },
    { id: "j8-tuercebotas", jornada: 8, fecha: "", rival: "Tuercebotas FC", local: true, golesFimo: 12, golesRival: 4, goleadores: ["lino","lino","lino","brayan","brayan","paco","paco","jose","jose","fabregas","fabregas","pedro"], alineacion: [], cronica: "" },
    { id: "j9-fernando", jornada: 9, fecha: "2026-12-16T22:00", campo: "Fuente Nueva", rival: "Fernando FC", local: false, golesFimo: 1, golesRival: 1, goleadores: ["lucho"], alineacion: [], cronica: "", nota: "Copa Fácil da 1 punto extra a Fernando FC en este partido." }
  ],

  // Clasificación de la liga. Deja [] si aún no la tienes.
  clasificacion: [],
  // Ejemplo: { equipo: "Atlético Fimosis", pj: 3, g: 2, e: 1, p: 0, gf: 10, gc: 4, pts: 7 },

  /* ---------- FIMO TV ----------
     tipo: "gol" | "parada" | "jugada" | "palo" | "desastre" | "polemica" */
  clips: [
    { id: "clip01", titulo: "Gol de Fábregas (2)", tipo: "gol",      jugadores: ["fabregas"], partido: null },
    { id: "clip02", titulo: "Atajadón de Maza",       tipo: "parada",   jugadores: ["maza"],   partido: null },
    { id: "clip03", titulo: "Bien, JoseQ",            tipo: "jugada",   jugadores: ["joseq"],    partido: null },
    { id: "clip04", titulo: "Cañito a Álvaro",        tipo: "jugada",   jugadores: [],           partido: null },
    { id: "clip05", titulo: "De un lado a otro y tiro", tipo: "jugada", jugadores: [],           partido: null },
    { id: "clip06", titulo: "El verdadero palo de Lucho", tipo: "palo", jugadores: ["lucho"],    partido: null },
    { id: "clip07", titulo: "Falta y caño de Pablo",  tipo: "jugada",   jugadores: ["pablo"],    partido: null },
    { id: "clip08", titulo: "Gol de Fábregas",     tipo: "gol",      jugadores: ["fabregas"], partido: null },
    { id: "clip09", titulo: "Gol de José",           tipo: "gol",      jugadores: ["jose"],     partido: null },
    { id: "clip10", titulo: "Gol de José a Peña Alhambra",            tipo: "gol",      jugadores: ["jose"],     partido: "j4-pena-alhambra" },
    { id: "clip11", titulo: "Gol de Pablo a Peña Alhambra",           tipo: "gol",      jugadores: ["pablo"],    partido: "j4-pena-alhambra" },
    { id: "clip12", titulo: "Gol de Paco",            tipo: "gol",      jugadores: ["paco"],     partido: null },
    { id: "clip13", titulo: "El gol anulado",         tipo: "polemica", jugadores: [],           partido: null },
    { id: "clip14", titulo: "La volea de Zidane (versión Pablo Carre)", tipo: "jugada", jugadores: [], partido: null },
    { id: "clip15", titulo: "Mi padre me hace unas croquetas", tipo: "jugada", jugadores: [],    partido: null },
    { id: "clip16", titulo: "Palo de Paco (Bongonda)",           tipo: "palo",     jugadores: ["paco"],     partido: null },
    { id: "clip17", titulo: "Recuperación y tiro",    tipo: "jugada",   jugadores: [],           partido: null },
    { id: "clip18", titulo: "Salida de balón de cara", tipo: "jugada",  jugadores: [],           partido: null },
    { id: "clip19", titulo: "Salida fallida y parada de Pedro", tipo: "parada", jugadores: ["pedro"], partido: null },
    { id: "clip20", titulo: "Salida fallida",         tipo: "desastre", jugadores: [],           partido: null },
    { id: "clip21", titulo: "Jugada de José Cano",    tipo: "jugada",   jugadores: ["jose"],     partido: null },
    { id: "clip22", titulo: "Gol de Lucho a Cisneros (1)", tipo: "gol", jugadores: ["lucho"], partido: "j6-cisneros" },
    { id: "clip23", titulo: "Gol de Lucho a Cisneros (2)", tipo: "gol", jugadores: ["lucho"], partido: "j6-cisneros" },
    { id: "clip24", titulo: "Gol de Lucho a Cisneros (3)", tipo: "gol", jugadores: ["lucho"], partido: "j6-cisneros" },
    { id: "clip25", titulo: "Gol de Lucho a Cisneros (4)", tipo: "gol", jugadores: ["lucho"], partido: "j6-cisneros" },
    { id: "clip26", titulo: "Gol de Brayan a Cisneros", tipo: "gol", jugadores: ["brayan"], partido: "j6-cisneros" },
    { id: "clip27", titulo: "Gol de Brayan a Cisneros (2)", tipo: "gol", jugadores: ["brayan"], partido: "j6-cisneros" },
    { id: "clip28", titulo: "Gol de Lino a Cisneros", tipo: "gol", jugadores: ["lino"], partido: "j6-cisneros" },
    { id: "clip29", titulo: "Gol de Pedro a Cisneros", tipo: "gol", jugadores: ["pedro"], partido: "j6-cisneros" },
    { id: "clip30", titulo: "Agresión a Paco", tipo: "polemica", jugadores: ["paco"], partido: "j6-cisneros" },
    { id: "clip31", titulo: "Gol de Lucho a Fernando FC", tipo: "gol", jugadores: ["lucho"], partido: "j9-fernando" }
  ]
};

/* ==========================================================
   AQUÍ PERSONALIZAS TODO. No necesitas tocar los otros archivos.
   Cuidado de no borrar las comillas ni las comas.
   ========================================================== */

const CONFIG = {
  anio: 2026,
  paraQuien: "mi amor",          // su nombre o apodo
  firma: "Quien te quiere mucho", // tu nombre o apodo
  unoPorDia: false,              // true = solo puede abrir UN regalo nuevo cada día
  fechaDePrueba: ""              // para probar: "2026-12-25". DÉJALO VACÍO antes de publicar
};

// Una carta por día. "especial: true" la pinta en dorado cuando se desbloquea.
const CARTAS = [
  { dia: 1, icono: "✨", especial: true, titulo: "Quise hacer este mes especial",
    texto: "Hoy empieza diciembre y quise que este mes se sintiera distinto. No tenía que haber un motivo enorme: tú ya eres motivo suficiente.\n\nCada día te va a esperar algo pequeño aquí. Ábrelo cuando quieras, a tu ritmo, y cada vez que lo hagas se va a encender una lucecita en este cielo. Quiero verlo lleno contigo." },
  { dia: 2, icono: "🌷", titulo: "Lo que me gusta de ti",
    texto: "Me gusta tu forma de ser, incluso en esas cosas que quizá tú ni notas. Cómo hablas cuando algo te emociona, cómo te ríes, cómo haces que un día cualquiera se sienta menos cualquiera." },
  { dia: 3, icono: "☕", titulo: "Las cosas sencillas",
    texto: "No siempre se necesita un gran plan. Un café, una caminata, una conversación que se alarga. Contigo lo sencillo me parece suficiente, y ojalá nos queden muchos ratos así." },
  { dia: 4, icono: "🌙", titulo: "Antes de dormir",
    texto: "Si hoy fue un día pesado, descansa. Lo hiciste lo mejor que pudiste y eso vale. Y si fue un buen día, qué lindo: guárdalo. En cualquiera de los dos, me gustaría que me lo cuentes." },
  { dia: 5, icono: "💪", titulo: "Creo en ti",
    texto: "Por si hoy se te olvida: eres capaz de mucho más de lo que a veces crees. Me gusta verte avanzar, y quiero estar cerca para celebrar cada cosa que logres." },
  { dia: 6, icono: "🎉", especial: true, titulo: "¡Que viva Quito!",
    texto: "Hoy la ciudad está de fiesta: chivas, música, cuarenta y mucha bulla. Y yo pensando en lo bonito que es compartir esta ciudad contigo.\n\nQuito tiene mil rincones y todavía me quedan ganas de descubrir muchos a tu lado. ¡Felices fiestas!" },
  { dia: 7, icono: "📸", titulo: "Las fotos que faltan",
    texto: "Todavía no tenemos fotos juntos, y no me parece triste. Me parece que tenemos todo un álbum en blanco por delante. Mientras tanto, guardo en la memoria cada momento contigo." },
  { dia: 8, icono: "😊", titulo: "Tu sonrisa",
    texto: "Tu sonrisa tiene algo especial: me cambia el ánimo sin pedir permiso. Si hoy te saqué una con esta carta, ya valió la pena." },
  { dia: 9, icono: "🎵", titulo: "Una canción para hoy",
    texto: "Hoy te dejo una tarea bonita: piensa en una canción que te recuerde a nosotros y mándamela. Quiero saber cuál suena en tu cabeza." },
  { dia: 10, icono: "🤝", titulo: "En equipo",
    texto: "Me gusta pensar en nosotros como un equipo. No siempre vamos a estar de acuerdo, pero quiero que sepas que estoy de tu lado." },
  { dia: 11, icono: "🌻", titulo: "Gracias",
    texto: "Gracias por tu tiempo, por tu paciencia y por esos detalles que a veces no te agradezco en el momento. Sí los veo. Y me importan." },
  { dia: 12, icono: "🗺️", titulo: "Lugares por conocer",
    texto: "Hay lugares que no conozco y que me imagino mejor contigo. No necesito saber cuándo ni cómo; me basta con la idea de seguir sumando caminos juntos." },
  { dia: 13, icono: "🫂", titulo: "Un abrazo guardado",
    texto: "Esta carta vale por un abrazo apretado, de esos en los que uno se queda un ratito más. Cóbramelo cuando me veas." },
  { dia: 14, icono: "🌧️", titulo: "También en los días grises",
    texto: "Me gustas en los días buenos, pero quiero acompañarte también cuando no tengas ganas de nada. No hace falta que estés bien siempre para estar conmigo." },
  { dia: 15, icono: "🌓", titulo: "Mitad del mes",
    texto: "Ya vamos por la mitad y el cielo se va llenando. Así me pasa contigo: de a poquito, un día a la vez, te fuiste quedando en todo." },
  { dia: 16, icono: "😄", titulo: "Nuestras risas",
    texto: "De mis cosas favoritas: cuando nos reímos de algo que nadie más entendería. Ojalá sigamos juntando chistes que solo sean nuestros." },
  { dia: 17, icono: "🌱", titulo: "Creciendo",
    texto: "No somos perfectos y está bien. Lo que me gusta es que podemos aprender, mejorar y entendernos un poco más cada vez. Yo quiero poner de mi parte." },
  { dia: 18, icono: "💭", titulo: "Pienso en ti",
    texto: "En algún momento del día, casi sin darme cuenta, apareces en mi cabeza. A veces por una canción, a veces por nada. Hoy quería que lo supieras." },
  { dia: 19, icono: "⏳", titulo: "Víspera",
    texto: "Mañana es un día nuestro. Hoy solo quería decirte que repetiría muchas veces el camino que nos trajo hasta aquí." },
  { dia: 20, icono: "💞", especial: true, titulo: "Un mes más, y ya son muchos",
    texto: "Hoy cumplimos un mes más. Ya son muchos, y cada uno trajo algo: risas, aprendizajes, alguno que otro enredo y muchas razones para seguir.\n\nGracias por cada mes. Me hace feliz seguir contando a tu lado. Feliz día para nosotros." },
  { dia: 21, icono: "🕯️", titulo: "Tu luz",
    texto: "En diciembre todo se llena de luces, pero hay personas que iluminan sin proponérselo. Para mí, tú eres una de ellas." },
  { dia: 22, icono: "🎯", titulo: "Tus sueños",
    texto: "Quiero conocer tus sueños, los grandes y los que te da un poco de pena decir en voz alta. Cuéntame uno. Prometo escucharlo con calma." },
  { dia: 23, icono: "🍪", titulo: "Cuídate",
    texto: "Entre tanto apuro de diciembre, no te olvides de ti: come rico, descansa y date un gusto. Quiero verte bien." },
  { dia: 24, icono: "🌟", titulo: "Nochebuena",
    texto: "Esta noche, estés donde estés, ojalá te sientas querida. Que haya calma, comida rica y gente que te haga bien. Yo te mando un abrazo enorme." },
  { dia: 25, icono: "🎄", especial: true, titulo: "Feliz Navidad",
    texto: "Hoy te deseo lo mejor, de corazón. Salud para ti y los tuyos, tranquilidad, alegrías y que se te vayan cumpliendo esas cosas que anhelas.\n\nSi pudiera envolver un regalo, sería ese: que seas muy feliz. Feliz Navidad." },
  { dia: 26, icono: "🧩", titulo: "Encajar",
    texto: "No somos iguales, y qué bueno. Entre tus cosas y las mías hemos ido armando algo que no se parece a nada más." },
  { dia: 27, icono: "🔭", titulo: "Mirando adelante",
    texto: "No sé exactamente qué viene, y no hace falta saberlo todo. Cuando imagino lo que sigue, me gusta que aparezcas ahí." },
  { dia: 28, icono: "😇", titulo: "No es inocentada",
    texto: "Hoy es día de bromas, pero esto va en serio: me encantas. Así, sin truco." },
  { dia: 29, icono: "📖", titulo: "Nuestra historia",
    texto: "Si nuestra historia fuera un libro, no me saltaría ni los capítulos difíciles, porque también nos trajeron hasta esta página. Y quiero seguir leyendo contigo." },
  { dia: 30, icono: "💌", titulo: "Casi, casi",
    texto: "Queda una sola luz por encender. Antes de eso, gracias por haber llegado hasta aquí, abriendo cada cartita. Hacerlas pensando en ti fue bonito." },
  { dia: 31, icono: "❤️", especial: true, titulo: "Año viejo",
    texto: "No sé si hoy pasaremos juntos entre monigotes, viudas, uvas y abrazos de medianoche. Lo que sí sé es que quiero tenerte siempre a mi lado.\n\nEste año, a pesar de los conflictos que de vez en cuando tenemos, agradezco que estés junto a mí. Gracias por quedarte, por intentarlo y por quererme.\n\nQue el año que llega nos encuentre con ganas de seguir eligiéndonos. Feliz año." }
];

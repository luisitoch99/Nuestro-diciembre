(function () {
  const $ = (id) => document.getElementById(id);
  const SVG = "http://www.w3.org/2000/svg";
  const prueba = CONFIG.fechaDePrueba;
  // El modo prueba guarda aparte, para no marcar nada como abierto de verdad.
  const CLAVE = "diciembre-" + CONFIG.anio + (prueba ? "-prueba-" + prueba : "");

  // Fecha de hoy en hora de Ecuador, como "2026-12-01"
  function hoy() {
    if (prueba) return prueba;
    const partes = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date()).forEach((p) => (partes[p.type] = p.value));
    return partes.year + "-" + partes.month + "-" + partes.day;
  }
  const fechaDe = (dia) => CONFIG.anio + "-12-" + String(dia).padStart(2, "0");

  // abiertas = { "1": "2026-12-01", ... }  (día de la carta : cuándo se abrió)
  let memoria = {};
  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || memoria; } catch (e) { return memoria; }
  }
  function guardar(abiertas) {
    memoria = abiertas;
    try { localStorage.setItem(CLAVE, JSON.stringify(abiertas)); } catch (e) { /* modo privado */ }
  }

  let temporizador;
  function avisar(mensaje) {
    const a = $("aviso");
    a.textContent = mensaje;
    a.classList.add("visible");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => a.classList.remove("visible"), 2800);
  }

  function abrir(carta) {
    const abiertas = leer();
    const ahora = hoy();
    if (fechaDe(carta.dia) > ahora) {
      avisar("Todavía no. Esta se abre el " + carta.dia + " de diciembre 🔒");
      return;
    }
    if (!abiertas[carta.dia]) {
      if (CONFIG.unoPorDia && Object.values(abiertas).includes(ahora)) {
        avisar("Ya abriste tu regalo de hoy. Vuelve mañana 💛");
        return;
      }
      abiertas[carta.dia] = ahora;
      guardar(abiertas);
      pintar();
    }
    $("icono").textContent = carta.icono;
    $("fecha").textContent = carta.dia + " de diciembre, para " + CONFIG.paraQuien;
    $("titulo").textContent = carta.titulo;
    $("texto").textContent = carta.texto;
    $("firma").textContent = CONFIG.firma;
    $("carta").showModal();
    $("carta").scrollTop = 0;
  }

  // 31 puntos repartidos de forma pareja sobre un corazón
  function puntosCorazon(n) {
    const curva = [];
    for (let i = 0; i <= 600; i++) {
      const t = (i / 600) * 2 * Math.PI;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      curva.push([170 + x * 10, 132 - y * 9.4]);
    }
    const largo = [0];
    for (let i = 1; i < curva.length; i++) {
      largo.push(largo[i - 1] + Math.hypot(curva[i][0] - curva[i - 1][0], curva[i][1] - curva[i - 1][1]));
    }
    const total = largo[largo.length - 1];
    return Array.from({ length: n }, (_, k) => curva[largo.findIndex((l) => l >= (total * k) / n)]);
  }
  const PUNTOS = puntosCorazon(CARTAS.length);

  function figura(tipo, atributos, texto) {
    const el = document.createElementNS(SVG, tipo);
    for (const k in atributos) el.setAttribute(k, atributos[k]);
    if (texto !== undefined) el.textContent = texto;
    $("cielo").appendChild(el);
  }

  function pintarCielo(abiertas) {
    $("cielo").replaceChildren();
    const encendida = (i) => Boolean(abiertas[CARTAS[i].dia]);
    PUNTOS.forEach((p, i) => {
      const j = (i + 1) % PUNTOS.length;
      if (encendida(i) && encendida(j)) {
        figura("line", { x1: p[0], y1: p[1], x2: PUNTOS[j][0], y2: PUNTOS[j][1], class: "hilo" });
      }
    });
    PUNTOS.forEach((p, i) => {
      figura("circle", {
        cx: p[0], cy: p[1], r: CARTAS[i].especial ? 5.5 : 3.8,
        class: "estrella" + (encendida(i) ? " encendida" : "")
      });
    });
    const n = CARTAS.filter((_, i) => encendida(i)).length;
    figura("text", { x: 170, y: 134, class: "centro" }, n === CARTAS.length ? "❤" : n);
    figura("text", { x: 170, y: 158, class: "centro-sub" },
      n === CARTAS.length ? "completo" : (n === 1 ? "luz encendida" : "luces encendidas"));
    $("cielo").setAttribute("aria-label", n + " de " + CARTAS.length + " luces encendidas");
  }

  function pintar() {
    const abiertas = leer();
    const ahora = hoy();
    const rejilla = $("calendario");
    const enfocado = document.activeElement && document.activeElement.dataset.dia;
    rejilla.replaceChildren();

    // Huecos antes del 1 (semana que empieza en lunes)
    const huecos = (new Date(CONFIG.anio, 11, 1).getDay() + 6) % 7;
    for (let i = 0; i < huecos; i++) rejilla.appendChild(document.createElement("span"));

    let pendientes = 0;
    CARTAS.forEach((carta) => {
      const disponible = fechaDe(carta.dia) <= ahora;
      const estado = abiertas[carta.dia] ? "abierto" : disponible ? "listo" : "cerrado";
      if (estado === "listo") pendientes++;

      const b = document.createElement("button");
      b.type = "button";
      b.dataset.dia = carta.dia;
      b.className = "dia " + estado +
        (carta.especial && disponible ? " especial" : "") +
        (fechaDe(carta.dia) === ahora ? " hoy" : "");
      const numero = document.createElement("span");
      numero.textContent = carta.dia;
      const marca = document.createElement("small");
      marca.textContent = estado === "abierto" ? carta.icono : estado === "listo" ? "🎁" : "🔒";
      b.append(numero, marca);
      b.setAttribute("aria-label", carta.dia + " de diciembre, " +
        { abierto: "abierto", listo: "sin abrir", cerrado: "bloqueado" }[estado]);
      b.addEventListener("click", () => abrir(carta));
      rejilla.appendChild(b);
      if (enfocado == carta.dia) b.focus();
    });

    pintarCielo(abiertas);

    if (ahora < fechaDe(1)) {
      const faltan = Math.round((Date.parse(fechaDe(1)) - Date.parse(ahora)) / 864e5);
      $("contador").textContent = faltan === 1 ? "Mañana se abre la primera carta." : "Faltan " + faltan + " días para la primera carta.";
    } else if (pendientes) {
      $("contador").textContent = pendientes === 1 ? "Tienes 1 regalo sin abrir 🎁" : "Tienes " + pendientes + " regalos sin abrir 🎁";
    } else {
      $("contador").textContent = ahora < fechaDe(31) ? "Estás al día. Mañana hay otra sorpresa." : "Ya encendiste todo tu diciembre.";
    }
  }

  $("saludo").textContent = "Para " + CONFIG.paraQuien + ": una cartita cada día.";
  if (prueba) {
    $("prueba").hidden = false;
    $("prueba").textContent = "Modo prueba: como si fuera " + prueba;
  }
  $("cerrar").addEventListener("click", () => $("carta").close());

  // Si la página queda abierta pasada la medianoche, se actualiza sola
  let ultimoDia = hoy();
  function revisar() {
    if (hoy() !== ultimoDia) { ultimoDia = hoy(); pintar(); }
  }
  setInterval(revisar, 20000);
  document.addEventListener("visibilitychange", revisar);

  pintar();
})();

(function () {
  const $ = (id) => document.getElementById(id);
  const SVG = "http://www.w3.org/2000/svg";
  const prueba = CONFIG.fechaDePrueba;
   // El progreso se guarda en cada celular. El modo prueba guarda aparte.
  const BASE = "diciembre-" + CONFIG.anio + (prueba ? "-prueba-" + prueba : "");
  const clave = () => BASE;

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
    try { return JSON.parse(localStorage.getItem(clave())) || {}; } catch (e) { return memoria; }
    
  }
  function guardar(abiertas) {
    memoria = abiertas;
    try { localStorage.setItem(clave(), JSON.stringify(abiertas)); } catch (e) { /* modo privado */ }
  }

  let temporizador;
  function avisar(mensaje) {
    const a = $("aviso");
    a.textContent = mensaje;
    a.classList.add("visible");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => a.classList.remove("visible"), 2800);
  }

  // ---------- piezas para armar pantallas ----------
  function crear(tipo, clase, texto) {
    const el = document.createElement(tipo);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    if (tipo === "button") el.type = "button";
    return el;
  }
  const dialogo = $("carta");
  const zona = crear("div", "juego");
  const responder = crear("button", "responder", "Responderle por WhatsApp 💬");
  dialogo.prepend(zona);
  dialogo.insertBefore(responder, $("cerrar"));
  const PARTES = ["icono", "fecha", "titulo", "texto", "firma"];

  let relojes = [];
  const luego = (f, ms) => relojes.push(setTimeout(f, ms));
  function limpiar() { relojes.forEach(clearTimeout); relojes = []; }

  // ---------- los 5 juegos ----------
  // Evita que al mantener el dedo se seleccione texto o salga el menú de copiar
  function sinSeleccion(el) {
    el.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("selectstart", (e) => e.preventDefault());
  }
  const JUEGOS = {
    caja(area, pista, ganar) {
      pista.textContent = "Toca la caja 5 veces para romper la envoltura";
      const b = crear("button", "caja", "🎁");
      let n = 0;
      b.onclick = () => {
        if (n >= 5) return;
        n++;
        b.style.fontSize = 5 + n * 0.7 + "rem";
        b.classList.remove("sacudir");
        void b.offsetWidth;
        b.classList.add("sacudir");
        pista.textContent = n < 5 ? "¡Otra vez! Faltan " + (5 - n) : "¡Se abrió!";
        if (n === 5) { b.textContent = "💥"; luego(ganar, 600); }
      };
      area.append(b);
    },

    rascar(area, pista, ganar) {
      pista.textContent = "Raspa con el dedo para descubrirlo";
      const marco = crear("div", "rasca");
      const lienzo = crear("canvas");
      lienzo.width = 260; lienzo.height = 180;
      marco.append(crear("span", "", "💝"), lienzo);
      area.append(marco);
      const c = lienzo.getContext("2d", { willReadFrequently: true });
      sinSeleccion(marco);
      c.fillStyle = "#c9a45c"; c.fillRect(0, 0, 260, 180);
      c.fillStyle = "#2b2540"; c.font = "600 20px sans-serif"; c.textAlign = "center";
      c.fillText("Raspa aquí ✨", 130, 96);
      c.globalCompositeOperation = "destination-out";
      let raspando = false, listo = false, anterior = null;
      function revisarRaspado() {
        const px = c.getImageData(0, 0, 260, 180).data;
        let vacios = 0, total = 0;
        for (let i = 3; i < px.length; i += 64) { total++; if (px[i] === 0) vacios++; }
        if (vacios / total > 0.45) { listo = true; lienzo.style.opacity = 0; luego(ganar, 900); }
      }
      function raspar(e) {
        if (!raspando || listo) return;
        const r = lienzo.getBoundingClientRect();
        const x = (e.clientX - r.left) * 260 / r.width;
        const y = (e.clientY - r.top) * 180 / r.height;
        // Une cada punto con el anterior para que no queden huecos al raspar rápido
        c.lineWidth = 48; c.lineCap = "round";
        c.beginPath();
        c.moveTo(...(anterior || [x, y]));
        c.lineTo(x + 0.1, y);
        c.stroke();
        anterior = [x, y];
        revisarRaspado();
      }
      lienzo.onpointerdown = (e) => {
        e.preventDefault();
        raspando = true; anterior = null;
        lienzo.setPointerCapture(e.pointerId);
        raspar(e);
      };
      lienzo.onpointermove = raspar;
      lienzo.onpointerup = lienzo.onpointercancel = () => (raspando = false);
    },

    atrapar(area, pista, ganar) {
      pista.textContent = "Atrapa mi corazón 5 veces";
      const campo = crear("div", "campo");
      const b = crear("button", "corredor", "💖");
      let n = 0;
      function mover() {
        b.style.left = Math.random() * 78 + "%";
        b.style.top = Math.random() * 72 + "%";
      }
      function huir() { if (n < 5) { mover(); luego(huir, 1100); } }
      function tocar() {
        if (n >= 5) return;
        n++;
        pista.textContent = n < 5 ? "Llevas " + n + " de 5" : "¡Es todo tuyo!";
        if (n < 5) mover(); else luego(ganar, 700);
      }
      // Cuenta apenas se toca; "detail 0" es el teclado
      b.onpointerdown = (e) => { e.preventDefault(); tocar(); };
      b.onclick = (e) => { if (e.detail === 0) tocar(); };
      sinSeleccion(campo);
      campo.append(b);
      area.append(campo);
      huir();
    },

    memoria(area, pista, ganar) {
      pista.textContent = "Encuentra las 3 parejas";
      const mesa = crear("div", "mesa");
      const fichas = ["💛", "🌹", "⭐", "💛", "🌹", "⭐"].sort(() => Math.random() - 0.5);
      let primera = null, parejas = 0, espera = false;
      fichas.forEach((f) => {
        const b = crear("button", "ficha", "?");
        b.onclick = () => {
          if (espera || b.textContent !== "?") return;
          b.textContent = f;
          if (!primera) { primera = b; return; }
          const a = primera;
          primera = null;
          if (a.textContent === f) {
            if (++parejas === 3) { pista.textContent = "¡Perfecto!"; luego(ganar, 800); }
          } else {
            espera = true;
            luego(() => { a.textContent = b.textContent = "?"; espera = false; }, 800);
          }
        };
        mesa.append(b);
      });
      area.append(mesa);
    },

    mantener(area, pista, ganar) {
      pista.textContent = "Mantén presionado el corazón hasta llenarlo";
      const b = crear("button", "latir", "❤️");
      const barra = crear("progress");
      barra.max = 100; barra.value = 0;
      let apretando = false, listo = false;
      function llenar() {
        if (!apretando || listo) return;
        barra.value += 2;
        b.style.transform = "scale(" + (1 + barra.value / 180) + ")";
        if (barra.value >= 100) { listo = true; pista.textContent = "¡Lleno de amor!"; luego(ganar, 600); }
        else luego(llenar, 50);
      }
      const empezar = () => { if (!apretando && !listo) { apretando = true; llenar(); } };
      const soltar = () => {
        if (listo) return;
        limpiar();
        apretando = false; barra.value = 0; b.style.transform = "";
      };
      b.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId); // sigue contando aunque el dedo se mueva
        empezar();
      };
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = soltar;
      b.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); empezar(); } };
      b.onkeyup = soltar;
      sinSeleccion(b);
      area.append(b, barra);
    }
  };
  // Días especiales con juego fijo; los demás van rotando
  const FIJOS = { 1: "caja", 6: "atrapar", 20: "memoria", 25: "rascar", 31: "mantener" };
  const juegoDe = (dia) => FIJOS[dia] || Object.keys(JUEGOS)[dia % 5];

  function lluvia(icono) {
    for (let i = 0; i < 28; i++) {
      const s = crear("span", "lluvia", [icono, "💛", "✨"][i % 3]);
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDelay = Math.random() * 0.9 + "s";
      dialogo.append(s);
      setTimeout(() => s.remove(), 3600);
    }
  }

  function mostrarCarta(carta) {
    limpiar();
    zona.hidden = true;
    zona.replaceChildren();
    PARTES.forEach((id) => ($(id).hidden = false));
    responder.hidden = false;
    $("icono").textContent = carta.icono;
    $("fecha").textContent = carta.dia + " de diciembre, para " + CONFIG.paraQuien;
    $("titulo").textContent = carta.titulo;
    $("texto").textContent = carta.texto;
    $("firma").textContent = CONFIG.firma;
    responder.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(
      "Abrí el regalo del " + carta.dia + " de diciembre (" + carta.titulo + ") " + carta.icono + " y quiero decirte: "
    ), "_blank");
    dialogo.scrollTop = 0;
  }

  function jugar(carta) {
    limpiar();
    PARTES.forEach((id) => ($(id).hidden = true));
    responder.hidden = true;
    zona.hidden = false;
    const titulo = crear("h2", "", "Regalo del " + carta.dia);
    const pista = crear("p", "pista");
    pista.setAttribute("aria-live", "polite");
    const area = crear("div", "area");
    const saltar = crear("button", "saltar", "Abrir sin jugar");
    saltar.hidden = true;
    zona.replaceChildren(titulo, pista, area, saltar);
    function ganar() {
      const abiertas = leer();
      abiertas[carta.dia] = hoy();
      guardar(abiertas);
      pintar();
      mostrarCarta(carta);
      lluvia(carta.icono);
    }
    saltar.onclick = ganar;
    setTimeout(() => (saltar.hidden = false), 25000);
    JUEGOS[juegoDe(carta.dia)](area, pista, ganar);
  }

  function abrir(carta) {
    const abiertas = leer();
    const ahora = hoy();
    if (fechaDe(carta.dia) > ahora) {
      avisar("Todavía no. Esta se abre el " + carta.dia + " de diciembre 🔒");
      return;
    }
    if (!abiertas[carta.dia] && CONFIG.unoPorDia && Object.values(abiertas).includes(ahora)) {
      avisar("Ya abriste tu regalo de hoy. Vuelve mañana 💛");
      return;
    }
    dialogo.showModal();
    if (abiertas[carta.dia]) mostrarCarta(carta);
    else jugar(carta);
  }
  dialogo.addEventListener("close", () => { limpiar(); zona.replaceChildren(); });

    // ---------- candado: solo para ella ----------
  const limpio = (t) => String(t).toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "");
  const principal = document.querySelector("main");
  const entrada = crear("dialog", "entrada");
  const formulario = crear("form");
  const respuesta = crear("input");
  respuesta.required = true;
  respuesta.autocomplete = "off";
  respuesta.placeholder = "Tu respuesta";
  respuesta.setAttribute("aria-label", CONFIG.pregunta);
  const error = crear("p");
  error.setAttribute("role", "alert");
  error.style.color = "#a8445c";
  error.style.marginBottom = "12px";
  const entrar = crear("button", "", "Abrir mi regalo");
  entrar.type = "submit";
  formulario.append(
    crear("div", "grande", "🔐"), crear("h2", "", "Esto es solo para ti"),
    crear("p", "", CONFIG.pregunta), respuesta, error, entrar
  );
  entrada.append(formulario);
  document.body.append(entrada);

  function saludar() {
    $("saludo").textContent = "Para " + CONFIG.paraQuien + ": una cartita cada día.";
  }
  function revisarCandado() {
    let guardada = "";
    try { guardada = localStorage.getItem(BASE + "-llave") || ""; } catch (e) { /* modo privado */ }
    if (limpio(guardada) === limpio(CONFIG.clave)) return;
    principal.hidden = true;
    entrada.showModal();
  }
  let fallos = 0;
  formulario.onsubmit = (e) => {
    e.preventDefault();
    if (limpio(respuesta.value) !== limpio(CONFIG.clave)) {
      fallos++;
      error.textContent = fallos >= 3 ? CONFIG.ayuda : "Mmm, esa no es. Intenta otra vez.";
      respuesta.value = "";
      return;
    }
    try { localStorage.setItem(BASE + "-llave", respuesta.value); } catch (err) { /* modo privado */ }
    principal.hidden = false;
    entrada.close();
  };
  entrada.addEventListener("cancel", (e) => e.preventDefault());
  entrada.addEventListener("close", () => { if (principal.hidden) entrada.showModal(); });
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

  saludar();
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
  if (!usuario) pedirNombre();
})();

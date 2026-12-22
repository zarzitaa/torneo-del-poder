/* =============================================================================
 * main.js  —  El "director de orquesta": conecta todas las piezas
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - Punto de entrada: este archivo arranca el juego cuando carga la página.
 *   - Bucle de juego (game loop): requestAnimationFrame llama a una función
 *     ~60 veces por segundo. En cada vuelta: leer teclas -> actualizar lógica
 *     -> dibujar. Es el corazón de CUALQUIER juego.
 *   - Delta time (dt): segundos entre un frame y el siguiente.
 *   - Cómo se junta todo:
 *         Controles  ->  Combate (motor.js)  ->  Escenario (Three.js)
 *                               UI (barras de vida, ganador)
 *
 * Orden de carga (ver index.html): personajes -> sprite-artista -> motor ->
 * escenario -> controles -> ui -> main. Cada archivo deja sus clases en
 * `window`, así que acá ya están disponibles.
 * ========================================================================== */

(function iniciar() {
  const contenedor = document.getElementById("lienzo-3d");

  const ui = new UI();
  const controles = new Controles();
  const escenario = new Escenario(contenedor);
  const reloj = new THREE.Clock(); // mide el tiempo para el bucle
  const sonidoGolpe = new Audio("assets/sonidos/golpe.wav");
  const sonidoEspecial = new Audio("assets/sonidos/especial.wav");
  sonidoGolpe.volume = 0.45;
  sonidoEspecial.volume = 0.45;

  function reproducirSonido(sonido) {
    sonido.currentTime = 0;
    sonido.play().catch(() => {}); // si el navegador bloquea el audio, la pelea continúa
  }

  let combate = null;          // la pelea actual (se crea al elegir personajes)
  let escenarioActual = null;  // id del escenario elegido (para la revancha)

  /* ----------------------- empezar una pelea ------------------------------- */
  function comenzarPelea(idA, idB, vsCPU, idEscenario) {
    // 1) creamos dos Personajes a partir de sus fichas (new Personaje)
    const p1 = new Personaje(buscarFicha(idA));
    const p2 = new Personaje(buscarFicha(idB));

    // 2) armamos el Combate (la lógica) y lo mostramos (los gráficos)
    combate = new Combate(p1, p2, vsCPU);
    escenarioActual = idEscenario;
    escenario.ponerEscenario(buscarEscenario(idEscenario)); // el lugar elegido
    escenario.montar(combate);
    ui.construirHUD(combate);
    ui.actualizarHUD(combate);
    ui.mostrarJuego();
    escenario.redimensionar(); // el contenedor recién ahora tiene tamaño visible
  }

  /* --------------------------- el BUCLE del juego -------------------------- */
  function bucle() {
    requestAnimationFrame(bucle); // pedir el próximo frame
    const dt = Math.min(reloj.getDelta(), 0.05); // cap para evitar saltos grandes
    const t = reloj.getElapsedTime();

    if (combate) {
      // --- 0) vaciar los eventos del frame anterior (antes de generar nuevos) ---
      combate.eventos = [];

      // --- 1) ENTRADA: movimiento continuo mientras se aprieta la tecla ---
      const dirA = controles.movimiento("a");
      if (dirA !== 0) combate.mover("a", dirA, dt);
      if (!combate.cpu) {
        const dirB = controles.movimiento("b");
        if (dirB !== 0) combate.mover("b", dirB, dt);
      }

      // --- 2) ENTRADA: acciones de un disparo (golpe / especial) ---
      for (const accion of controles.tomarAcciones()) {
        // en modo CPU ignoramos las teclas del jugador 2
        if (accion.jugador === "b" && combate.cpu) continue;
        if (accion.tipo === "atacar") combate.atacar(accion.jugador);
        if (accion.tipo === "especial") combate.especial(accion.jugador);
        if (accion.tipo === "bloquear") combate.bloquear(accion.jugador);
        if (accion.tipo === "saltar") combate.saltar(accion.jugador);
      }

      // --- 3) LÓGICA: avanzar la simulación un paso ---
      combate.actualizar(dt);

      // --- 4) reaccionar a lo que pasó (eventos) ---
      for (const ev of combate.eventos) procesarEvento(ev);

      // --- 5) DIBUJAR ---
      ui.actualizarHUD(combate);
      escenario.render(combate, t, dt);
    }
  }

  /* --------------------- reaccionar a los eventos ------------------------- */
  function procesarEvento(ev) {
    if (ev.tipo === "golpe") {
      reproducirSonido(sonidoGolpe);
      ui.textoFlotante("-" + ev.dano, ev.quien === "a", false);
      escenario.efectoImpacto(ev.x, 0xffffff);
    }
    if (ev.tipo === "especial") {
      reproducirSonido(sonidoEspecial);
      ui.textoFlotante(ev.nombre + " -" + ev.dano, ev.quien === "a", true);
      const color = ev.quien === "a" ? 0x7fd4ff : 0xff7ab6;
      escenario.efectoImpacto(ev.x, color);
    }
    if (ev.tipo === "ko") {
      // El mismo cartel permite avanzar al próximo round o iniciar una revancha.
      const combateActual = combate;
      setTimeout(() => {
        if (combate !== combateActual) return;
        const continuar = combate.estado === "terminado" ? revancha : siguienteRound;
        ui.mostrarGanador(combate, continuar, volverAlMenu);
      }, 700);
    }
  }

  function siguienteRound() {
    combate.siguienteRound();
    ui.actualizarHUD(combate);
    ui.mostrarJuego();
  }

  function revancha() {
    // Una revancha comienza una serie nueva con los mismos personajes.
    const idA = combate.a.personaje.id;
    const idB = combate.b.personaje.id;
    const vsCPU = combate.cpu;
    comenzarPelea(idA, idB, vsCPU, escenarioActual);
  }

  function volverAlMenu() {
    combate = null;
    ui.mostrarSeleccion();
  }

  /* ------------------------------- arrancar -------------------------------- */
  ui.construirSeleccion(ROSTER, comenzarPelea);
  bucle();
})();

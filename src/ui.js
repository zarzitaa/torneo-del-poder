/* =============================================================================
 * ui.js  —  Interfaz: pantalla de selección + barras de vida (HUD)
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - DOM: el árbol de elementos HTML. Con JS creamos y modificamos elementos
 *     (document.createElement, .appendChild, .classList, .style...).
 *   - Callbacks: le pasamos funciones a la UI ("cuando toquen PELEAR, hacé esto").
 *   - Recorrer un array para construir tarjetas (ROSTER.forEach / map).
 *   - Reutilización: para el retrato de cada tarjeta usamos el MISMO
 *     ArtistaSprite que dibuja a los peleadores en 3D.
 * ========================================================================== */

class UI {
  constructor() {
    // Guardamos referencias a los elementos del HTML.
    this.pantallaSeleccion = document.getElementById("pantalla-seleccion");
    this.pantallaJuego = document.getElementById("pantalla-juego");
    this.grilla = document.getElementById("grilla-personajes");
    this.slotA = document.getElementById("slot-a");
    this.slotB = document.getElementById("slot-b");
    this.btnPelear = document.getElementById("btn-pelear");
    this.btnModo = document.getElementById("btn-modo");
    this.turnoTexto = document.getElementById("turno-texto");

    this.hud = document.getElementById("hud");
    this.banner = document.getElementById("banner");

    this.seleccion = { a: null, b: null }; // ids elegidos
    this.turno = "a";     // a quién le toca elegir
    this.vsCPU = true;    // modo por defecto: 1 jugador
  }

  /* ----------------------- PANTALLA DE SELECCIÓN --------------------------- */

  construirSeleccion(roster, alPelear) {
    this.grilla.innerHTML = "";
    roster.forEach((ficha) => {
      const card = document.createElement("button");
      card.className = "card";
      card.dataset.id = ficha.id;

      // Retrato: dibujamos al personaje en un mini-canvas (reusa el artista).
      const artista = new ArtistaSprite();
      artista.dibujar(ficha.colores, "idle", 0.2);
      artista.canvas.className = "retrato";

      const nombre = document.createElement("div");
      nombre.className = "card-nombre";
      nombre.textContent = ficha.nombre;
      const apodo = document.createElement("div");
      apodo.className = "card-apodo";
      apodo.textContent = ficha.apodo;

      card.appendChild(artista.canvas);
      card.appendChild(nombre);
      card.appendChild(apodo);
      card.addEventListener("click", () => this._elegir(ficha));
      this.grilla.appendChild(card);
    });

    this.btnPelear.addEventListener("click", () => {
      if (this.seleccion.a && this.seleccion.b) {
        alPelear(this.seleccion.a, this.seleccion.b, this.vsCPU);
      }
    });

    this.btnModo.addEventListener("click", () => {
      this.vsCPU = !this.vsCPU;
      this._refrescarEstado();
    });

    this._refrescarEstado();
  }

  _elegir(ficha) {
    this.seleccion[this.turno] = ficha.id;
    this.turno = this.turno === "a" ? "b" : "a"; // alterna de slot
    this._refrescarEstado();
  }

  _refrescarEstado() {
    this._pintarSlot(this.slotA, this.seleccion.a, "Jugador 1");
    this._pintarSlot(this.slotB, this.seleccion.b, this.vsCPU ? "CPU" : "Jugador 2");
    this.btnModo.textContent = this.vsCPU ? "Modo: 1 Jugador" : "Modo: 2 Jugadores";

    const quien = this.turno === "a" ? "Jugador 1" : (this.vsCPU ? "CPU" : "Jugador 2");
    this.turnoTexto.textContent = `Elegí personaje para: ${quien}`;

    const listo = this.seleccion.a && this.seleccion.b;
    this.btnPelear.disabled = !listo;
    this.btnPelear.classList.toggle("activo", !!listo);

    // marcar seleccionados en la grilla
    for (const card of this.grilla.children) {
      const id = card.dataset.id;
      card.classList.toggle("elegido-a", id === this.seleccion.a);
      card.classList.toggle("elegido-b", id === this.seleccion.b);
    }
  }

  _pintarSlot(slot, id, etiqueta) {
    const ficha = id ? buscarFicha(id) : null;
    slot.querySelector(".slot-etiqueta").textContent = etiqueta;
    const cont = slot.querySelector(".slot-retrato");
    cont.innerHTML = "";
    if (ficha) {
      const artista = new ArtistaSprite();
      artista.dibujar(ficha.colores, "idle", 0.2);
      cont.appendChild(artista.canvas);
      slot.querySelector(".slot-nombre").textContent = ficha.nombre;
    } else {
      slot.querySelector(".slot-nombre").textContent = "—";
    }
  }

  /* ----------------------------- CAMBIO DE PANTALLA ------------------------ */

  mostrarJuego() {
    this.pantallaSeleccion.classList.add("oculto");
    this.pantallaJuego.classList.remove("oculto");
    this.banner.classList.add("oculto");
  }
  mostrarSeleccion() {
    this.pantallaJuego.classList.add("oculto");
    this.pantallaSeleccion.classList.remove("oculto");
  }

  /* --------------------------------- HUD ---------------------------------- */

  construirHUD(combate) {
    this.hud.innerHTML = `
      <div class="barra-lado izq">
        <div class="peleador-nombre">${combate.a.personaje.nombre}</div>
        <div class="vida-contenedor"><div class="vida" id="vida-a"></div></div>
        <div class="energia-contenedor"><div class="energia" id="energia-a"></div></div>
      </div>
      <div class="vs">VS</div>
      <div class="barra-lado der">
        <div class="peleador-nombre">${combate.b.personaje.nombre}</div>
        <div class="vida-contenedor"><div class="vida" id="vida-b"></div></div>
        <div class="energia-contenedor"><div class="energia" id="energia-b"></div></div>
      </div>`;
    this.vidaA = document.getElementById("vida-a");
    this.vidaB = document.getElementById("vida-b");
    this.energiaA = document.getElementById("energia-a");
    this.energiaB = document.getElementById("energia-b");
  }

  actualizarHUD(combate) {
    this.vidaA.style.width = (combate.a.personaje.porcentajeVida() * 100) + "%";
    this.vidaB.style.width = (combate.b.personaje.porcentajeVida() * 100) + "%";
    this.energiaA.style.width = combate.a.personaje.energia + "%";
    this.energiaB.style.width = combate.b.personaje.energia + "%";
  }

  /** Texto flotante de daño sobre el que recibió el golpe. */
  textoFlotante(texto, ladoDerecho, resaltado) {
    const el = document.createElement("div");
    el.className = "texto-dano" + (resaltado ? " especial" : "");
    el.textContent = texto;
    el.style.left = ladoDerecho ? "70%" : "30%";
    this.pantallaJuego.appendChild(el);
    setTimeout(() => el.remove(), 900); // se borra solo
  }

  mostrarGanador(combate, alRevancha, alMenu) {
    const g = combate.ganador === "a" ? combate.a.personaje : combate.b.personaje;
    this.banner.innerHTML = `
      <div class="ko">¡K.O.!</div>
      <div class="ganador">Gana ${g.nombre}</div>
      <div class="frase">"${g.frase}"</div>
      <div class="banner-botones">
        <button id="btn-revancha">Revancha</button>
        <button id="btn-menu">Elegir otros</button>
      </div>`;
    this.banner.classList.remove("oculto");
    document.getElementById("btn-revancha").addEventListener("click", alRevancha);
    document.getElementById("btn-menu").addEventListener("click", alMenu);
  }
}

window.UI = UI;

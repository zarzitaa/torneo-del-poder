/* =============================================================================
 * ui.js  —  Interfaz: selección + ficha de personaje + barras de vida (HUD)
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - DOM: crear/modificar elementos HTML desde JS.
 *   - Callbacks: le pasamos funciones a la UI ("cuando toquen PELEAR, hacé esto").
 *   - Recorrer datos: forEach para las tarjetas; Object.entries para los atributos.
 *   - Reutilización: el retrato de cada tarjeta usa el MISMO ArtistaSprite 3D.
 *   - Modal: una ventana flotante (la ficha) que se muestra/oculta con clases CSS.
 * ========================================================================== */

/* Nombres "lindos" para mostrar los atributos (la clave -> etiqueta). */
const ETIQUETAS_ATRIBUTOS = {
  ataque: "Ataque", defensa: "Defensa", especial: "Ataque especial",
  mana: "Maná", estamina: "Estamina", poder: "Poder",
  fuerza: "Fuerza", inteligencia: "Inteligencia",
};

class UI {
  constructor() {
    this.pantallaSeleccion = document.getElementById("pantalla-seleccion");
    this.pantallaJuego = document.getElementById("pantalla-juego");
    this.grilla = document.getElementById("grilla-personajes");
    this.slotA = document.getElementById("slot-a");
    this.slotB = document.getElementById("slot-b");
    this.btnPelear = document.getElementById("btn-pelear");
    this.btnModo = document.getElementById("btn-modo");
    this.turnoTexto = document.getElementById("turno-texto");
    this.escenariosPills = document.getElementById("escenarios-pills");
    this.modal = document.getElementById("modal-ficha");

    this.hud = document.getElementById("hud");
    this.banner = document.getElementById("banner");

    this.seleccion = { a: null, b: null };
    this.turno = "a";
    this.vsCPU = true;
    this.escenario = ESCENARIOS[0].id; // escenario elegido (por defecto el 1º)
  }

  /* ----------------------- PANTALLA DE SELECCIÓN --------------------------- */

  construirSeleccion(roster, alPelear) {
    this.grilla.innerHTML = "";
    roster.forEach((ficha) => {
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.id = ficha.id;
      card.tabIndex = 0;

      const artista = new ArtistaSprite();
      artista.dibujar(ficha.colores, "idle", 0.2, ficha.rasgos);
      artista.canvas.className = "retrato";

      const nombre = document.createElement("div");
      nombre.className = "card-nombre";
      nombre.textContent = ficha.nombre;
      const apodo = document.createElement("div");
      apodo.className = "card-apodo";
      apodo.textContent = ficha.apodo;

      // Botón "ficha": abre el detalle sin seleccionar el personaje.
      const fichaBtn = document.createElement("span");
      fichaBtn.className = "ficha-btn";
      fichaBtn.textContent = "ⓘ ficha";
      fichaBtn.setAttribute("role", "button");
      fichaBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // no seleccionar al ver la ficha
        this.mostrarFicha(ficha);
      });

      card.appendChild(artista.canvas);
      card.appendChild(nombre);
      card.appendChild(apodo);
      card.appendChild(fichaBtn);
      card.addEventListener("click", () => this._elegir(ficha));
      this.grilla.appendChild(card);
    });

    this.btnPelear.addEventListener("click", () => {
      if (this.seleccion.a && this.seleccion.b) {
        alPelear(this.seleccion.a, this.seleccion.b, this.vsCPU, this.escenario);
      }
    });
    this.btnModo.addEventListener("click", () => {
      this.vsCPU = !this.vsCPU;
      this._refrescarEstado();
    });

    this._construirEscenarios();
    this._refrescarEstado();
  }

  /** Crea los "pills" para elegir escenario (recorre ESCENARIOS). */
  _construirEscenarios() {
    this.escenariosPills.innerHTML = "";
    ESCENARIOS.forEach((esc) => {
      const pill = document.createElement("button");
      pill.className = "pill-esc";
      pill.textContent = esc.nombre;
      pill.title = esc.descripcion;
      pill.addEventListener("click", () => {
        this.escenario = esc.id;
        this._refrescarEscenarios();
      });
      this.escenariosPills.appendChild(pill);
    });
    this._refrescarEscenarios();
  }

  _refrescarEscenarios() {
    const pills = this.escenariosPills.children;
    ESCENARIOS.forEach((esc, i) => {
      pills[i].classList.toggle("activo", esc.id === this.escenario);
    });
  }

  _elegir(ficha) {
    this.seleccion[this.turno] = ficha.id;
    this.turno = this.turno === "a" ? "b" : "a";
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
      artista.dibujar(ficha.colores, "idle", 0.2, ficha.rasgos);
      cont.appendChild(artista.canvas);
      slot.querySelector(".slot-nombre").textContent = ficha.nombre;
    } else {
      slot.querySelector(".slot-nombre").textContent = "—";
    }
  }

  /* ------------------------------- FICHA ---------------------------------- */

  /** Muestra la ficha (descripción + estadísticas) de un personaje. */
  mostrarFicha(ficha) {
    const artista = new ArtistaSprite();
    artista.dibujar(ficha.colores, "idle", 0.2, ficha.rasgos);

    // Barras de atributos: recorremos el objeto `atributos`.
    const barras = Object.entries(ficha.atributos).map(([clave, valor]) => {
      const etq = ETIQUETAS_ATRIBUTOS[clave] || clave;
      return `<div class="attr">
        <span class="attr-lbl">${etq}</span>
        <span class="attr-bar"><span style="width:${valor}%"></span></span>
        <span class="attr-num">${valor}</span>
      </div>`;
    }).join("");

    // Stats de combate (los que usa el motor de pelea).
    const s = ficha.stats;

    this.modal.innerHTML = `
      <div class="ficha">
        <button class="ficha-cerrar" aria-label="Cerrar">✕</button>
        <div class="ficha-top">
          <div class="ficha-retrato"></div>
          <div>
            <div class="ficha-nombre">${ficha.nombre}</div>
            <div class="ficha-apodo">${ficha.apodo}</div>
            <div class="ficha-combate">
              ❤ ${s.salud} &nbsp; 🗡 ${s.fuerza} &nbsp; 🏃 ${s.velocidad} &nbsp; 🛡 ${s.defensa}
            </div>
          </div>
        </div>
        <p class="ficha-desc">${ficha.descripcion}</p>
        <div class="ficha-especial"><b>Especial:</b> ${ficha.especial.nombre} — ${ficha.especial.descripcion}</div>
        <div class="ficha-attrs">${barras}</div>
        <div class="ficha-frases"><b>Frases:</b> ${ficha.frases.map((f) => `“${f}”`).join(" · ")}</div>
      </div>`;
    this.modal.querySelector(".ficha-retrato").appendChild(artista.canvas);
    this.modal.classList.remove("oculto");

    const cerrar = () => this.modal.classList.add("oculto");
    this.modal.querySelector(".ficha-cerrar").addEventListener("click", cerrar);
    this.modal.addEventListener("click", (e) => { if (e.target === this.modal) cerrar(); });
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
      <div class="vs">
        <div id="round-actual">Round 1</div>
        <div id="marcador-rounds">0 - 0</div>
      </div>
      <div class="barra-lado der">
        <div class="peleador-nombre">${combate.b.personaje.nombre}</div>
        <div class="vida-contenedor"><div class="vida" id="vida-b"></div></div>
        <div class="energia-contenedor"><div class="energia" id="energia-b"></div></div>
      </div>`;
    this.vidaA = document.getElementById("vida-a");
    this.vidaB = document.getElementById("vida-b");
    this.energiaA = document.getElementById("energia-a");
    this.energiaB = document.getElementById("energia-b");
    this.roundActual = document.getElementById("round-actual");
    this.marcadorRounds = document.getElementById("marcador-rounds");
  }

  actualizarHUD(combate) {
    this.vidaA.style.width = (combate.a.personaje.porcentajeVida() * 100) + "%";
    this.vidaB.style.width = (combate.b.personaje.porcentajeVida() * 100) + "%";
    this.energiaA.style.width = combate.a.personaje.energia + "%";
    this.energiaB.style.width = combate.b.personaje.energia + "%";
    this.roundActual.textContent = `Round ${combate.round}`;
    this.marcadorRounds.textContent = `${combate.roundsGanados.a} - ${combate.roundsGanados.b}`;
  }

  textoFlotante(texto, ladoDerecho, resaltado) {
    const el = document.createElement("div");
    el.className = "texto-dano" + (resaltado ? " especial" : "");
    el.textContent = texto;
    el.style.left = ladoDerecho ? "70%" : "30%";
    this.pantallaJuego.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  mostrarGanador(combate, alContinuar, alMenu) {
    const final = combate.estado === "terminado";
    const g = combate[combate.ganadorRound].personaje;
    const titulo = final ? `¡Gana ${g.nombre} la pelea!` : `Gana ${g.nombre} el round ${combate.round}`;
    const boton = final ? "Revancha" : "Siguiente round";
    this.banner.innerHTML = `
      <div class="ko">¡K.O.!</div>
      <div class="ganador">${titulo}</div>
      <div>Marcador: ${combate.roundsGanados.a} - ${combate.roundsGanados.b}</div>
      <div class="frase">"${g.fraseGanador()}"</div>
      <div class="banner-botones">
        <button id="btn-revancha">${boton}</button>
        <button id="btn-menu">Elegir otros</button>
      </div>`;
    this.banner.classList.remove("oculto");
    document.getElementById("btn-revancha").addEventListener("click", alContinuar);
    document.getElementById("btn-menu").addEventListener("click", alMenu);
  }
}

window.UI = UI;

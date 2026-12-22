/* =============================================================================
 * controles.js  —  Teclado
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - Eventos del navegador: 'keydown' (tecla apretada) y 'keyup' (soltada).
 *   - Estado: guardamos en un Set qué teclas están apretadas AHORA MISMO,
 *     para poder movernos mientras la tecla sigue apretada.
 *   - Cola de acciones: los golpes se disparan en el MOMENTO de apretar
 *     (no mientras la mantenés), así que los guardamos en una lista que el
 *     juego "consume" una vez por fotograma.
 *
 * Mapa de teclas:
 *   Jugador 1 (izquierda):  A / D moverse,  J golpe,  K especial
 *   Jugador 2 (derecha):    ← / → moverse,  , golpe,  . especial   (si no es CPU)
 * ========================================================================== */

class Controles {
  constructor() {
    this.teclas = new Set();   // teclas apretadas ahora
    this.acciones = [];        // cola: [{jugador:'a'|'b', tipo:'atacar'|'especial'}]

    window.addEventListener("keydown", (e) => this._alApretar(e));
    window.addEventListener("keyup", (e) => this.teclas.delete(e.code));
  }

  _alApretar(e) {
    if (this.teclas.has(e.code)) return; // evitar auto-repetición del SO
    this.teclas.add(e.code);

    // Golpes/especiales = acciones de UN disparo (edge-triggered)
    if (e.code === "KeyJ") this.acciones.push({ jugador: "a", tipo: "atacar" });
    if (e.code === "KeyK") this.acciones.push({ jugador: "a", tipo: "especial" });
    if (e.code === "KeyL" || e.key?.toLowerCase() === "l") this.acciones.push({ jugador: "a", tipo: "bloquear" });
    if (e.code === "Comma") this.acciones.push({ jugador: "b", tipo: "atacar" });
    if (e.code === "Period") this.acciones.push({ jugador: "b", tipo: "especial" });
    if (e.code === "KeyW") this.acciones.push({ jugador: "a", tipo: "saltar" });
  }

  /** ¿Se está apretando una dirección? (se consulta cada fotograma) */
  movimiento(jugador) {
    if (jugador === "a") {
      if (this.teclas.has("KeyA")) return -1;
      if (this.teclas.has("KeyD")) return 1;
    } else {
      if (this.teclas.has("ArrowLeft")) return -1;
      if (this.teclas.has("ArrowRight")) return 1;
    }
    return 0;
  }

  /** Devuelve y vacía la cola de acciones del fotograma. */
  tomarAcciones() {
    const lista = this.acciones;
    this.acciones = [];
    return lista;
  }
}

window.Controles = Controles;

/* =============================================================================
 * motor.js  —  La LÓGICA de la pelea (sin gráficos)
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - Separación de responsabilidades: este archivo NO dibuja nada.
 *     Solo decide QUÉ pasa (quién pega, cuánta vida queda, quién gana).
 *     Los gráficos los hace escenario.js. Así podés cambiar el dibujo
 *     sin romper las reglas del juego.
 *   - Máquina de estados: la pelea está en un "estado" (peleando / terminado).
 *   - Delta time (dt): segundos desde el último fotograma. Multiplicar por dt
 *     hace que el juego vaya igual de rápido en cualquier compu.
 *   - Condicionales y ciclos: todo el "¿puede pegar?, ¿llega?, ¿ganó?".
 *   - Composición: el Combate TIENE dos Personajes (los usa, no los hereda).
 * ========================================================================== */

/* Constantes del "campo de batalla" (en unidades del mundo 3D). */
const ESCENARIO_MIN = -6.5;   // borde izquierdo
const ESCENARIO_MAX = 6.5;    // borde derecho
const RANGO_ATAQUE = 2.4;     // qué tan cerca hay que estar para pegar
const COOLDOWN_ATAQUE = 0.45; // segundos entre golpe y golpe
const DURACION_POSE = 0.25;   // cuánto dura la animación de un golpe
const ATURDIDO_ESPECIAL = 0.5;// el especial aturde al rival medio segundo
const GRAVEDAD = 18;
const VELOCIDAD_SALTO = 8;
/**
 * "Lado": envuelve a un Personaje con su posición, pose y temporizadores.
 * (Un objeto que agrupa el estado visible/movible de cada peleador.)
 */
class Lado {
  constructor(personaje, x) {
    this.personaje = personaje; // la instancia de Personaje (vida, fuerza...)
    this.x = x;                 // posición horizontal en el escenario
    this.mirandoDerecha = x < 0;// hacia dónde mira
    this.pose = "idle";         // animación actual
    this.poseTimer = 0;         // cuánto falta para volver a idle
    this.cooldown = 0;          // cuánto falta para poder pegar de nuevo
    this.aturdido = 0;          // cuánto falta para dejar de estar aturdido
    this.x = x;
    this.y = 0;
    this.vy = 0;

  }
  estaOcupado() {
    // No puede moverse/atacar si está en medio de un golpe o aturdido.
    return this.poseTimer > 0 || this.aturdido > 0;
  }
}

class Combate {
  /**
   * @param {Personaje} p1  peleador de la izquierda
   * @param {Personaje} p2  peleador de la derecha
   * @param {boolean}  cpu  si true, el lado 2 lo maneja la computadora
   */
  constructor(p1, p2, cpu = true) {
    this.a = new Lado(p1, -3);
    this.b = new Lado(p2, 3);
    this.cpu = cpu;
    this.estado = "pelea";   // "pelea" | "entreRounds" | "terminado"
    this.round = 1;
    this.roundsGanados = { a: 0, b: 0 };
    this.ganadorRound = null;
    this.ganador = null;     // ganador de la serie de rounds
    this.eventos = [];       // lista de cosas que pasaron este frame (para UI/sonido)
    this.iaTimer = 0;        // temporizador de decisiones de la CPU
  }

  /** Reinicia las posiciones y la vida, conservando el marcador. */
  siguienteRound() {
    if (this.estado !== "entreRounds") return;
    const p1 = this.a.personaje;
    const p2 = this.b.personaje;
    p1.reset();
    p2.reset();
    this.a = new Lado(p1, -3);
    this.b = new Lado(p2, 3);
    this.round++;
    this.ganadorRound = null;
    this.iaTimer = 0;
    this.eventos = [];
    this.estado = "pelea";
  }

  /* ---------------------- ACCIONES (las pide el jugador) ------------------- */

  /** Mueve a un lado ("a" o "b"). dir = -1 izquierda, +1 derecha. */
  mover(cual, dir, dt) {
    const lado = this[cual];
    if (this.estado !== "pelea" || lado.estaOcupado()) return;
    lado.x += dir * lado.personaje.velocidad * dt;
    // clamp: no dejar que se salga del escenario
    lado.x = Math.max(ESCENARIO_MIN, Math.min(ESCENARIO_MAX, lado.x));
    if (lado.pose === "idle") lado.pose = "caminar";
  }

  /** Intenta dar un golpe normal. */
  atacar(cual) {
    const atacante = this[cual];
    const objetivo = cual === "a" ? this.b : this.a;
    if (this.estado !== "pelea") return;
    if (atacante.estaOcupado() || atacante.cooldown > 0) return; // guard clauses

    atacante.pose = "atacar";
    atacante.poseTimer = DURACION_POSE;
    atacante.cooldown = COOLDOWN_ATAQUE;

    if (this._enRango(atacante, objetivo)) {
      const bloqueando = objetivo.pose === "bloquear";
      const dano = atacante.personaje.atacar(objetivo.personaje, bloqueando);
      if (!bloqueando) {
        objetivo.pose = "golpeado";
        objetivo.poseTimer = DURACION_POSE;
      }
      this.eventos.push({ tipo: "golpe", quien: cual, dano, x: objetivo.x });
      this._verificarKO(objetivo, cual);
    } else {
      this.eventos.push({ tipo: "fallo", quien: cual });
    }
  }

  bloquear(cual) {
      const lado = this[cual];

      if (this.estado !== "pelea") return;
      if (lado.estaOcupado()) return;

      lado.pose = "bloquear";
      lado.poseTimer = 2;
    }
    saltar(cual) {
      const lado = this[cual];

      if (this.estado !== "pelea") return;
      if (lado.y > 0) return;

      lado.vy = VELOCIDAD_SALTO;
     }

  /** Intenta usar el especial (necesita la barra de energía llena). */
  especial(cual) {
    const atacante = this[cual];
    const objetivo = cual === "a" ? this.b : this.a;
    if (this.estado !== "pelea" || atacante.estaOcupado()) return;
    if (!atacante.personaje.puedeEspecial()) {
      this.eventos.push({ tipo: "sinEnergia", quien: cual });
      return;
    }
    atacante.pose = "especial";
    atacante.poseTimer = DURACION_POSE * 2.2;

    const dano = atacante.personaje.usarEspecial(objetivo.personaje);
    // El especial llega aunque estén un poco más lejos (proyectil / onda).
    objetivo.pose = "golpeado";
    objetivo.poseTimer = DURACION_POSE;
    objetivo.aturdido = ATURDIDO_ESPECIAL;
    this.eventos.push({
      tipo: "especial", quien: cual, dano,
      nombre: atacante.personaje.especial.nombre, x: objetivo.x,
    });
    this._verificarKO(objetivo, cual);
  }

  /* ----------------------------- CICLO DEL JUEGO --------------------------- */

  /**
   * actualizar(dt): corre UNA vez por fotograma. Baja temporizadores,
   * vuelve a "idle", mueve la IA y revisa si la pelea terminó.
   */
  actualizar(dt) {
    // OJO: NO vaciamos this.eventos acá. El jugador ataca ANTES de llamar a
    // actualizar(), así que sus eventos (golpe, ko) ya están en la lista; si la
    // vaciáramos acá, se perderían. El vaciado lo hace main.js al empezar el frame.
    for (const lado of [this.a, this.b]) {
      if (lado.y > 0 || lado.vy > 0) {
        lado.vy -= GRAVEDAD * dt;
        lado.y += lado.vy * dt;

        if (lado.y <= 0) {
          lado.y = 0;
          lado.vy = 0;
        }
      }
      // bajar temporizadores (nunca por debajo de 0)
      lado.cooldown = Math.max(0, lado.cooldown - dt);
      lado.aturdido = Math.max(0, lado.aturdido - dt);
      if (lado.poseTimer > 0) {
        lado.poseTimer = Math.max(0, lado.poseTimer - dt);
        if (lado.poseTimer === 0) lado.pose = "idle";
      } else if (lado.pose === "caminar") {
        lado.pose = "idle"; // si dejó de caminar, vuelve a idle
      }
    }

    // Cada peleador mira hacia su rival.
    this.a.mirandoDerecha = this.a.x <= this.b.x;
    this.b.mirandoDerecha = this.b.x < this.a.x;

    if (this.cpu && this.estado === "pelea") this._pensarIA(dt);
  }

  /* ------------------------------ INTELIGENCIA ----------------------------- */

  /** IA muy simple para el lado "b": acercarse, pegar, usar especial. */
  _pensarIA(dt) {
    this.iaTimer -= dt;
    if (this.iaTimer > 0) return;
    this.iaTimer = 0.18; // "piensa" ~5 veces por segundo

    const cpu = this.b;
    if (cpu.estaOcupado()) return;

    const distancia = Math.abs(cpu.x - this.a.x);
    const dir = cpu.x >= this.a.x ? -1 : 1;
    const decision = Math.random(); // un número entre 0 y 1

    if (distancia > RANGO_ATAQUE) {
      this.mover("b", dir, dt * 5);
    } else if (decision < 0.15) {
      this.bloquear("b");
    } else if (decision < 0.35) {
      // Retroceder: invertir la dirección que apunta al rival.
      this.mover("b", -dir, dt * 5);
    } else if (cpu.personaje.puedeEspecial() && decision < 0.65) {
      this.especial("b");
    } else {
      this.atacar("b");
    }
  }

  /* ------------------------------- AYUDANTES ------------------------------- */

  _enRango(atacante, objetivo) {
    return Math.abs(atacante.x - objetivo.x) <= RANGO_ATAQUE;
  }

  _verificarKO(objetivo, ganadorCual) {
    if (!objetivo.personaje.estaVivo()) {
      objetivo.pose = "ko";
      objetivo.poseTimer = 9999;
      this.ganadorRound = ganadorCual;
      this.roundsGanados[ganadorCual]++;

      if (this.roundsGanados[ganadorCual] === 2) {
        this.estado = "terminado";
        this.ganador = ganadorCual;
      } else {
        this.estado = "entreRounds";
      }
      this.eventos.push({ tipo: "ko", ganador: ganadorCual });
    }
  }
}

window.Combate = Combate;
window.ESCENARIO_MIN = ESCENARIO_MIN;
window.ESCENARIO_MAX = ESCENARIO_MAX;

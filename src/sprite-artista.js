/* =============================================================================
 * sprite-artista.js  —  Dibuja cada peleador en 2D (sin imágenes externas)
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - Canvas 2D: un "lienzo" donde dibujamos con código (rectángulos, círculos).
 *   - Funciones reutilizables: una sola función dibuja a los 13 peleadores,
 *     cambiando solo la paleta de colores (DRY).
 *   - Parámetros: `pose` decide la postura (idle, atacar, golpeado, ko...).
 *   - Math.sin para animar: genera un vaivén suave (el "respirar" del idle).
 *
 * IDEA: cada peleador es un muñeco 2D dibujado con formas simples. Después,
 * en escenario.js, este dibujo se pega sobre un plano 3D (sprite en el mundo
 * de Three.js). Así logramos "sprites 2D dentro de un escenario 3D".
 *
 * El personaje se dibuja MIRANDO A LA DERECHA. Para que mire a la izquierda,
 * el escenario invierte el plano (lo espeja). Acá no nos preocupamos por eso.
 * ========================================================================== */

const TAM_SPRITE = 256; // el lienzo es cuadrado de 256x256 px

class ArtistaSprite {
  constructor() {
    // Creamos un canvas en memoria (no se muestra; sirve de "textura").
    this.canvas = document.createElement("canvas");
    this.canvas.width = TAM_SPRITE;
    this.canvas.height = TAM_SPRITE;
    this.ctx = this.canvas.getContext("2d");
  }

  /**
   * Dibuja al peleador con una paleta y una pose.
   * @param {object} colores  { piel, pelo, ropa, detalle, aura }
   * @param {string} pose     "idle" | "caminar" | "atacar" | "especial" | "golpeado" | "ko"
   * @param {number} t        tiempo (segundos) para animaciones suaves
   */
  dibujar(colores, pose, t) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, TAM_SPRITE, TAM_SPRITE); // borrar el fotograma anterior

    // "respirar": un pequeño vaivén usando seno. En KO no respira.
    const bob = pose === "ko" ? 0 : Math.sin(t * 4) * 3;

    ctx.save();
    ctx.translate(TAM_SPRITE / 2, 20 + bob); // origen arriba-centro; dibujamos hacia abajo

    // Si está KO, acostamos todo el muñeco (rotación de 80°).
    if (pose === "ko") {
      ctx.translate(0, 180);
      ctx.rotate((80 * Math.PI) / 180);
    }

    // ---- AURA del especial (resplandor detrás) ----
    if (pose === "especial") {
      const g = ctx.createRadialGradient(0, 110, 10, 0, 110, 150);
      g.addColorStop(0, colores.aura);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.55 + Math.sin(t * 20) * 0.2; // parpadeo
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 110, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Inclinación del torso según la pose
    let inclina = 0;
    if (pose === "atacar") inclina = 0.12;   // se va para adelante
    if (pose === "golpeado") inclina = -0.22; // se va para atrás
    ctx.rotate(inclina);

    this._piernas(ctx, colores, pose, t);
    this._torso(ctx, colores, pose);
    this._brazos(ctx, colores, pose, t);
    this._cabeza(ctx, colores, pose);

    ctx.restore();
  }

  /* --------- PARTES DEL CUERPO (funciones privadas, empiezan con "_") -------- */

  _torso(ctx, colores, pose) {
    ctx.fillStyle = colores.ropa;
    this._rredondeado(ctx, -26, 70, 52, 90, 14); // (x, y, ancho, alto, radio)
    // Detalle del pecho (cinturón/estampa)
    ctx.fillStyle = colores.detalle;
    this._rredondeado(ctx, -26, 150, 52, 12, 4);
  }

  _cabeza(ctx, colores) {
    // Cuello
    ctx.fillStyle = colores.piel;
    this._rredondeado(ctx, -10, 52, 20, 24, 6);
    // Cabeza
    ctx.fillStyle = colores.piel;
    ctx.beginPath();
    ctx.arc(0, 36, 26, 0, Math.PI * 2);
    ctx.fill();
    // Pelo (media luna arriba)
    ctx.fillStyle = colores.pelo;
    ctx.beginPath();
    ctx.arc(0, 32, 27, Math.PI, 0);
    ctx.fill();
    this._rredondeado(ctx, -27, 20, 14, 22, 6); // patilla izq
    this._rredondeado(ctx, 13, 20, 14, 22, 6);  // patilla der
    // Ojo (mira a la derecha)
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(12, 38, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  _brazos(ctx, colores, pose, t) {
    ctx.strokeStyle = colores.ropa;
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    const swing = Math.sin(t * 8) * 10; // balanceo al caminar

    // Brazo trasero (siempre un poco atrás)
    ctx.beginPath();
    ctx.moveTo(-18, 92);
    if (pose === "especial") ctx.lineTo(-48, 40);
    else ctx.lineTo(-30, 150 + (pose === "caminar" ? -swing : 0));
    ctx.stroke();

    // Brazo delantero (es el que ataca)
    ctx.beginPath();
    ctx.moveTo(18, 92);
    if (pose === "atacar") {
      ctx.lineTo(70, 96);           // puño extendido hacia adelante
    } else if (pose === "especial") {
      ctx.lineTo(55, 36);           // levantado cargando poder
    } else {
      ctx.lineTo(30, 150 + (pose === "caminar" ? swing : 0));
    }
    ctx.stroke();

    // Puño delantero (círculo color piel), destacado en ataque/especial
    ctx.fillStyle = colores.piel;
    ctx.beginPath();
    if (pose === "atacar") ctx.arc(74, 96, 12, 0, Math.PI * 2);
    else if (pose === "especial") ctx.arc(58, 32, 12, 0, Math.PI * 2);
    else ctx.arc(30, 152, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  _piernas(ctx, colores, pose, t) {
    ctx.strokeStyle = colores.detalle;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    const paso = pose === "caminar" ? Math.sin(t * 8) * 16 : 6;

    ctx.beginPath(); // pierna 1
    ctx.moveTo(-10, 158);
    ctx.lineTo(-12 - paso, 232);
    ctx.stroke();

    ctx.beginPath(); // pierna 2
    ctx.moveTo(10, 158);
    ctx.lineTo(12 + paso, 232);
    ctx.stroke();
  }

  /* Rectángulo con esquinas redondeadas (helper reutilizable). */
  _rredondeado(ctx, x, y, ancho, alto, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + ancho, y, x + ancho, y + alto, r);
    ctx.arcTo(x + ancho, y + alto, x, y + alto, r);
    ctx.arcTo(x, y + alto, x, y, r);
    ctx.arcTo(x, y, x + ancho, y, r);
    ctx.closePath();
    ctx.fill();
  }
}

window.ArtistaSprite = ArtistaSprite;
window.TAM_SPRITE = TAM_SPRITE;

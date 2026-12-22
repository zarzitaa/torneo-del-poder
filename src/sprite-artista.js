/* =============================================================================
 * sprite-artista.js  —  Dibuja cada peleador en 2D (sin imágenes externas)
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - Canvas 2D: un "lienzo" donde dibujamos con código (rectángulos, círculos).
 *   - Parámetros: una sola función dibuja a los 13, cambiando la paleta (colores)
 *     y los RASGOS (cuerpo, barba, lentes, etc.). Eso es reutilizar código (DRY).
 *   - Condicionales: `if (rasgos.barba) ...` decide qué partes se dibujan.
 *   - Math.sin para animar el "respirar" y el caminar.
 *
 * Cada peleador es un muñeco 2D. En escenario.js se pega como textura sobre un
 * plano 3D => "sprite 2D dentro de un mundo 3D". Se dibuja MIRANDO A LA DERECHA;
 * el escenario lo espeja para que mire a la izquierda.
 *
 * rasgos admite:
 *   cuerpo:      "normal" | "gordito" | "flaco" | "femenino"
 *   barba:       "completa"  (o nada)
 *   lentes:      "redondos" | "cuadrados"   + lentesColor
 *   pelo:        "ondulado" | "lacio"       (variación del peinado)
 *   pecho:       "dragonball"               (diseño en la remera)
 *   ropaEstilo:  "hawaiana" | "anime"       (decoración de la ropa)
 *   accesorio:   "vape"                      (vaper colgado al cuello)
 *   tatuajes:    true                        (marcas en el brazo)
 *   colores.detalleRopa:  color de acentos en la remera
 * ========================================================================== */

const TAM_SPRITE = 256;

/* Config de proporciones según el tipo de cuerpo. */
const CUERPOS = {
  normal:   { tw: 52, brazo: 16, pierna: 18, sep: 11, panza: 0, cadera: 0, pecho: 0 },
  gordito:  { tw: 66, brazo: 20, pierna: 21, sep: 13, panza: 1, cadera: 0, pecho: 0 },
  flaco:    { tw: 40, brazo: 12, pierna: 13, sep: 9,  panza: 0, cadera: 0, pecho: 0 },
  femenino: { tw: 44, brazo: 13, pierna: 14, sep: 10, panza: 0, cadera: 1, pecho: 1 },
};

class ArtistaSprite {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = TAM_SPRITE;
    this.canvas.height = TAM_SPRITE;
    this.ctx = this.canvas.getContext("2d");
  }

  /**
   * @param {object} colores  { piel, pelo, ropa, detalle, detalleRopa?, aura }
   * @param {string} pose     "idle"|"caminar"|"atacar"|"especial"|"golpeado"|"ko"
   * @param {number} t        tiempo (seg) para animar
   * @param {object} rasgos   ver cabecera del archivo (opcional)
   */
  dibujar(colores, pose, t, rasgos) {
    rasgos = rasgos || {};
    const B = CUERPOS[rasgos.cuerpo] || CUERPOS.normal;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, TAM_SPRITE, TAM_SPRITE);

    const bob = pose === "ko" ? 0 : Math.sin(t * 4) * 3;
    ctx.save();
    ctx.translate(TAM_SPRITE / 2, 20 + bob);

    if (pose === "ko") { ctx.translate(0, 180); ctx.rotate((80 * Math.PI) / 180); }

    if (pose === "especial") this._aura(ctx, colores, t);

    let inclina = 0;
    if (pose === "atacar") inclina = 0.12;
    if (pose === "golpeado") inclina = -0.22;
    ctx.rotate(inclina);

    this._piernas(ctx, colores, pose, t, B);
    this._torso(ctx, colores, pose, B, rasgos);
    this._brazos(ctx, colores, pose, t, B, rasgos);
    if (rasgos.accesorio === "vape") this._vape(ctx);
    this._cabeza(ctx, colores, pose, rasgos);

    ctx.restore();
  }

  /* ------------------------------ PARTES ---------------------------------- */

  _aura(ctx, colores, t) {
    const g = ctx.createRadialGradient(0, 110, 10, 0, 110, 150);
    g.addColorStop(0, colores.aura);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.55 + Math.sin(t * 20) * 0.2;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 110, 150, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  _torso(ctx, colores, pose, B, rasgos) {
    const w = B.tw;
    ctx.fillStyle = colores.ropa;
    this._rr(ctx, -w / 2, 70, w, 90, 16);

    // Panza (gordito): una barriga redonda.
    if (B.panza) {
      ctx.beginPath(); ctx.arc(0, 130, w / 2 - 2, 0, Math.PI * 2); ctx.fill();
    }
    // Cadera / pecho (femenino): silueta distinta.
    if (B.cadera) {
      ctx.beginPath(); ctx.ellipse(0, 150, w / 2 + 7, 16, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (B.pecho) {
      ctx.beginPath(); ctx.arc(-10, 86, 9, 0, Math.PI * 2);
      ctx.arc(10, 86, 9, 0, Math.PI * 2); ctx.fill();
    }

    // Acentos de la ropa (detalleRopa): una franja en el pecho.
    if (colores.detalleRopa) {
      ctx.fillStyle = colores.detalleRopa;
      this._rr(ctx, -w / 2 + 6, 104, w - 12, 10, 4);
    }
    // Estilo hawaiano: florcitas (puntos) repartidas.
    if (rasgos.ropaEstilo === "hawaiana") {
      ctx.fillStyle = colores.detalleRopa || "#2bb37f";
      for (let i = 0; i < 6; i++) {
        const x = -w / 2 + 10 + (i % 3) * (w / 3);
        const y = 84 + Math.floor(i / 3) * 40;
        ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Estilo anime: un emblema (estrella) en el pecho.
    if (rasgos.ropaEstilo === "anime") {
      this._estrella(ctx, 0, 100, 10, colores.detalleRopa || "#ffffff");
    }
    // Diseño Dragon Ball: esfera naranja con una estrella roja.
    if (rasgos.pecho === "dragonball") {
      ctx.fillStyle = "#ff8c1a";
      ctx.beginPath(); ctx.arc(0, 104, 13, 0, Math.PI * 2); ctx.fill();
      this._estrella(ctx, 0, 104, 6, "#d61f1f");
    }
  }

  _cabeza(ctx, colores, pose, rasgos) {
    // Cuello
    ctx.fillStyle = colores.piel;
    this._rr(ctx, -10, 52, 20, 24, 6);
    // Cabeza
    ctx.beginPath(); ctx.arc(0, 36, 26, 0, Math.PI * 2); ctx.fill();

    // Barba completa (banda de pelo en el mentón y cachetes).
    if (rasgos.barba) {
      ctx.fillStyle = colores.pelo;
      ctx.beginPath(); ctx.arc(0, 40, 26, 0.12 * Math.PI, 0.88 * Math.PI); ctx.fill();
      ctx.fillStyle = colores.piel; // "recorta" la boca
      this._rr(ctx, -7, 46, 14, 6, 3);
    }

    // Pelo
    ctx.fillStyle = colores.pelo;
    ctx.beginPath(); ctx.arc(0, 32, 27, Math.PI, 0); ctx.fill();
    this._rr(ctx, -27, 20, 14, 22, 6);
    this._rr(ctx, 13, 20, 14, 22, 6);
    if (rasgos.pelo === "ondulado") { // dos bucles arriba
      ctx.beginPath(); ctx.arc(-9, 8, 7, 0, Math.PI * 2);
      ctx.arc(9, 8, 7, 0, Math.PI * 2); ctx.fill();
    }
    if (rasgos.cuerpo === "femenino") { // pelo más largo a los costados
      this._rr(ctx, -29, 20, 12, 46, 6);
      this._rr(ctx, 17, 20, 12, 46, 6);
    }

    // Cara: con lentes mira de frente (dos ojos); sin lentes, de 3/4 (un ojo).
    if (rasgos.lentes) {
      ctx.fillStyle = "#111";
      ctx.beginPath(); ctx.arc(-8, 38, 3, 0, Math.PI * 2);
      ctx.arc(9, 38, 3, 0, Math.PI * 2); ctx.fill();
      this._lentes(ctx, rasgos);
    } else {
      ctx.fillStyle = "#111";
      ctx.beginPath(); ctx.arc(12, 38, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  _lentes(ctx, rasgos) {
    ctx.strokeStyle = rasgos.lentesColor || "#141414";
    ctx.lineWidth = 2.5;
    if (rasgos.lentes === "redondos") {
      ctx.beginPath(); ctx.arc(-8, 38, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(9, 38, 7, 0, Math.PI * 2); ctx.stroke();
    } else { // cuadrados
      ctx.strokeRect(-15, 32, 13, 12);
      ctx.strokeRect(3, 32, 13, 12);
    }
    ctx.beginPath(); ctx.moveTo(-1, 38); ctx.lineTo(2, 38); ctx.stroke(); // puente
  }

  _brazos(ctx, colores, pose, t, B, rasgos) {
    const ax = B.tw / 2 - 8; // dónde salen los brazos
    ctx.strokeStyle = colores.ropa;
    ctx.lineWidth = B.brazo;
    ctx.lineCap = "round";
    const swing = Math.sin(t * 8) * 10;

    // Brazo trasero
    ctx.beginPath(); ctx.moveTo(-ax, 92);
    if (pose === "especial") ctx.lineTo(-48, 40);
    else if (pose === "bloquear")ctx.lineTo(-12,55);
    else ctx.lineTo(-ax - 12, 150 + (pose === "caminar" ? -swing : 0));
    ctx.stroke();

    // Brazo delantero (ataca)
    ctx.beginPath(); ctx.moveTo(ax, 92);
    if (pose === "atacar") ctx.lineTo(70, 96);
    else if (pose === "especial") ctx.lineTo(55, 36);
    else if (pose === "bloquear") ctx.lineTo(25, 45);
    else ctx.lineTo(ax + 12, 150 + (pose === "caminar" ? swing : 0));
    ctx.stroke();

    // Puño delantero
    ctx.fillStyle = colores.piel;
    ctx.beginPath();
    if (pose === "atacar") ctx.arc(74, 96, 12, 0, Math.PI * 2);
    else if (pose === "especial") ctx.arc(58, 32, 12, 0, Math.PI * 2);
    else if (pose === "bloquear") ctx.arc(25, 45, 10, 0, Math.PI * 2);
    else ctx.arc(ax + 12, 152, 10, 0, Math.PI * 2);
    ctx.fill();

    // Tatuajes: dos marcas en el antebrazo delantero (solo en reposo).
    if (rasgos.tatuajes && (pose === "idle" || pose === "caminar")) {
      ctx.strokeStyle = "#2b3a66"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ax + 6, 128); ctx.lineTo(ax + 16, 132);
      ctx.moveTo(ax + 6, 136); ctx.lineTo(ax + 16, 140); ctx.stroke();
    }
  }

  _piernas(ctx, colores, pose, t, B) {
    ctx.strokeStyle = colores.detalle;
    ctx.lineWidth = B.pierna;
    ctx.lineCap = "round";
    const paso = pose === "caminar" ? Math.sin(t * 8) * 16 : 6;
    ctx.beginPath(); ctx.moveTo(-B.sep, 158); ctx.lineTo(-B.sep - paso, 232); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(B.sep, 158); ctx.lineTo(B.sep + paso, 232); ctx.stroke();
  }

  _vape(ctx) {
    // Cordón + dispositivo colgando del cuello.
    ctx.strokeStyle = "#333"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(8, 86); ctx.stroke();
    ctx.fillStyle = "#222"; this._rr(ctx, 4, 84, 8, 18, 3);
    ctx.fillStyle = "#58d0ff"; ctx.beginPath(); ctx.arc(8, 86, 2, 0, Math.PI * 2); ctx.fill();
  }

  /* --------------------------- helpers de dibujo -------------------------- */

  _estrella(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const a2 = a + Math.PI / 5;
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a2) * r * 0.45, cy + Math.sin(a2) * r * 0.45);
    }
    ctx.closePath(); ctx.fill();
  }

  _rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath(); ctx.fill();
  }
}

window.ArtistaSprite = ArtistaSprite;
window.TAM_SPRITE = TAM_SPRITE;

/* =============================================================================
 * escenarios.js  —  Los escenarios seleccionables (fondos dibujados a mano)
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - Datos + funciones juntos: cada escenario es un objeto que GUARDA una
 *     función `fondo` y una función `piso`. En JS las funciones son "valores":
 *     se pueden guardar en una propiedad y llamarlas después.
 *   - Canvas 2D y ciclos: dibujamos cada lugar con formas y bucles (ventanas,
 *     líneas del estacionamiento, burbujas...).
 *   - El escenario 3D (escenario.js) toma estos dibujos y los pega como textura
 *     sobre el fondo y el piso del mundo.
 *
 * Son versiones en estilo propio, inspiradas en lugares reales (Automotor sobre
 * Artigas, la Costanera de Asunción, Biggie, las oficinas de Bepsa). No son
 * fotos ni reproducciones exactas.
 * ========================================================================== */

/* -------- helpers de dibujo reutilizables -------- */
function _grad(ctx, x0, y0, x1, y1, paradas) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  paradas.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function _ventanas(ctx, x, y, cols, rows, cw, ch, gap, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      ctx.fillRect(x + i * (cw + gap), y + j * (ch + gap), cw, ch);
    }
  }
}
function _auto(ctx, x, y, color) { // un autito simple visto de costado
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 10, 70, 18);
  ctx.fillRect(x + 14, y, 42, 14);
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath(); ctx.arc(x + 18, y + 30, 7, 0, Math.PI * 2);
  ctx.arc(x + 52, y + 30, 7, 0, Math.PI * 2); ctx.fill();
}

const ESCENARIOS = [
  /* 1 ----------------------------------------------------------------- */
  {
    id: "edificio-bepsa",
    nombre: "Edificio Bepsa",
    descripcion: "La sede de 7 pisos + azotea, vista desde la calle.",
    ambiente: "#9fc6f0",
    fondo(ctx, w, h) {
      ctx.fillStyle = _grad(ctx, 0, 0, 0, h, [[0, "#bfe0ff"], [1, "#eaf4ff"]]);
      ctx.fillRect(0, 0, w, h);
      // edificios vecinos (siluetas)
      ctx.fillStyle = "#9fb4cf";
      ctx.fillRect(80, 220, 180, h); ctx.fillRect(760, 180, 190, h);
      // edificio Bepsa (centro), 7 pisos
      ctx.fillStyle = "#3a4f73";
      ctx.fillRect(360, 70, 300, h);
      _ventanas(ctx, 380, 120, 6, 7, 30, 26, 12, "#8fd0ff"); // 7 filas = 7 pisos
      // azotea + cartel
      ctx.fillStyle = "#26324c"; ctx.fillRect(360, 70, 300, 26);
      ctx.fillStyle = "#2bb3ff"; ctx.fillRect(430, 40, 160, 24);
      ctx.fillStyle = "#04121f"; ctx.font = "bold 20px Arial"; ctx.textAlign = "center";
      ctx.fillText("BEPSA", 510, 58);
      ctx.strokeStyle = "#26324c"; ctx.lineWidth = 3; // antena
      ctx.beginPath(); ctx.moveTo(510, 40); ctx.lineTo(510, 16); ctx.stroke();
    },
    piso(ctx, w, h) {
      ctx.fillStyle = "#6b7280"; ctx.fillRect(0, 0, w, h); // asfalto
      ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 3;
      for (let i = 40; i < w; i += 90) { ctx.beginPath(); ctx.moveTo(i, h / 2); ctx.lineTo(i + 45, h / 2); ctx.stroke(); }
      ctx.fillStyle = "#8b93a1"; ctx.fillRect(0, 0, w, 60); // vereda al fondo
    },
  },

  /* 2 ----------------------------------------------------------------- */
  {
    id: "bepsa-lab",
    nombre: "Bepsa Lab (piso 7)",
    descripcion: "La oficina: escritorios y sillas de cada equipo, con vista a la ciudad.",
    ambiente: "#20304f",
    fondo(ctx, w, h) {
      ctx.fillStyle = "#2b3756"; ctx.fillRect(0, 0, w, h); // pared
      // ventanales con ciudad
      ctx.fillStyle = "#0e1b36";
      for (let i = 0; i < 4; i++) ctx.fillRect(60 + i * 240, 50, 200, 150);
      ctx.fillStyle = "#6ea8e0"; // skyline dentro de las ventanas
      for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++)
        ctx.fillRect(70 + i * 240 + j * 24, 120 + (j % 3) * 10, 16, 80);
      // luces de techo
      ctx.fillStyle = "#fff6cf";
      for (let i = 0; i < 6; i++) ctx.fillRect(80 + i * 160, 10, 90, 10);
      // cartel
      ctx.fillStyle = "#2bb3ff"; ctx.font = "bold 22px Arial"; ctx.textAlign = "center";
      ctx.fillText("BEPSA LAB", w / 2, 235);
      // fila de escritorios (mesas + monitores + sillas) de los equipos
      for (let i = 0; i < 5; i++) {
        const x = 70 + i * 185;
        ctx.fillStyle = "#c9a26b"; ctx.fillRect(x, 320, 130, 16);        // mesa
        ctx.fillStyle = "#1a1a1a"; ctx.fillRect(x + 20, 296, 36, 24);    // monitor
        ctx.fillRect(x + 80, 296, 36, 24);
        ctx.fillStyle = "#3a4f73"; ctx.fillRect(x + 30, 340, 16, 24);    // sillas
        ctx.fillRect(x + 84, 340, 16, 24);
      }
    },
    piso(ctx, w, h) {
      ctx.fillStyle = "#394867"; ctx.fillRect(0, 0, w, h); // alfombra oficina
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 2;
      for (let i = 0; i <= w; i += 48) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); }
      for (let j = 0; j <= h; j += 48) { ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(w, j); ctx.stroke(); }
    },
  },

  /* 3 ----------------------------------------------------------------- */
  {
    id: "frente-automotors",
    nombre: "Frente a Automotor (Artigas)",
    descripcion: "La calle sobre Av. Artigas, frente al showroom vidriado.",
    ambiente: "#8fb8e0",
    fondo(ctx, w, h) {
      ctx.fillStyle = _grad(ctx, 0, 0, 0, h, [[0, "#9fcdf2"], [1, "#dcecfb"]]);
      ctx.fillRect(0, 0, w, h);
      // showroom vidriado
      ctx.fillStyle = "#2f6fa0"; ctx.fillRect(120, 110, 790, h);
      ctx.fillStyle = "#4f9ad0"; // reflejos del vidrio
      for (let i = 0; i < 10; i++) ctx.fillRect(140 + i * 78, 130, 10, 300);
      // autos en el showroom
      _auto(ctx, 230, 330, "#d63b3b"); _auto(ctx, 420, 330, "#f0f0f0"); _auto(ctx, 620, 330, "#2b2b2b");
      // cartel
      ctx.fillStyle = "#0c2742"; ctx.fillRect(120, 70, 790, 42);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 26px Arial"; ctx.textAlign = "center";
      ctx.fillText("AUTOMOTOR", w / 2, 100);
      // postes de luz
      ctx.strokeStyle = "#394450"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(60, h); ctx.lineTo(60, 160); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(960, h); ctx.lineTo(960, 160); ctx.stroke();
    },
    piso(ctx, w, h) {
      ctx.fillStyle = "#4a4f57"; ctx.fillRect(0, 0, w, h); // asfalto Artigas
      ctx.fillStyle = "#f2c200"; // línea central
      for (let i = 20; i < w; i += 80) ctx.fillRect(i, h / 2 - 3, 40, 6);
      ctx.fillStyle = "#8b93a1"; ctx.fillRect(0, 0, w, 50); // vereda/cordón
    },
  },

  /* 4 ----------------------------------------------------------------- */
  {
    id: "estacionamiento-s2",
    nombre: "Estacionamiento S2",
    descripcion: "Al aire libre, con los autos estacionados y los postes de luz.",
    ambiente: "#a9c7e8",
    fondo(ctx, w, h) {
      ctx.fillStyle = _grad(ctx, 0, 0, 0, h, [[0, "#bcd8f2"], [1, "#e6f1fb"]]);
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#9aa7b8"; ctx.fillRect(0, 300, w, 40); // murito del fondo
      // fila de autos estacionados
      const colores = ["#d63b3b", "#2b6fd4", "#f0f0f0", "#2b2b2b", "#28c76f", "#f0a000"];
      for (let i = 0; i < 6; i++) _auto(ctx, 40 + i * 165, 250, colores[i]);
      // postes de luz + cartel S2
      ctx.strokeStyle = "#5a6472"; ctx.lineWidth = 6;
      for (let x = 120; x < w; x += 300) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 120); ctx.stroke(); ctx.fillStyle = "#fff6cf"; ctx.fillRect(x - 14, 110, 28, 12); }
      ctx.fillStyle = "#1f6feb"; ctx.fillRect(w / 2 - 40, 40, 80, 50);
      ctx.fillStyle = "#fff"; ctx.font = "bold 34px Arial"; ctx.textAlign = "center"; ctx.fillText("S2", w / 2, 78);
    },
    piso(ctx, w, h) {
      ctx.fillStyle = "#5e6570"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#e8edf3"; ctx.lineWidth = 4; // líneas de los lugares
      for (let i = 40; i < w; i += 70) { ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + 10, h / 2); ctx.stroke(); }
    },
  },

  /* 5 ----------------------------------------------------------------- */
  {
    id: "costanera",
    nombre: "Costanera bajo agua",
    descripcion: "Ambientación libre: la Costanera sumergida, con burbujas y peces.",
    ambiente: "#0b4a6b",
    fondo(ctx, w, h) {
      ctx.fillStyle = _grad(ctx, 0, 0, 0, h, [[0, "#1398c8"], [1, "#063149"]]);
      ctx.fillRect(0, 0, w, h);
      // rayos de luz desde la superficie
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(100 + i * 160, 0); ctx.lineTo(60 + i * 160, h); ctx.lineTo(140 + i * 160, h); ctx.closePath(); ctx.fill(); }
      // baranda de la costanera, inclinada y sumergida
      ctx.strokeStyle = "#5b7488"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(120, 360); ctx.lineTo(900, 300); ctx.stroke();
      for (let x = 160; x < 900; x += 90) { ctx.beginPath(); ctx.moveTo(x, 360 - (x - 120) * 0.08); ctx.lineTo(x, 430); ctx.stroke(); }
      // peces
      ctx.fillStyle = "#ffd36b";
      for (let i = 0; i < 5; i++) { const x = 150 + i * 170, y = 120 + (i % 3) * 60; ctx.beginPath(); ctx.ellipse(x, y, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 24, y - 8); ctx.lineTo(x - 24, y + 8); ctx.closePath(); ctx.fill(); }
      // burbujas
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 83) % w, (i * 137) % h, 2 + (i % 4), 0, Math.PI * 2); ctx.fill(); }
    },
    piso(ctx, w, h) {
      ctx.fillStyle = "#b9a06a"; ctx.fillRect(0, 0, w, h); // arena del lecho
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc((i * 97) % w, (i * 53) % h, 3 + (i % 5), 0, Math.PI * 2); ctx.fill(); }
    },
  },

  /* 6 ----------------------------------------------------------------- */
  {
    id: "bepsa-espana",
    nombre: "Bepsa España (frente al Biggie)",
    descripcion: "La calle al costado, frente al Biggie, al atardecer.",
    ambiente: "#39406e",
    fondo(ctx, w, h) {
      ctx.fillStyle = _grad(ctx, 0, 0, 0, h, [[0, "#3a4a73"], [0.7, "#8a6a9a"], [1, "#e0935a"]]);
      ctx.fillRect(0, 0, w, h); // atardecer
      // local Biggie (rojo)
      ctx.fillStyle = "#d6202a"; ctx.fillRect(120, 150, 520, h);
      ctx.fillStyle = "#fff6cf"; // vidrieras iluminadas
      for (let i = 0; i < 4; i++) ctx.fillRect(150 + i * 120, 250, 90, 120);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(200, 100, 360, 46); // cartel
      ctx.fillStyle = "#d6202a"; ctx.font = "bold 34px Arial"; ctx.textAlign = "center";
      ctx.fillText("BIGGIE", 380, 136);
      // estacionamiento al costado con un par de autos
      _auto(ctx, 720, 330, "#2b2b2b"); _auto(ctx, 830, 330, "#f0f0f0");
      // farolas encendidas
      ctx.strokeStyle = "#2a2f3a"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(690, h); ctx.lineTo(690, 180); ctx.stroke();
      ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.arc(690, 180, 10, 0, Math.PI * 2); ctx.fill();
    },
    piso(ctx, w, h) {
      ctx.fillStyle = "#44474f"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#8b93a1"; ctx.fillRect(0, 0, w, 70); // vereda
      ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 3;
      for (let i = 30; i < w; i += 90) { ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + 45, h); ctx.stroke(); }
    },
  },
];

function buscarEscenario(id) {
  return ESCENARIOS.find((e) => e.id === id) || ESCENARIOS[0];
}

window.ESCENARIOS = ESCENARIOS;
window.buscarEscenario = buscarEscenario;

/* =============================================================================
 * personajes.js  —  Roster del torneo + clase Personaje
 * =============================================================================
 *
 * CONCEPTOS QUE SE APRENDEN ACÁ (para Dante):
 *   - Clases (POO): un "molde" para crear objetos.  -> class Personaje
 *   - Encapsulamiento: los datos (salud, fuerza) viven DENTRO del objeto.
 *   - Métodos: funciones que pertenecen a la clase (atacar, recibirDano...).
 *   - Herencia: una clase puede "heredar" de otra.  -> class Jefe extends Personaje
 *   - Arrays de objetos: el ROSTER es una lista de personajes.
 *   - Objetos literales: cada ficha { nombre, colores, stats } es un objeto.
 *
 * Esto es la EVOLUCIÓN natural de tu "pelea_final.js":
 *   allá tenías `class paolo extends persona` con atacar() y recibirDaño().
 *   Acá generalizamos esa idea para 13 peleadores sin repetir código (DRY).
 *
 * CADA FICHA tiene:
 *   colores    -> paleta para dibujarlo (sprite-artista.js)
 *   rasgos     -> cómo es su cuerpo/cara (barba, lentes, gordito, etc.)
 *   stats      -> valores que usa el MOTOR de pelea (vida, fuerza, vel, defensa)
 *   atributos  -> valores 0..100 SOLO para mostrar en la ficha (ataque, maná...)
 *   especial   -> su golpe especial
 *   frases     -> frases de victoria (se elige una al azar)
 * ========================================================================== */

const ROSTER = [
  {
    id: "dante", nombre: "Dante", apodo: "El Pasante",
    descripcion: "El protagonista. Equilibrado y muy inteligente: aprende en cada pelea. Pelo ondulado negro, lentes redondos y hoodie celeste. Mide 1,80 m.",
    colores: { piel: "#e7b48a", pelo: "#2b2b2b", ropa: "#2bb3ff", detalle: "#0a2540", aura: "#7fd4ff" },
    rasgos: { cuerpo: "normal", pelo: "ondulado", lentes: "redondos", lentesColor: "#141414" },
    stats: { salud: 110, fuerza: 11, velocidad: 7, defensa: 2 },
    atributos: { ataque: 62, defensa: 55, especial: 70, mana: 65, estamina: 68, poder: 60, fuerza: 58, inteligencia: 80 },
    especial: { nombre: "Primer Commit", descripcion: "Un golpe limpio que nunca falla.", dano: 26 },
    frases: ["¡Mi primer deploy sin romper nada!", "No cebo tereré.", "No compro empanada."],
  },
  {
    id: "panza", nombre: "Panza", apodo: "Máquina de Chamba",
    descripcion: "El jefe. Tanque pesado que pega como camión. Gordito, pelo lacio, lentes cuadrados claros y remera negra con un diseño naranja de Dragon Ball en el pecho.",
    colores: { piel: "#d9a06b", pelo: "#1a1a1a", ropa: "#141414", detalle: "#111111", aura: "#ffe08a" },
    rasgos: { cuerpo: "gordito", pelo: "lacio", lentes: "cuadrados", lentesColor: "#d6d6d6", pecho: "dragonball" },
    stats: { salud: 130, fuerza: 15, velocidad: 4, defensa: 5 },
    atributos: { ataque: 85, defensa: 82, especial: 88, mana: 60, estamina: 90, poder: 92, fuerza: 95, inteligencia: 78 },
    especial: { nombre: "Deploy a Producción (un viernes)", descripcion: "Caos máximo: daño enorme con riesgo.", dano: 34 },
    frases: ["A chambear, no hay descanso.", "La chamba primero.", "Puro trabajo, cero excusas."],
  },
  {
    id: "paolo", nombre: "Paolo", apodo: "El Grone",
    descripcion: "Gordito, moreno oscuro y con barba completa. Agresivo y ruidoso. Su especial es un aplauso demoledor en dúo con Felix. Remera azul, pantalón negro.",
    colores: { piel: "#7a4a2e", pelo: "#101010", ropa: "#2b6fd4", detalle: "#111111", aura: "#b57bff" },
    rasgos: { cuerpo: "gordito", barba: "completa" },
    stats: { salud: 100, fuerza: 14, velocidad: 6, defensa: 1 },
    atributos: { ataque: 88, defensa: 45, especial: 90, mana: 70, estamina: 80, poder: 85, fuerza: 86, inteligencia: 55 },
    especial: { nombre: "Aplausos con Felix", descripcion: "Un aplauso ensordecedor en dúo. Potentísimo.", dano: 33 },
    frases: ["¡QUE PURETE!", "Aplausos para todos.", "Con Felix somos letales."],
  },
  {
    id: "juanma", nombre: "Juanma", apodo: "El Moreno",
    descripcion: "Arquitecto defensivo: aguanta todo. Moreno claro, remera gris con detalles lilas de Dinelco y pantalón negro.",
    colores: { piel: "#b07a50", pelo: "#101010", ropa: "#8b9099", detalle: "#111111", detalleRopa: "#b388e0", aura: "#79a9ff" },
    rasgos: { cuerpo: "normal" },
    stats: { salud: 120, fuerza: 9, velocidad: 5, defensa: 6 },
    atributos: { ataque: 55, defensa: 90, especial: 65, mana: 72, estamina: 70, poder: 68, fuerza: 60, inteligencia: 88 },
    especial: { nombre: "Muro de Contención", descripcion: "Se blinda y contraataca.", dano: 22 },
    frases: ["Eso no pasa el code review.", "¿Sí pío?", "Arquitectura sólida."],
  },
  {
    id: "cayo", nombre: "Cayo", apodo: "El Anti Chamba",
    descripcion: "Gordito relajado, con barba completa, pelo claro y camisa hawaiana cremita. Vive para el POS... y para no laburar.",
    colores: { piel: "#e7b48a", pelo: "#b07a3c", ropa: "#f3ecdd", detalle: "#111111", detalleRopa: "#2bb37f", aura: "#b6ff9e" },
    rasgos: { cuerpo: "gordito", barba: "completa", ropaEstilo: "hawaiana" },
    stats: { salud: 95, fuerza: 8, velocidad: 10, defensa: 1 },
    atributos: { ataque: 50, defensa: 50, especial: 72, mana: 55, estamina: 45, poder: 58, fuerza: 55, inteligencia: 70 },
    especial: { nombre: "Combo Relámpago", descripcion: "Tres golpes en un parpadeo.", dano: 24 },
    frases: ["¡Viejooo, vieeejooo!", "No se diga más.", "El POS quedó impecable."],
  },
  {
    id: "albert", nombre: "Albert", apodo: "El Fachas",
    descripcion: "Cerebral y canchero: barba, tatuajes y un vaper colgado al cuello. Golpes normales flojos, pero especiales demoledores.",
    colores: { piel: "#d6a279", pelo: "#2a2a2a", ropa: "#8b5cf6", detalle: "#3b1d6b", aura: "#c7a8ff" },
    rasgos: { cuerpo: "normal", barba: "completa", tatuajes: true, accesorio: "vape" },
    stats: { salud: 100, fuerza: 10, velocidad: 6, defensa: 2 },
    atributos: { ataque: 60, defensa: 55, especial: 85, mana: 80, estamina: 62, poder: 78, fuerza: 58, inteligencia: 90 },
    especial: { nombre: "Refactor Total", descripcion: "Rehace la pelea a su favor.", dano: 32 },
    frases: ["Lo reescribí mejor.", "Puro fachas.", "Dejame vapear tranquilo."],
  },
  {
    id: "guille", nombre: "Guille", apodo: "El Guille",
    descripcion: "Full-stack versátil, con barba. Hace de todo un poco. Campera naranja.",
    colores: { piel: "#e2aa7e", pelo: "#241a12", ropa: "#ff7a1a", detalle: "#7a3200", aura: "#ffc08a" },
    rasgos: { cuerpo: "normal", barba: "completa" },
    stats: { salud: 110, fuerza: 11, velocidad: 6, defensa: 3 },
    atributos: { ataque: 68, defensa: 62, especial: 70, mana: 68, estamina: 72, poder: 70, fuerza: 66, inteligencia: 82 },
    especial: { nombre: "Doble Pantalla", descripcion: "Ataca por dos frentes a la vez.", dano: 25 },
    frases: ["Me gusta la leche del Coco.", "Front y back, todo mío.", "Full-stack sin miedo."],
  },
  {
    id: "fer", nombre: "Fer", apodo: "OnlyFer",
    descripcion: "Obsesión total con la UI/UX: golpes precisos y críticos. Poca vida, mucho daño. Uniforme teal.",
    colores: { piel: "#d8a97d", pelo: "#20120a", ropa: "#0fb5ae", detalle: "#064e4b", aura: "#7fe9e4" },
    rasgos: { cuerpo: "normal" },
    stats: { salud: 95, fuerza: 13, velocidad: 7, defensa: 1 },
    atributos: { ataque: 80, defensa: 45, especial: 82, mana: 60, estamina: 65, poder: 72, fuerza: 70, inteligencia: 85 },
    especial: { nombre: "Hotfix Certero", descripcion: "Apunta al punto débil exacto.", dano: 29 },
    frases: ["La UI/UX primero.", "La experiencia debe mejorar.", "Pixel perfect."],
  },
  {
    id: "oliver", nombre: "Oliver", apodo: "El bOssLiver",
    descripcion: "Jefe impredecible, moreno claro, con ropa azul y pantalón cremita. Daño variable.",
    colores: { piel: "#b07a50", pelo: "#111111", ropa: "#2b6fd4", detalle: "#e0d2b0", aura: "#378add" },
    rasgos: { cuerpo: "normal" },
    stats: { salud: 105, fuerza: 12, velocidad: 7, defensa: 2 },
    atributos: { ataque: 72, defensa: 58, especial: 78, mana: 66, estamina: 70, poder: 80, fuerza: 68, inteligencia: 75 },
    especial: { nombre: "Bug Inesperado", descripcion: "Pasa algo raro... y duele.", dano: 27 },
    frases: ["¿Cómo vas, se llega pío?", "Claude, mi besto friendo.", "Esto está turbio."],
  },
  {
    id: "felix", nombre: "Felix", apodo: "El de Ciberseguridad",
    descripcion: "Flaco, ropa gris temática anime, pantalón negro ajustado. Se blinda (hardening/CSP) y contraataca.",
    colores: { piel: "#d6a279", pelo: "#3a2c1c", ropa: "#6b7280", detalle: "#111111", detalleRopa: "#c3e39a", aura: "#c3e39a" },
    rasgos: { cuerpo: "flaco", ropaEstilo: "anime" },
    stats: { salud: 115, fuerza: 9, velocidad: 5, defensa: 4 },
    atributos: { ataque: 58, defensa: 80, especial: 76, mana: 78, estamina: 60, poder: 70, fuerza: 50, inteligencia: 92 },
    especial: { nombre: "Hardening Total", descripcion: "Se blinda (CSP) y se recupera.", dano: 18, cura: 20 },
    frases: ["Hardening activado.", "CSP y listo.", "Puro CVE cerrado.", "Callate, Cayo."],
  },
  {
    id: "edu", nombre: "Edu", apodo: "El Tranquilo",
    descripcion: "Metódico y rápido, con lentes cuadrados. Todo pasa por su pipeline de pagos y checkout. Buzo cian oscuro.",
    colores: { piel: "#e2aa7e", pelo: "#1a1a1a", ropa: "#0e7490", detalle: "#083344", aura: "#67d8ef" },
    rasgos: { cuerpo: "normal", lentes: "cuadrados", lentesColor: "#141414" },
    stats: { salud: 100, fuerza: 10, velocidad: 9, defensa: 2 },
    atributos: { ataque: 62, defensa: 65, especial: 72, mana: 70, estamina: 85, poder: 66, fuerza: 60, inteligencia: 80 },
    especial: { nombre: "Pipeline Verde", descripcion: "Cadena de golpes sin fallar ninguno.", dano: 26 },
    frases: ["Checkout ok.", "Pagos ok.", "Build passing. Siempre."],
  },
  {
    id: "tobi", nombre: "Tobi", apodo: "El Niño P",
    descripcion: "Muy flaco, de lentes y ropa negra. Ágil; maneja los tiempos... y las trabas.",
    colores: { piel: "#e7b48a", pelo: "#2b2b2b", ropa: "#141414", detalle: "#111111", aura: "#ffb0dc" },
    rasgos: { cuerpo: "flaco", lentes: "cuadrados", lentesColor: "#141414" },
    stats: { salud: 105, fuerza: 9, velocidad: 8, defensa: 3 },
    atributos: { ataque: 55, defensa: 55, especial: 74, mana: 75, estamina: 68, poder: 60, fuerza: 45, inteligencia: 85 },
    especial: { nombre: "Daily Interminable", descripcion: "Habla tanto que aturde al rival.", dano: 23 },
    frases: ["Trabas feas y maduras.", "¿Pesa más que un pollo?", "¿Cruza la calle sola?"],
  },
  {
    id: "pame", nombre: "Pame", apodo: "La Nena",
    descripcion: "La QA del equipo: encuentra todos tus bugs y los explota. Silueta femenina para distinguirla del resto. Traje magenta y negro.",
    colores: { piel: "#d8a97d", pelo: "#101010", ropa: "#d6246e", detalle: "#111111", aura: "#ff7ab6" },
    rasgos: { cuerpo: "femenino" },
    stats: { salud: 100, fuerza: 12, velocidad: 7, defensa: 3 },
    atributos: { ataque: 76, defensa: 60, especial: 80, mana: 68, estamina: 72, poder: 74, fuerza: 62, inteligencia: 88 },
    especial: { nombre: "Caso de Prueba Límite", descripcion: "Rompe tu defensa con el peor escenario.", dano: 30 },
    frases: ["Tobi, hacé esto.", "Oki, Oscar.", "Trabajé, Negro Paolo.", "Hagamos asado.", "Mis amigas les invitan."],
  },

  {
    id: "zambobo", nombre: "Zambobo", apodo: "El Hacker",
    descripcion: "Peleador rápido e inteligente, con lentes y ropa verde.",
    colores: { piel: "#e7b48a", pelo: "#111111", ropa: "#ff0000", detalle: "#111111", aura: "#ff9900" },
    rasgos: { cuerpo: "flaco", lentes: "cuadrados", lentesColor: "#141414" },
    stats: { salud: 150, fuerza: 20, velocidad: 4, defensa: 6 },
    atributos: { ataque: 75, defensa: 60, especial: 80, mana: 70, estamina: 85, poder: 75, fuerza: 65, inteligencia: 90 },
    especial: { nombre: "Hackeo Total", descripcion: "Explota las debilidades del rival.", dano: 30 },
    frases: ["¡Sistema hackeado!", "Acceso concedido.", "Encontré tu vulnerabilidad."],
  },
];

/* -----------------------------------------------------------------------------
 * LA CLASE  Personaje  (molde generalizado de tu `class persona` + `paolo`)
 * -------------------------------------------------------------------------- */
class Personaje {
  constructor(ficha) {
    this.id = ficha.id;
    this.nombre = ficha.nombre;
    this.apodo = ficha.apodo;
    this.descripcion = ficha.descripcion;
    this.colores = ficha.colores;
    this.rasgos = ficha.rasgos || {};
    this.atributos = ficha.atributos || {};
    this.especial = ficha.especial;
    this.frases = ficha.frases || ["¡Gané!"];

    this.fuerza = ficha.stats.fuerza;
    this.velocidad = ficha.stats.velocidad;
    this.defensa = ficha.stats.defensa;
    this.saludMaxima = ficha.stats.salud;
    this.salud = ficha.stats.salud;
    this.energia = 0;
  }

  estaVivo() { return this.salud > 0; }

  /** Recibe daño; la defensa resta parte (mínimo 1). Versión mejorada de recibirDaño(). */
  recibirDano(cantidad, bloqueando = false) {
    const danoBase = Math.max(1, cantidad - this.defensa);
    const danoReal = bloqueando ? Math.ceil(danoBase / 2) : danoBase;
    this.salud = Math.max(0, this.salud - danoReal);
    this.energia = Math.min(100, this.energia + 8);
    return danoReal;
  }

  /** Ataque normal: el que ataca llama a recibirDano() del otro (como en pelea_final.js). */
  atacar(objetivo, bloqueando = false) {
    const danoReal = objetivo.recibirDano(this.fuerza, bloqueando);
    this.energia = Math.min(100, this.energia + 12);
    return danoReal;
  }

  puedeEspecial() { return this.energia >= 100; }

  usarEspecial(objetivo) {
    if (!this.puedeEspecial()) return null; // guard clause
    const danoReal = objetivo.recibirDano(this.especial.dano);
    if (this.especial.cura) {
      this.salud = Math.min(this.saludMaxima, this.salud + this.especial.cura);
    }
    this.energia = 0;
    return danoReal;
  }

  reset() { this.salud = this.saludMaxima; this.energia = 0; }

  porcentajeVida() { return this.salud / this.saludMaxima; }

  /** Elige una frase de victoria al azar (recorre el array de frases). */
  fraseGanador() {
    return this.frases[Math.floor(Math.random() * this.frases.length)];
  }
}

/* HERENCIA (ejemplo didáctico, como tu `class paolo extends persona`). */
class Jefe extends Personaje {
  constructor(ficha) {
    super(ficha);     // reutiliza TODO el constructor de Personaje
    this.fuerza += 5; // ...y lo hace más fuerte
    this.esJefe = true;
  }
}

/** Busca una ficha por id (.find recorre el array). */
function buscarFicha(id) {
  return ROSTER.find((ficha) => ficha.id === id);
}

window.ROSTER = ROSTER;
window.Personaje = Personaje;
window.Jefe = Jefe;
window.buscarFicha = buscarFicha;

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
 *   Acá generalizamos esa idea para que sirva para 13 peleadores distintos
 *   sin repetir código (principio DRY: Don't Repeat Yourself).
 * ========================================================================== */

/* -----------------------------------------------------------------------------
 * 1) EL ROSTER  (los datos de cada peleador)
 * -----------------------------------------------------------------------------
 * Es un ARRAY (lista) de OBJETOS. Cada objeto es una "ficha de personaje".
 * Separar los DATOS (esta lista) de la LÓGICA (la clase Personaje de abajo)
 * es una buena práctica: podés agregar o editar peleadores sin tocar el motor.
 *
 * stats:  salud    = cuánta vida tiene
 *         fuerza   = cuánto daño hace un golpe normal
 *         velocidad= cuánto se mueve por fotograma
 *         defensa  = cuánto daño le resta a cada golpe que recibe
 *
 * colores: paleta que usa el "artista de sprites" para dibujarlo (sprite-artista.js)
 * -------------------------------------------------------------------------- */
const ROSTER = [
  {
    id: "dante", nombre: "Dante", apodo: "El Pasante",
    descripcion: "El protagonista. Equilibrado y aprende rápido: cada pelea lo hace mejor. Viste hoodie celeste y auriculares.",
    colores: { piel: "#e7b48a", pelo: "#2b2b2b", ropa: "#2bb3ff", detalle: "#0a2540", aura: "#7fd4ff" },
    stats: { salud: 110, fuerza: 11, velocidad: 7, defensa: 2 },
    especial: { nombre: "Primer Commit", descripcion: "Un golpe limpio que nunca falla.", dano: 26 },
    frase: "¡Mi primer deploy sin romper nada!",
  },
  {
    id: "panza", nombre: "Panza", apodo: "El Jefe",
    descripcion: "Tanque pesado: mucha vida y pega durísimo, pero es lento. Camisa dorada y actitud de líder.",
    colores: { piel: "#d9a06b", pelo: "#1a1a1a", ropa: "#d4af37", detalle: "#3a2b00", aura: "#ffe08a" },
    stats: { salud: 130, fuerza: 15, velocidad: 4, defensa: 5 },
    especial: { nombre: "Deploy a Producción (un viernes)", descripcion: "Caos máximo: daño enorme con riesgo.", dano: 34 },
    frase: "En mi guardia no se cae el sistema.",
  },
  {
    id: "paolo", nombre: "Paolo", apodo: "El Gritón",
    descripcion: "El peleador original de tu primer código. Agresivo, pega fuerte y poca defensa. Buzo rojo y negro.",
    colores: { piel: "#e0a97e", pelo: "#101010", ropa: "#e23b3b", detalle: "#111111", aura: "#ff8080" },
    stats: { salud: 100, fuerza: 14, velocidad: 6, defensa: 1 },
    especial: { nombre: "Puretazo", descripcion: "Un grito ensordecedor que aturde.", dano: 28 },
    frase: "¡QUE PURETE!", // easter egg: viene tal cual de pelea_final.js
  },
  {
    id: "juanma", nombre: "Juanma", apodo: "El Arquitecto",
    descripcion: "Defensivo y estratega. Aguanta todo. Chaleco azul de ingeniero.",
    colores: { piel: "#d8a97d", pelo: "#3b2c1a", ropa: "#1f6feb", detalle: "#0b2a5b", aura: "#79a9ff" },
    stats: { salud: 120, fuerza: 9, velocidad: 5, defensa: 6 },
    especial: { nombre: "Muro de Contención", descripcion: "Se blinda y contraataca.", dano: 22 },
    frase: "Eso no pasa el code review.",
  },
  {
    id: "cayo", nombre: "Cayo", apodo: "El Veloz",
    descripcion: "El más rápido del torneo. Golpes livianos pero encadena combos. Remera verde y vincha amarilla.",
    colores: { piel: "#e7b48a", pelo: "#1f1f1f", ropa: "#28c76f", detalle: "#116b3a", aura: "#b6ff9e" },
    stats: { salud: 95, fuerza: 8, velocidad: 10, defensa: 1 },
    especial: { nombre: "Combo Relámpago", descripcion: "Tres golpes en un parpadeo.", dano: 24 },
    frase: "Demasiado lento.",
  },
  {
    id: "albert", nombre: "Albert", apodo: "El Refactor",
    descripcion: "Cerebral. Golpes normales flojos, pero especiales demoledores. Túnica púrpura.",
    colores: { piel: "#d6a279", pelo: "#2a2a2a", ropa: "#8b5cf6", detalle: "#3b1d6b", aura: "#c7a8ff" },
    stats: { salud: 100, fuerza: 10, velocidad: 6, defensa: 2 },
    especial: { nombre: "Refactor Total", descripcion: "Rehace la pelea a su favor.", dano: 32 },
    frase: "Lo reescribí mejor.",
  },
  {
    id: "guille", nombre: "Guille", apodo: "El Full-Stack",
    descripcion: "Versátil: hace de todo un poco. Campera naranja.",
    colores: { piel: "#e2aa7e", pelo: "#241a12", ropa: "#ff7a1a", detalle: "#7a3200", aura: "#ffc08a" },
    stats: { salud: 110, fuerza: 11, velocidad: 6, defensa: 3 },
    especial: { nombre: "Doble Pantalla", descripcion: "Ataca por dos frentes a la vez.", dano: 25 },
    frase: "Front y back, todo mío.",
  },
  {
    id: "fer", nombre: "Fer", apodo: "Precisión",
    descripcion: "Golpes certeros y críticos. Poca vida, mucho daño. Uniforme teal.",
    colores: { piel: "#d8a97d", pelo: "#20120a", ropa: "#0fb5ae", detalle: "#064e4b", aura: "#7fe9e4" },
    stats: { salud: 95, fuerza: 13, velocidad: 7, defensa: 1 },
    especial: { nombre: "Hotfix Certero", descripcion: "Apunta al punto débil exacto.", dano: 29 },
    frase: "Corregido al primer intento.",
  },
  {
    id: "oliver", nombre: "Oliver", apodo: "El Impredecible",
    descripcion: "Nunca sabés qué va a hacer. Daño variable. Remera lima.",
    colores: { piel: "#e7b48a", pelo: "#111", ropa: "#aeea00", detalle: "#4b5e00", aura: "#e6ff7a" },
    stats: { salud: 105, fuerza: 12, velocidad: 7, defensa: 2 },
    especial: { nombre: "Bug Inesperado", descripcion: "Pasa algo raro... y duele.", dano: 27 },
    frase: "Ni yo sé cómo lo hice.",
  },
  {
    id: "felix", nombre: "Felix", apodo: "El Tranquilo",
    descripcion: "Paciente y resistente. Se recupera de a poco. Chaleco verde oliva.",
    colores: { piel: "#d6a279", pelo: "#3a2c1c", ropa: "#5b7c3a", detalle: "#2c3d1c", aura: "#c3e39a" },
    stats: { salud: 115, fuerza: 9, velocidad: 5, defensa: 4 },
    especial: { nombre: "Code Review Zen", descripcion: "Respira hondo y se cura un poco.", dano: 18, cura: 20 },
    frase: "Sin apuro, pero sin pausa.",
  },
  {
    id: "edu", nombre: "Edu", apodo: "El Pipeline",
    descripcion: "Rápido y metódico. Todo pasa por su línea de montaje. Buzo cian oscuro.",
    colores: { piel: "#e2aa7e", pelo: "#1a1a1a", ropa: "#0e7490", detalle: "#083344", aura: "#67d8ef" },
    stats: { salud: 100, fuerza: 10, velocidad: 9, defensa: 2 },
    especial: { nombre: "Pipeline Verde", descripcion: "Cadena de golpes sin fallar ninguno.", dano: 26 },
    frase: "Build passing. Siempre.",
  },
  {
    id: "tobi", nombre: "Tobi", apodo: "El Scrum Master",
    descripcion: "Ágil y organizado. Maneja los tiempos de la pelea. Remera rosa y azul.",
    colores: { piel: "#e7b48a", pelo: "#2b2b2b", ropa: "#ec4899", detalle: "#1f3a8a", aura: "#ffb0dc" },
    stats: { salud: 105, fuerza: 9, velocidad: 8, defensa: 3 },
    especial: { nombre: "Daily Interminable", descripcion: "Habla tanto que aturde al rival.", dano: 23 },
    frase: "¿Alguna traba? La tuya.",
  },
  {
    id: "pame", nombre: "Pame", apodo: "La QA",
    descripcion: "Encuentra todos tus fallos y los explota. Precisa e implacable. Traje magenta y negro.",
    colores: { piel: "#d8a97d", pelo: "#101010", ropa: "#d6246e", detalle: "#111", aura: "#ff7ab6" },
    stats: { salud: 100, fuerza: 12, velocidad: 7, defensa: 3 },
    especial: { nombre: "Caso de Prueba Límite", descripcion: "Rompe tu defensa con el peor escenario.", dano: 30 },
    frase: "Encontré tu bug.",
  },
];

/* -----------------------------------------------------------------------------
 * 2) LA CLASE  Personaje
 * -----------------------------------------------------------------------------
 * Un "molde". Con `new Personaje(ficha)` creamos un peleador concreto.
 * Es la versión generalizada de tu `class persona` + `class paolo`.
 * -------------------------------------------------------------------------- */
class Personaje {
  /**
   * El CONSTRUCTOR corre una vez, cuando hacés `new Personaje(...)`.
   * Recibe la "ficha" (un objeto del ROSTER) y guarda sus datos en `this`.
   * `this` = "este objeto en particular".
   */
  constructor(ficha) {
    this.id = ficha.id;
    this.nombre = ficha.nombre;
    this.apodo = ficha.apodo;
    this.descripcion = ficha.descripcion;
    this.colores = ficha.colores;
    this.especial = ficha.especial;
    this.frase = ficha.frase;

    // Copiamos los stats base y guardamos la salud máxima aparte,
    // para poder dibujar la barra de vida (salud actual / salud máxima).
    this.fuerza = ficha.stats.fuerza;
    this.velocidad = ficha.stats.velocidad;
    this.defensa = ficha.stats.defensa;
    this.saludMaxima = ficha.stats.salud;
    this.salud = ficha.stats.salud;

    // "Barra de especial": se llena golpeando. Cuando llega a 100 podés usar el especial.
    this.energia = 0;
  }

  /* --- MÉTODOS: cosas que el personaje "sabe hacer" --- */

  /** ¿Sigue en pie? (condicional: devuelve true/false) */
  estaVivo() {
    return this.salud > 0;
  }

  /**
   * Recibe daño. La defensa resta parte del golpe (mínimo 1 de daño).
   * Esto es la versión mejorada de tu `recibirDaño(cantidad)`.
   */
  recibirDano(cantidad) {
    const danoReal = Math.max(1, cantidad - this.defensa);
    this.salud = Math.max(0, this.salud - danoReal); // nunca baja de 0
    this.energia = Math.min(100, this.energia + 8);  // recibir golpes también carga energía
    return danoReal; // devolvemos cuánto dolió, para mostrarlo en pantalla
  }

  /**
   * Ataque normal contra un objetivo. Igual que en pelea_final.js:
   * el que ataca llama a recibirDano() del otro.
   */
  atacar(objetivo) {
    const danoReal = objetivo.recibirDano(this.fuerza);
    this.energia = Math.min(100, this.energia + 12); // atacar carga la barra de especial
    return danoReal;
  }

  /** ¿Tiene energía suficiente para el especial? */
  puedeEspecial() {
    return this.energia >= 100;
  }

  /**
   * Usa el especial (gasta toda la energía). Algunos curan además de pegar.
   */
  usarEspecial(objetivo) {
    if (!this.puedeEspecial()) return null; // guard clause: si no puede, no hace nada
    const danoReal = objetivo.recibirDano(this.especial.dano);
    if (this.especial.cura) {
      this.salud = Math.min(this.saludMaxima, this.salud + this.especial.cura);
    }
    this.energia = 0;
    return danoReal;
  }

  /** Vuelve a dejar al personaje como nuevo (para reiniciar la pelea). */
  reset() {
    this.salud = this.saludMaxima;
    this.energia = 0;
  }

  /** Porcentaje de vida (0 a 1), útil para dibujar la barra. */
  porcentajeVida() {
    return this.salud / this.saludMaxima;
  }
}

/* -----------------------------------------------------------------------------
 * 3) HERENCIA (ejemplo didáctico)
 * -----------------------------------------------------------------------------
 * `extends` hace que una clase herede todo de otra y le agregue/cambie cosas.
 * Tal como en tu `class paolo extends persona`. `super(...)` llama al
 * constructor del "padre". Acá mostramos un Jefe que pega más fuerte.
 * (No lo usamos en el juego; está para que veas CÓMO se hereda.)
 * -------------------------------------------------------------------------- */
class Jefe extends Personaje {
  constructor(ficha) {
    super(ficha);        // reutiliza TODO el constructor de Personaje
    this.fuerza += 5;    // ...y además lo hace más fuerte
    this.esJefe = true;
  }
}

/* -----------------------------------------------------------------------------
 * 4) Ayudante: buscar una ficha por id (usa un ciclo/búsqueda en el array)
 * -------------------------------------------------------------------------- */
function buscarFicha(id) {
  // .find() recorre el array y devuelve el primer elemento que cumpla la condición
  return ROSTER.find((ficha) => ficha.id === id);
}

/* Exponemos todo en `window` para que los otros archivos (sin módulos) lo usen. */
window.ROSTER = ROSTER;
window.Personaje = Personaje;
window.Jefe = Jefe;
window.buscarFicha = buscarFicha;

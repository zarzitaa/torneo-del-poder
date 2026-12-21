# 🎓 Roadmap de conceptos — Torneo del Poder

Esta guía conecta **cada concepto de programación** con **el lugar exacto del
código** donde lo usamos. La idea es que puedas abrir el archivo, buscar el
comentario y ver el concepto "en acción".

> Partimos de tu primer código, [`pelea_final.js`](pelea_final.js) (clases
> `persona`/`paolo` con `atacar()` y `recibirDaño()`), y lo hicimos crecer hasta
> un juego completo con gráficos 3D. Todo lo nuevo es una **extensión** de lo
> que ya sabías.

---

## 1. Programación Orientada a Objetos (POO)

| Concepto | Qué es | Dónde mirar |
|---|---|---|
| **Clase** | Un molde para crear objetos | `class Personaje` en [`src/personajes.js`](src/personajes.js) |
| **Objeto / instancia** | Algo creado con `new` a partir del molde | `new Personaje(ficha)` en [`src/main.js`](src/main.js) |
| **`constructor`** | Código que corre al crear el objeto | dentro de `Personaje` |
| **`this`** | "este objeto en particular" | `this.salud = ...` |
| **Métodos** | Funciones que pertenecen a la clase | `atacar()`, `recibirDano()`, `usarEspecial()` |
| **Encapsulamiento** | Los datos viven dentro del objeto | la vida/energía están en el Personaje, no sueltas |
| **Herencia (`extends`, `super`)** | Una clase hereda de otra | `class Jefe extends Personaje` en `personajes.js` |
| **Composición** | Un objeto que *tiene* otros objetos | `Combate` tiene dos `Lado`, y cada `Lado` tiene un `Personaje` (en [`src/motor.js`](src/motor.js)) |

> 💡 **Herencia vs Composición:** el `Jefe` *es un* Personaje (herencia). El
> `Combate` *tiene* Personajes (composición). Las dos son válidas; se usa cada
> una según la relación.

---

## 2. Lógica, ciclos y condicionales

| Concepto | Dónde mirar |
|---|---|
| **Condicionales (`if`)** | `estaVivo()` devuelve `salud > 0`; los `if` de `atacar()` en `motor.js` |
| **Guard clause** (salir temprano) | `if (!this.puedeEspecial()) return null;` en `usarEspecial()` |
| **Ciclo `for ... of`** | recorrer `[this.a, this.b]` en `Combate.actualizar()` |
| **Ciclo `for` clásico** | dibujar la cuadrícula del piso en `escenario.js` (`_lienzoPiso`) |
| **Recorrer al revés** | borrar efectos en `escenario._actualizarEfectos()` |
| **Métodos de array** | `.find()` en `buscarFicha()`, `.forEach()` al crear las tarjetas (`ui.js`) |
| **`Math`** | `Math.max`, `Math.min` (limitar vida), `Math.sin` (animar), `Math.random` (IA) |

---

## 3. Datos: arrays y objetos

- El **ROSTER** (`personajes.js`) es un **array de objetos**: una lista donde
  cada elemento es la "ficha" de un peleador `{ nombre, colores, stats, ... }`.
- Separar **datos** (el ROSTER) de la **lógica** (la clase `Personaje`) permite
  agregar o editar peleadores **sin tocar el motor del juego**.

---

## 4. Funciones

- **Funciones normales**: `iniciar()`, `comenzarPelea()`, `bucle()` en `main.js`.
- **Funciones flecha** (`=>`): callbacks en eventos y en `.find()/.forEach()`.
- **Callbacks**: a la UI le pasamos funciones ("cuando toquen PELEAR, hacé esto")
  → `construirSeleccion(ROSTER, comenzarPelea)`.

---

## 5. El navegador (DOM y eventos)

| Concepto | Dónde |
|---|---|
| **DOM** (elementos HTML desde JS) | `document.getElementById`, `createElement` en `ui.js` |
| **Eventos de teclado** | `keydown` / `keyup` en [`src/controles.js`](src/controles.js) |
| **Eventos de click** | botones PELEAR / Revancha en `ui.js` |
| **`Set`** (estructura de datos) | teclas apretadas ahora mismo, en `controles.js` |
| **`setTimeout`** | borrar el texto de daño; mostrar el cartel de ganador |

---

## 6. Gráficos: Canvas 2D + Three.js (3D)

| Concepto | Dónde |
|---|---|
| **Canvas 2D** | dibujar al peleador con formas en [`src/sprite-artista.js`](src/sprite-artista.js) |
| **Sprite 2D dentro de 3D** | el dibujo 2D se pega como **textura** sobre un **plano 3D** (`LuchadorVisual` en `escenario.js`) |
| **Three.js: Scene / Camera / Renderer** | los 3 ingredientes, en `escenario.js` |
| **Espejar (flip)** | invertir el plano en X para mirar al rival (`plano.scale.x`) |
| **`CanvasTexture` + `needsUpdate`** | avisar a Three.js que la imagen cambió cada frame |

---

## 7. El corazón de todo juego: el *game loop*

En `main.js`, la función `bucle()` se repite ~60 veces por segundo con
`requestAnimationFrame`. Cada vuelta hace **siempre lo mismo**:

```
1. Leer la entrada (teclado)
2. Actualizar la lógica (motor: vida, posiciones, IA)   ← usa "dt"
3. Reaccionar a eventos (golpe, especial, KO)
4. Dibujar (UI + escenario 3D)
```

- **`dt` (delta time)**: segundos entre un frame y el siguiente. Multiplicar los
  movimientos por `dt` hace que el juego corra **a la misma velocidad en
  cualquier computadora**.
- **Máquina de estados**: la pelea está en `"pelea"` o `"terminado"`
  (`Combate.estado`). Es una idea que vas a ver en TODOS lados.

---

## 8. Ideas de buen diseño que aplicamos

- **Separación de responsabilidades**: la **lógica** (`motor.js`) no sabe nada
  de **gráficos** (`escenario.js`). Podés cambiar el dibujo sin romper las
  reglas, y viceversa.
- **DRY (Don't Repeat Yourself)**: un solo `ArtistaSprite` dibuja a los 13
  peleadores cambiando solo la paleta de colores.
- **Datos vs código**: el ROSTER son datos; la clase es código.

---

## 9. Próximos retos para vos 🚀

Ordenados de más fácil a más difícil. Probá uno por uno:

1. **Agregá un personaje nuevo** al ROSTER (copiá una ficha y cambiá los datos).
   *(Conceptos: objetos, arrays.)*
2. **Cambiá los colores o los stats** de alguien y mirá cómo afecta la pelea.
3. **Nueva pose**: agregá una pose `"bloquear"` en `sprite-artista.js` y una
   tecla para usarla. *(Conceptos: condicionales, eventos.)*
4. **Salto**: agregá posición vertical (`y`) y gravedad en el motor.
   *(Conceptos: física simple, `dt`.)*
5. **Mejor IA**: que la CPU bloquee o retroceda a veces. *(Conceptos: lógica.)*
6. **Mejor de 3 rounds**: lleva un contador de rounds ganados.
   *(Conceptos: estado, máquina de estados.)*
7. **Sonidos** con `new Audio(...)` al golpear. *(Conceptos: API del navegador.)*

Cada reto toca un concepto nuevo. Si uno te traba, volvé a este archivo y buscá
dónde se usa algo parecido. ¡Suerte, Dante! 💪

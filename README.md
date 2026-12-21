# ⚔️ Torneo del Poder

Un **simulador de pelea 2D-en-3D** estilo *Super Smash Bros 64 + Street Fighter /
Mortal Kombat*, hecho con **JavaScript puro** y **Three.js**. Es el proyecto de
aprendizaje de **Dante**: arranca en la POO de [`pelea_final.js`](pelea_final.js)
y crece hasta un juego completo, **todo comentado en español** para entender
cada concepto.

![estilo](https://img.shields.io/badge/stack-JS%20%2B%20Three.js-2bb3ff)

## ▶️ Cómo jugar

> ⚠️ El juego carga los `src/*.js` como archivos locales. Abrir `index.html` con
> doble clic (`file://`) **puede no funcionar** por seguridad del navegador.
> Lo más simple es levantar un servidor local:

```powershell
# Opción A: con Python (viene en Windows/Mac/Linux)
python -m http.server 8000
```

```powershell
# Opción B: con Node (si tenés npx)
npx serve .
```

Después abrí: **http://localhost:8000**

(La primera vez necesita internet para bajar Three.js desde el CDN.)

### Controles

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Moverse | `A` / `D` | `←` / `→` |
| Golpe normal | `J` | `,` |
| Especial (barra celeste llena) | `K` | `.` |

- **1 Jugador**: peleás contra la CPU.
- **2 Jugadores**: cada uno maneja un lado (botón *Modo* en la selección).
- Pegar **carga la barra de energía**. Cuando llega al 100%, usá el especial.

## 👥 Personajes

13 peleadores con stats, colores, especial y frase propios (editables en
[`src/personajes.js`](src/personajes.js)):

Dante · Panza · Paolo · Juanma · Cayo · Albert · Guille · Fer · Oliver · Felix ·
Edu · Tobi · Pame.

> Son **borradores**: cambiá nombres, colores, stats, especiales y frases a gusto.
> Tocá "ⓘ ficha" en cada tarjeta para ver su descripción y estadísticas.

## 🗺️ Escenarios

Antes de pelear elegís el lugar (dibujados en estilo propio, inspirados en
lugares reales): **Edificio Bepsa** (7 pisos + azotea), **Bepsa Lab** (piso 7),
**Frente a Automotor** (Artigas), **Estacionamiento S2**, **Costanera bajo agua**
y **Bepsa España** (frente al Biggie). Se agregan/editan en `src/escenarios.js`.

## 🗂️ Estructura del proyecto

```
torneo-del-poder/
├─ index.html            # estructura + estilos + carga de scripts
├─ pelea_final.js        # tu código original (POO base) — se conserva
├─ CONCEPTOS.md          # 👉 roadmap de conceptos ↔ código (empezá por acá)
└─ src/
   ├─ personajes.js      # ROSTER (datos) + clase Personaje (POO, herencia)
   ├─ escenarios.js      # los 6 escenarios (fondos dibujados a mano en canvas)
   ├─ sprite-artista.js  # dibuja cada peleador en 2D (canvas), con poses y rasgos
   ├─ motor.js           # LÓGICA de la pelea (vida, especiales, IA, KO)
   ├─ escenario.js       # GRÁFICOS 3D con Three.js (sprites + escenario en planos)
   ├─ controles.js       # teclado
   ├─ ui.js              # pantalla de selección + barras de vida (HUD)
   └─ main.js            # une todo + el bucle del juego (game loop)
```

**Regla de oro del diseño:** `motor.js` (la lógica) **no sabe nada** de gráficos,
y `escenario.js` (los gráficos) **no sabe** las reglas. Se comunican a través del
estado del `Combate`. Así cada parte se puede cambiar por separado.

## 📚 Para aprender

Abrí [`CONCEPTOS.md`](CONCEPTOS.md): conecta cada concepto (POO, herencia,
ciclos, condicionales, DOM, eventos, Three.js, game loop) con el lugar exacto
del código, e incluye **7 retos** para seguir practicando.

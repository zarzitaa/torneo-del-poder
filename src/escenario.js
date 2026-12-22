/* =============================================================================
 * escenario.js  —  Los GRÁFICOS 3D con Three.js
 * =============================================================================
 *
 * CONCEPTOS (para Dante):
 *   - Three.js: una librería para dibujar en 3D en el navegador (usa WebGL).
 *   - Los 3 ingredientes de toda escena 3D:
 *       1) Scene   -> el "mundo" donde ponemos cosas
 *       2) Camera  -> desde dónde miramos
 *       3) Renderer-> dibuja la escena en la pantalla, muchas veces por segundo
 *   - Sprite 2D en 3D: dibujamos al peleador en un canvas 2D (sprite-artista.js)
 *     y lo pegamos como "textura" sobre un PLANO 3D. El plano vive en el mundo
 *     3D (tiene posición, profundidad, luces), pero la imagen es 2D.
 *   - Espejar (flip): invertimos el plano en X para que el peleador mire al rival.
 *
 * Este archivo NO sabe las reglas de la pelea; solo recibe el estado del
 * Combate (posiciones y poses) y lo DIBUJA.
 * ========================================================================== */

class LuchadorVisual {
  constructor(colores, rasgos) {
    this.colores = colores;
    this.rasgos = rasgos || {};
    this.artista = new ArtistaSprite();           // el que dibuja el muñeco
    this.textura = new THREE.CanvasTexture(this.artista.canvas);
    this.textura.magFilter = THREE.NearestFilter; // bordes nítidos (look retro)

    const material = new THREE.MeshBasicMaterial({
      map: this.textura,
      transparent: true, // el fondo del canvas es transparente
    });
    const geometria = new THREE.PlaneGeometry(4, 4);
    this.plano = new THREE.Mesh(geometria, material);
    this.plano.position.y = 2; // centrado a media altura (pies en el piso)

    // Sombra: un círculo oscuro aplastado en el piso.
    const sombraMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 });
    this.sombra = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), sombraMat);
    this.sombra.rotation.x = -Math.PI / 2;
    this.sombra.position.y = 0.02;
  }

  /** Actualiza posición, espejo y la textura según la pose del Combate. */
  actualizar(lado, t) {
    this.artista.dibujar(this.colores, lado.pose, t, this.rasgos);
    this.textura.needsUpdate = true; // avisar a Three.js que la imagen cambió

    this.plano.position.x = lado.x;
    this.plano.position.y = 2 + lado.y;
    this.sombra.position.x = lado.x;
    // El arte mira a la derecha por defecto; si debe mirar a la izquierda, espejamos.
    this.plano.scale.x = lado.mirandoDerecha ? 1 : -1;
  }
}

class Escenario {
  constructor(contenedor) {
    this.contenedor = contenedor;

    // 1) RENDERER
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this._ajustarTamano();
    contenedor.appendChild(this.renderer.domElement);

    // 2) SCENE
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a1020);
    this.scene.fog = new THREE.Fog(0x0a1020, 14, 26); // neblina para dar profundidad

    // 3) CAMERA (perspectiva: lo lejano se ve más chico)
    this.camera = new THREE.PerspectiveCamera(50, this._aspecto(), 0.1, 100);
    this.camera.position.set(0, 3.2, 12);
    this.camera.lookAt(0, 2, 0);

    this._crearLuces();

    this.fondoMesh = null;  // se crean al elegir escenario (ponerEscenario)
    this.pisoMesh = null;
    this.luchadores = { a: null, b: null };
    this.efectos = []; // destellos de impacto temporales

    // Redimensionar con la ventana
    window.addEventListener("resize", () => this._ajustarTamano());
  }

  /* ----------------------------- CONSTRUCCIÓN ------------------------------ */

  _crearLuces() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const foco = new THREE.DirectionalLight(0xffffff, 0.8);
    foco.position.set(3, 10, 8);
    this.scene.add(foco);
  }

  /**
   * Pone (o cambia) el escenario. `esc` viene de escenarios.js y trae las
   * funciones `fondo(ctx,w,h)` y `piso(ctx,w,h)` que dibujan ese lugar.
   */
  ponerEscenario(esc) {
    // Color de ambiente (cielo/agua) + neblina del mismo color para profundidad.
    this.scene.background = new THREE.Color(esc.ambiente || "#0a1020");
    this.scene.fog = new THREE.Fog(esc.ambiente || "#0a1020", 16, 34);

    // Sacar el escenario anterior (si lo hubiera) y liberar su memoria.
    this._quitarMesh(this.pisoMesh);
    this._quitarMesh(this.fondoMesh);

    // PISO: dibujamos con esc.piso en un canvas y lo usamos de textura.
    const cp = document.createElement("canvas"); cp.width = cp.height = 512;
    esc.piso(cp.getContext("2d"), 512, 512);
    this.pisoMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 24),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cp) })
    );
    this.pisoMesh.rotation.x = -Math.PI / 2;
    this.scene.add(this.pisoMesh);

    // FONDO: un plano grande detrás, con esc.fondo.
    const cf = document.createElement("canvas"); cf.width = 1024; cf.height = 512;
    esc.fondo(cf.getContext("2d"), 1024, 512);
    this.fondoMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 22),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cf) })
    );
    this.fondoMesh.position.set(0, 7, -10);
    this.scene.add(this.fondoMesh);
  }

  _quitarMesh(mesh) {
    if (!mesh) return;
    this.scene.remove(mesh);
    if (mesh.material.map) mesh.material.map.dispose();
    mesh.material.dispose();
    mesh.geometry.dispose();
  }

  /* --------------------------- MONTAR PELEADORES --------------------------- */

  /** Pone a los dos peleadores elegidos en la escena. */
  montar(combate) {
    // sacar los anteriores si los hubiera
    for (const cual of ["a", "b"]) {
      if (this.luchadores[cual]) {
        this.scene.remove(this.luchadores[cual].plano, this.luchadores[cual].sombra);
      }
    }
    this.luchadores.a = new LuchadorVisual(combate.a.personaje.colores, combate.a.personaje.rasgos);
    this.luchadores.b = new LuchadorVisual(combate.b.personaje.colores, combate.b.personaje.rasgos);
    for (const cual of ["a", "b"]) {
      this.scene.add(this.luchadores[cual].plano, this.luchadores[cual].sombra);
    }
  }

  /* ------------------------------- DIBUJAR -------------------------------- */

  /**
   * Dibuja un fotograma.
   * @param {Combate} combate  el estado actual de la pelea
   * @param {number}  t        tiempo total (seg) para las animaciones
   * @param {number}  dt       delta time (seg) para los efectos
   */
  render(combate, t, dt) {
    if (this.luchadores.a) this.luchadores.a.actualizar(combate.a, t);
    if (this.luchadores.b) this.luchadores.b.actualizar(combate.b, t);

    this._actualizarEfectos(dt);
    this.renderer.render(this.scene, this.camera);
  }

  /** Destello circular cuando hay un impacto (se encoge y desaparece). */
  efectoImpacto(x, color) {
    const mat = new THREE.MeshBasicMaterial({ color: color || 0xffffff, transparent: true });
    const malla = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.5, 16), mat);
    malla.position.set(x, 2.2, 1);
    this.scene.add(malla);
    this.efectos.push({ malla, vida: 0.35, max: 0.35 });
  }

  _actualizarEfectos(dt) {
    for (let i = this.efectos.length - 1; i >= 0; i--) { // recorrer al revés para poder borrar
      const e = this.efectos[i];
      e.vida -= dt;
      const p = e.vida / e.max;
      e.malla.scale.setScalar(1 + (1 - p) * 2);
      e.malla.material.opacity = Math.max(0, p);
      if (e.vida <= 0) {
        this.scene.remove(e.malla);
        this.efectos.splice(i, 1);
      }
    }
  }

  /* ------------------------------ UTILIDADES ------------------------------ */

  /**
   * Reajusta el renderer al tamaño del contenedor. Hay que llamarlo cuando el
   * contenedor estaba oculto (display:none => tamaño 0) y recién se muestra.
   */
  redimensionar() {
    this._ajustarTamano();
  }

  _aspecto() {
    const w = this.contenedor.clientWidth || window.innerWidth;
    const h = this.contenedor.clientHeight || window.innerHeight;
    return w / h;
  }
  _ajustarTamano() {
    const w = this.contenedor.clientWidth || window.innerWidth;
    const h = this.contenedor.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    if (this.camera) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
  }
}

window.Escenario = Escenario;

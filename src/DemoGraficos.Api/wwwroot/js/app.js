/**
 * app.js — Programa principal del demo (navegador)
 *
 * Flujo general:
 * 1. Cargamos Three.js y montamos escena 3D (piso, rejilla, cámara).
 * 2. El usuario elige una etapa en el dock (barra de abajo).
 * 3. Según la etapa: 3D simple, canvas 2D, o luces reales (cap. 4).
 * 4. Pedimos datos al API en C# y movemos/dibujamos lo que toque.
 * 5. Repetimos en bucle (requestAnimationFrame).
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mostrarTeoriaEstatica, actualizarTeoriaLive } from "./teoria.js";
import { resizeCanvas2d, dibujarTransform2D, dibujarViewport, formatMatriz } from "./canvas2d.js";
import {
  ETAPAS_LUZ,
  API_LUZ,
  setupLuz,
  clearLuz,
  updateLuz,
  aplicarColorLuz,
  getMainMeshLuz,
} from "./iluminacion.js";

// ----- Listas de etapas por "modo" de visualización -----

// Capítulo 3: se dibuja en canvas2d, no en Three.js
const ETAPAS_2D = new Set(["traslacion2d", "escala2d", "rotacion2d", "reflexion2d", "corte2d", "viewport"]);

// Nombre interno → ruta del API para transformaciones 2D
const API_2D = {
  traslacion2d: "traslacion",
  escala2d: "escala",
  rotacion2d: "rotacion",
  reflexion2d: "reflexion",
  corte2d: "corte",
};

// Respaldo si el API no responde: títulos de los 24 botones
const ETAPAS = [
  { id: 0, clave: "hardware", titulo: "Pantalla y GPU" },
  { id: 1, clave: "bola", titulo: "Bola rebotando" },
  { id: 2, clave: "expandir", titulo: "Expandir" },
  { id: 3, clave: "transformar", titulo: "Mover/Girar" },
  { id: 4, clave: "textura", titulo: "Textura UV" },
  { id: 5, clave: "pixeles", titulo: "Pixeles RGB" },
  { id: 6, clave: "sombra", titulo: "Sombras" },
  { id: 7, clave: "alpha", titulo: "Alpha" },
  { id: 8, clave: "caminar", titulo: "Caminar" },
  { id: 9, clave: "traslacion2d", titulo: "Traslacion 2D" },
  { id: 10, clave: "escala2d", titulo: "Escalacion 2D" },
  { id: 11, clave: "rotacion2d", titulo: "Rotacion 2D" },
  { id: 12, clave: "reflexion2d", titulo: "Reflexion 2D" },
  { id: 13, clave: "corte2d", titulo: "Corte 2D" },
  { id: 14, clave: "viewport", titulo: "Ventana/Viewport" },
  { id: 15, clave: "sombra_difusa", titulo: "Sombra difusa" },
  { id: 16, clave: "sombra_phong", titulo: "Sombra Phong" },
  { id: 17, clave: "sombra_art", titulo: "Sombra artistica" },
  { id: 18, clave: "bump", titulo: "Textura BUMP" },
  { id: 19, clave: "ambiente", titulo: "Mapa ambiente" },
  { id: 20, clave: "mapa_sombra", titulo: "Mapa sombras" },
  { id: 21, clave: "luz", titulo: "Luz" },
  { id: 22, clave: "color_ilum", titulo: "Color" },
  { id: 23, clave: "iluminacion", titulo: "Iluminacion" },
];

// Atajo para document.querySelector
const $ = (sel) => document.querySelector(sel);
const canvas = $("#canvas3d");
const canvas2d = $("#canvas2d");
const dock = $("#dock");

function esModo2d(clave) {
  return ETAPAS_2D.has(clave);
}

function esModoLuz(clave) {
  return ETAPAS_LUZ.has(clave);
}

// El piso gris y la rejilla del cap. 2 se ocultan en etapas de luces (cap. 4)
function setEscenaBasica(visible) {
  piso.visible = visible;
  gridLines.visible = visible;
}

// Muestra canvas 2D u oculta el 3D según la etapa
function setModoVisual(modo2d) {
  canvas.classList.toggle("oculto", modo2d);
  canvas2d.hidden = !modo2d;
  canvas2d.classList.toggle("visible", modo2d);
  if (modo2d) resizeCanvas2d(canvas2d);
  const ves = $("#teoriaVes");
  if (ves && modo2d) ves.textContent = "Observa el canvas 2D al centro.";
}

// ----- Estado global de la aplicación -----

let clock = new THREE.Clock();       // cronómetro para animaciones
let etapaActual = "bola";
let metaEtapas = [];                 // lista completa que viene del API
let lastApiMs = 0;                   // limitamos peticiones al API (~5 por segundo)
let colorSeleccionado = 0xff0000;    // color activo de la paleta

// Colores clicables del panel izquierdo
const PALETA = [
  { hex: 0xff0000, nombre: "rojo" },
  { hex: 0x0000ff, nombre: "azul" },
  { hex: 0x00aa00, nombre: "verde" },
  { hex: 0xffff00, nombre: "amarillo" },
  { hex: 0xff8800, nombre: "naranja" },
  { hex: 0x9900cc, nombre: "morado" },
  { hex: 0xffffff, nombre: "blanco" },
  { hex: 0x000000, nombre: "negro" },
];

// ----- Motor 3D (Three.js) — escena base del capítulo 2 -----

// En etapas simples no usamos luces: colores planos (estilo dibujo)
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf5f5f5);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(3.5, 2, 4.5);

// OrbitControls = girar la cámara arrastrando con el mouse
const controls = new OrbitControls(camera, canvas);

// Piso gris y rejilla negra (solo visible en etapas "básicas")
const piso = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 14),
  new THREE.MeshBasicMaterial({ color: 0xbbbbbb })
);
piso.rotation.x = -Math.PI / 2;
scene.add(piso);

const gridGeo = new THREE.BufferGeometry();
const pts = [];
for (let i = -7; i <= 7; i++) {
  pts.push(i, 0.01, -7, i, 0.01, 7);
  pts.push(-7, 0.01, i, 7, 0.01, i);
}
gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
const gridLines = new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0x333333 }));
scene.add(gridLines);

// Todo lo que cambia por etapa va dentro de este grupo (se vacía al cambiar)
const stageGroup = new THREE.Group();
scene.add(stageGroup);

// Referencias a objetos de la etapa actual (para moverlos cada frame)
let mainMesh = null;
let wireMesh = null;
let fakeShadow = null;
let skeletonRoot = null;
let walkParts = {};
let pixelMeshes = [];
let zoomPixel = null;
let alphaCapa = null;
let alphaSliderVal = 0.5;
let last2DData = null;

// ----- Utilidades de color y geometría -----

function hexToRgb(hex) {
  return { r: (hex >> 16) & 255, g: (hex >> 8) & 255, b: hex & 255 };
}

function actualizarEtiquetaColor(hex, prefijo = "color: ") {
  const item = PALETA.find((p) => p.hex === hex);
  const { r, g, b } = hexToRgb(hex);
  const nom = item?.nombre ?? "color";
  $("#colorNombre").textContent = `${prefijo}RGB(${r}, ${g}, ${b}) · ${nom}`;
}

function deg(d) {
  return (d * Math.PI) / 180;
}

function matPlano(color) {
  return new THREE.MeshBasicMaterial({ color });
}

/** Sombra falsa del cap. 2: un círculo negro semitransparente en el piso */
function sombraEnPiso(r = 0.4) {
  const s = new THREE.Mesh(
    new THREE.CircleGeometry(r, 12),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false })
  );
  s.rotation.x = -Math.PI / 2;
  s.position.y = 0.02;
  return s;
}

/** Objeto sólido + contorno negro (wireframe) encima */
function objetoConWire(geo, color) {
  const grupo = new THREE.Group();
  const solid = new THREE.Mesh(geo, matPlano(color));
  const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000, wireframe: true }));
  grupo.add(solid);
  grupo.add(wire);
  return { grupo, solid, wire };
}

function actualizarSombraFalsa(y, escala = 1) {
  if (!fakeShadow) return;
  fakeShadow.scale.set(escala, escala * (1 - Math.min(y, 1) * 0.3), escala);
  fakeShadow.material.opacity = 0.15 + Math.max(0, 0.35 - y * 0.2);
}

/** Vacía la escena de la etapa anterior y libera memoria de la GPU */
function clearStage() {
  clearLuz(scene);
  renderer.shadowMap.enabled = false;
  while (stageGroup.children.length) {
    const c = stageGroup.children[0];
    stageGroup.remove(c);
    c.traverse?.((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
  }
  mainMesh = null;
  wireMesh = null;
  fakeShadow = null;
  skeletonRoot = null;
  walkParts = {};
  pixelMeshes = [];
  zoomPixel = null;
  alphaCapa = null;
}

// ----- Setup de cada etapa 3D (capítulo 2) -----

function esfera(r, color = colorSeleccionado) {
  const geo = new THREE.SphereGeometry(r, 8, 6);
  const obj = objetoConWire(geo, color);
  mainMesh = obj.solid;
  wireMesh = obj.wire;
  fakeShadow = sombraEnPiso(r * 0.9);
  stageGroup.add(fakeShadow);
  stageGroup.add(obj.grupo);
  return obj.grupo;
}

function texturaDesdeColor(hex) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d");
  const prim = "#" + hex.toString(16).padStart(6, "0");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = prim;
        ctx.fillRect(x * 8, y * 8, 8, 8);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function setupTextura() {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  mainMesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ map: texturaDesdeColor(colorSeleccionado), color: 0xffffff })
  );
  wireMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000, wireframe: true }));
  const g = new THREE.Group();
  g.add(mainMesh);
  g.add(wireMesh);
  g.position.y = 0.5;
  stageGroup.add(g);
}

/** Etapa textura: cambia el color del tablero UV, no pinta solido. */
function aplicarColorTextura(hex) {
  colorSeleccionado = hex;
  if (!mainMesh || etapaActual !== "textura") return;
  const mat = mainMesh.material;
  if (mat.map) mat.map.dispose();
  mat.map = texturaDesdeColor(hex);
  mat.color.setHex(0xffffff);
  mat.needsUpdate = true;
  marcarPaletaActiva();
  actualizarEtiquetaColor(hex, "textura: blanco + ");
}

/** Etapa 00: monitor pixelado + cubo verde (GPU) */
function setupHardware() {
  const monW = 2.2;
  const monH = 1.4;
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(monW + 0.1, monH + 0.1, 0.08),
    matPlano(0x333333)
  );
  frame.position.set(0, monH / 2 + 0.15, 0);
  stageGroup.add(frame);

  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 10;
  const ctx = c.getContext("2d");
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 16; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#6ec8ff" : "#224488";
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(monW, monH),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.set(0, monH / 2 + 0.15, 0.05);
  stageGroup.add(screen);

  const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.12), matPlano(0x339933));
  gpu.position.set(1.55, 0.45, 0);
  stageGroup.add(gpu);
  mainMesh = gpu;

  camera.position.set(0, 1.1, 4.2);
  controls.target.set(0, 0.75, 0);
}

function setupPixeles() {
  const cols = 8;
  const rows = 6;
  const size = 0.14;
  pixelMeshes = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(size, size, 0.04), matPlano(colorSeleccionado));
      m.position.set((x - cols / 2 + 0.5) * (size + 0.03), 0.04, (y - rows / 2 + 0.5) * (size + 0.03));
      stageGroup.add(m);
      pixelMeshes.push(m);
    }
  }
  zoomPixel = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.08), matPlano(colorSeleccionado));
  zoomPixel.position.set(0, 0.35, 1.1);
  stageGroup.add(zoomPixel);
  mainMesh = zoomPixel;
  camera.position.set(0, 1.5, 3.5);
  controls.target.set(0, 0.2, 0);
}

function aplicarColorPixeles(hex) {
  colorSeleccionado = hex;
  pixelMeshes.forEach((m) => m.material.color.setHex(hex));
  if (zoomPixel) zoomPixel.material.color.setHex(hex);
  marcarPaletaActiva();
  actualizarEtiquetaColor(hex);
  const rgb = hexToRgb(hex);
  actualizarTeoriaLive("pixeles", { ...rgb, hex: hex.toString(16).padStart(6, "0") });
}

function setupAlpha() {
  const g = esfera(0.35, 0x888888);
  g.position.set(0, 0.38, 0);

  alphaCapa = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.85),
    new THREE.MeshBasicMaterial({
      color: colorSeleccionado,
      transparent: true,
      opacity: alphaSliderVal,
      depthWrite: false,
    })
  );
  alphaCapa.position.set(0, 0.52, 0.3);
  stageGroup.add(alphaCapa);
  mainMesh = alphaCapa;

  const slider = $("#alphaSlider");
  if (slider) {
    slider.value = String(Math.round(alphaSliderVal * 100));
    $("#alphaValor").textContent = "alpha = " + alphaSliderVal.toFixed(2);
  }
  camera.position.set(0, 0.9, 3.2);
  controls.target.set(0, 0.45, 0);
}

function setupBola() {
  const g = esfera(0.45);
  g.position.y = 0.45;
}

function setupExpandir() {
  const g = esfera(0.45);
  g.position.y = 0.45;
}

function setupTransformar() {
  const g = esfera(0.4);
  g.position.y = 0.4;
  stageGroup.add(new THREE.AxesHelper(1));
}

function setupSombra() {
  const g = esfera(0.4);
  g.position.set(0, 0.4, 0);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), matPlano(colorSeleccionado));
  caja.position.set(-1, 0.5, 0);
  stageGroup.add(caja);
  stageGroup.add(sombraEnPiso(0.5));
}

function crearPersona(col) {
  const cuerpo = palo(0.38, 0.06, col);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), matPlano(col));
  cab.position.y = 0.12;
  const musloCol = new THREE.Color(col).multiplyScalar(0.45).getHex();
  const pantCol = new THREE.Color(col).multiplyScalar(0.65).getHex();
  return { cuerpo, cab, musloCol, pantCol };
}

function palo(l, r, color) {
  const g = new THREE.CylinderGeometry(r, r, l, 5);
  g.translate(0, l / 2, 0);
  return new THREE.Mesh(g, matPlano(color));
}

/** Cilindro que crece hacia abajo (piernas y brazos del muñeco) */
function paloAbajo(l, r, color) {
  const g = new THREE.CylinderGeometry(r, r, l, 5);
  g.translate(0, -l / 2, 0);
  return new THREE.Mesh(g, matPlano(color));
}

/** Etapa 08: muñeco de palitos; los ángulos vienen del API /api/walk */
function setupCaminar() {
  skeletonRoot = new THREE.Group();
  stageGroup.add(skeletonRoot);
  walkParts.pelvis = new THREE.Group();
  walkParts.pelvis.position.y = 0.62;
  skeletonRoot.add(walkParts.pelvis);

  const col = colorSeleccionado;
  const { cuerpo, cab, musloCol, pantCol } = crearPersona(col);
  walkParts.pelvis.add(cuerpo);
  walkParts.chest = new THREE.Group();
  walkParts.chest.position.y = 0.38;
  cuerpo.add(walkParts.chest);
  walkParts.chest.add(cab);

  function pierna(lado) {
    const hip = new THREE.Group();
    hip.position.set(lado * 0.09, 0, 0);
    walkParts.pelvis.add(hip);
    const muslo = paloAbajo(0.32, 0.05, musloCol);
    hip.add(muslo);
    const rod = new THREE.Group();
    rod.position.y = -0.32;
    muslo.add(rod);
    rod.add(paloAbajo(0.3, 0.04, pantCol));
    walkParts[(lado < 0 ? "l" : "r") + "Hip"] = hip;
    walkParts[(lado < 0 ? "l" : "r") + "Thigh"] = { pivot: rod };
  }

  function brazo(lado) {
    const hom = new THREE.Group();
    hom.position.set(lado * 0.14, 0.22, 0);
    walkParts.chest.add(hom);
    const b = paloAbajo(0.24, 0.03, col);
    hom.add(b);
    const co = new THREE.Group();
    co.position.y = -0.24;
    b.add(co);
    co.add(paloAbajo(0.22, 0.025, new THREE.Color(col).multiplyScalar(0.85).getHex()));
    walkParts[(lado < 0 ? "l" : "r") + "Shoulder"] = hom;
    walkParts[(lado < 0 ? "l" : "r") + "Arm"] = { pivot: co };
  }

  pierna(-1);
  pierna(1);
  brazo(-1);
  brazo(1);
  fakeShadow = sombraEnPiso(0.5);
  stageGroup.add(fakeShadow);

  camera.position.set(0, 0.9, 3.5);
  controls.target.set(0, 0.5, 0);
}

/** Enlaza cada clave de etapa con su función que monta la escena */
function setupEtapaLuz(clave) {
  setupLuz(clave, scene, stageGroup, renderer, colorSeleccionado);
  mainMesh = getMainMeshLuz();
  camera.position.set(2.5, 1.8, 3.8);
  controls.target.set(0, 0.45, 0);
}

// Tabla: nombre de etapa → función que la prepara
const setups = {
  hardware: setupHardware,
  bola: setupBola,
  expandir: setupExpandir,
  transformar: setupTransformar,
  textura: setupTextura,
  pixeles: setupPixeles,
  sombra: setupSombra,
  alpha: setupAlpha,
  caminar: setupCaminar,
  sombra_difusa: () => setupEtapaLuz("sombra_difusa"),
  sombra_phong: () => setupEtapaLuz("sombra_phong"),
  sombra_art: () => setupEtapaLuz("sombra_art"),
  bump: () => setupEtapaLuz("bump"),
  ambiente: () => setupEtapaLuz("ambiente"),
  mapa_sombra: () => setupEtapaLuz("mapa_sombra"),
  luz: () => setupEtapaLuz("luz"),
  color_ilum: () => setupEtapaLuz("color_ilum"),
  iluminacion: () => setupEtapaLuz("iluminacion"),
};

// ----- Paleta de colores e interfaz -----

/** Pinta objetos sólidos cuando el usuario elige un color (etapas 3D simples) */
function aplicarColorObjetos(hex) {
  colorSeleccionado = hex;
  stageGroup.traverse((o) => {
    if (!o.isMesh || !o.material || o.material.wireframe) return;
    if (o.material.transparent && o.material.opacity < 1) return;
    if (o.material.map) {
      o.material.map.dispose();
      o.material.map = null;
    }
    o.material.color.setHex(hex);
    o.material.needsUpdate = true;
  });
  marcarPaletaActiva();
  actualizarEtiquetaColor(hex);
}

/** Después de montar una etapa: paleta, slider alpha, textos iniciales */
function postSetupEtapa(clave) {
  const ctrlAlpha = $("#ctrlAlpha");
  if (ctrlAlpha) ctrlAlpha.hidden = clave !== "alpha";

  if (clave === "hardware") {
    $("#csharpOut").textContent =
      "Monitor = dispositivo de salida\nGPU = cubo verde\nWebGL usa driver + GPU\n(sin API C# aqui)";
    marcarPaletaActiva();
    actualizarEtiquetaColor(colorSeleccionado);
  } else if (esModo2d(clave)) {
    marcarPaletaActiva();
    actualizarEtiquetaColor(colorSeleccionado);
    last2DData = null;
  } else if (esModoLuz(clave)) {
    marcarPaletaActiva();
    actualizarEtiquetaColor(colorSeleccionado);
  } else if (clave === "textura") {
    marcarPaletaActiva();
    actualizarEtiquetaColor(colorSeleccionado, "textura: blanco + ");
  } else if (clave === "pixeles") {
    aplicarColorPixeles(colorSeleccionado);
  } else if (clave === "alpha") {
    marcarPaletaActiva();
    actualizarEtiquetaColor(colorSeleccionado);
    updateAlpha();
  } else {
    aplicarColorObjetos(colorSeleccionado);
  }
}

function marcarPaletaActiva() {
  document.querySelectorAll(".paleta-btn").forEach((b) => {
    b.classList.toggle("activo", Number(b.dataset.hex) === colorSeleccionado);
  });
}

/** Crea los 8 botones de color del panel izquierdo */
function buildPaleta() {
  const cont = $("#paleta");
  if (!cont) return;
  cont.innerHTML = "";
  PALETA.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "paleta-btn";
    btn.dataset.hex = String(p.hex);
    btn.style.background = "#" + p.hex.toString(16).padStart(6, "0");
    btn.title = p.nombre;
    btn.addEventListener("click", () => {
      if (etapaActual === "caminar") {
        clearStage();
        colorSeleccionado = p.hex;
        setupCaminar();
        marcarPaletaActiva();
        actualizarEtiquetaColor(p.hex);
      } else if (etapaActual === "textura") {
        aplicarColorTextura(p.hex);
      } else if (etapaActual === "pixeles") {
        aplicarColorPixeles(p.hex);
      } else if (etapaActual === "alpha") {
        colorSeleccionado = p.hex;
        if (alphaCapa) alphaCapa.material.color.setHex(p.hex);
        marcarPaletaActiva();
        actualizarEtiquetaColor(p.hex);
      } else if (etapaActual === "hardware") {
        colorSeleccionado = p.hex;
        if (mainMesh) mainMesh.material.color.setHex(p.hex);
        marcarPaletaActiva();
        actualizarEtiquetaColor(p.hex);
      } else if (esModo2d(etapaActual)) {
        colorSeleccionado = p.hex;
        marcarPaletaActiva();
        actualizarEtiquetaColor(p.hex);
        if (last2DData) {
          if (etapaActual === "viewport") dibujarViewport(canvas2d, last2DData, colorSeleccionado);
          else dibujarTransform2D(canvas2d, last2DData, colorSeleccionado);
        }
      } else if (esModoLuz(etapaActual)) {
        colorSeleccionado = p.hex;
        aplicarColorLuz(p.hex);
        marcarPaletaActiva();
        actualizarEtiquetaColor(p.hex);
      } else {
        aplicarColorObjetos(p.hex);
      }
    });
    cont.appendChild(btn);
  });
  marcarPaletaActiva();
}

/** Cambia de etapa: limpia, monta la nueva y actualiza paneles + dock */
function irEtapa(clave) {
  etapaActual = clave;
  lastApiMs = 0;
  last2DData = null;
  clearStage();
  const modo2d = esModo2d(clave);
  const modoLuz = esModoLuz(clave);
  setModoVisual(modo2d);
  setEscenaBasica(!modoLuz);
  if (!modo2d) setups[clave]?.();
  if (modoLuz) scene.background = new THREE.Color(0x2a2a35);
  else scene.background = new THREE.Color(0xf5f5f5);
  postSetupEtapa(clave);
  document.querySelectorAll(".dock-btn").forEach((b) => b.classList.toggle("active", b.dataset.clave === clave));
  const meta = metaEtapas.find((e) => e.clave === clave) || ETAPAS.find((e) => e.clave === clave);
  if (meta) {
    $("#etapaTitulo").textContent = meta.titulo;
    $("#etapaSub").textContent = meta.subtitulo ? "(" + meta.subtitulo + ")" : "";
    $("#etapaConcepto").textContent = meta.concepto || "";
  }
  mostrarTeoriaEstatica(clave);
}

// ----- Comunicación con el servidor C# -----

async function fetchJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.statusText);
  return r.json();
}

function formatOut(obj) {
  return Object.entries(obj)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => k + "=" + (typeof v === "number" ? Number(v).toFixed(2) : v))
    .join("\n");
}

function meshRoot() {
  return mainMesh?.parent?.isGroup ? mainMesh.parent : mainMesh;
}

// ----- Actualización por frame (animación) -----

function updateHardware() {
  actualizarTeoriaLive("hardware");
}

function updatePixeles() {
  const { r, g, b } = hexToRgb(colorSeleccionado);
  $("#csharpOut").textContent = `pixel = 1 cuadro de la malla\nRGB(${r}, ${g}, ${b})\n#${colorSeleccionado.toString(16).padStart(6, "0")}`;
  actualizarTeoriaLive("pixeles", { r, g, b, hex: colorSeleccionado.toString(16).padStart(6, "0") });
}

function updateAlpha() {
  if (alphaCapa) alphaCapa.material.opacity = alphaSliderVal;
  const { r, g, b } = hexToRgb(colorSeleccionado);
  $("#csharpOut").textContent =
    `RGBA(${r}, ${g}, ${b}, ${alphaSliderVal.toFixed(2)})\nalpha=0 transparente\nalpha=1 opaco`;
  actualizarTeoriaLive("alpha", alphaSliderVal);
}

async function updateBola(t) {
  const d = await fetchJson(`/api/bola?t=${t.toFixed(2)}`);
  const root = meshRoot();
  if (root && etapaActual === "bola") {
    root.position.y = d.posY;
    actualizarSombraFalsa(d.posY);
  }
  $("#csharpOut").textContent = formatOut(d);
  actualizarTeoriaLive("bola", d);
}

async function updateExpandir(t) {
  const d = await fetchJson(`/api/transform/expandir?t=${t.toFixed(2)}`);
  const root = meshRoot();
  if (root && etapaActual === "expandir") {
    root.scale.set(d.scaleX, d.scaleY, d.scaleZ);
    root.position.y = 0.45 * d.scaleY;
    actualizarSombraFalsa(root.position.y, d.scaleX);
  }
  $("#csharpOut").textContent = formatOut(d);
  actualizarTeoriaLive("expandir", d);
}

async function updateTransformar(t) {
  const move = await fetchJson(`/api/transform/mover?t=${t.toFixed(2)}`);
  const rot = await fetchJson(`/api/transform/girar?t=${t.toFixed(2)}`);
  const root = meshRoot();
  if (root && etapaActual === "transformar") {
    root.position.set(move.posX, 0.4, move.posZ);
    root.rotation.set(0, deg(rot.rotYDeg), 0);
  }
  $("#csharpOut").textContent = formatOut(move) + "\n" + formatOut(rot);
  actualizarTeoriaLive("transformar", move, rot);
}

function updateTextura(t) {
  const grupo = mainMesh?.parent;
  if (grupo && etapaActual === "textura") grupo.rotation.y = t * 0.3;
  const { r, g, b } = hexToRgb(colorSeleccionado);
  $("#csharpOut").textContent = `textura tablero\nblanco + RGB(${r},${g},${b})\nrepeat 2x2`;
  actualizarTeoriaLive("textura", t);
}

function updateSombra(t) {
  const root = meshRoot();
  if (root && etapaActual === "sombra") {
    root.position.x = Math.sin(t) * 0.8;
    actualizarSombraFalsa(root.position.y);
    if (fakeShadow) fakeShadow.position.x = root.position.x;
  }
  const x = root ? root.position.x : 0;
  $("#csharpOut").textContent = "sombra = circulo negro en el piso\n(no usamos shadow map real)";
  actualizarTeoriaLive("sombra", x);
}

async function updateCaminar(t) {
  const d = await fetchJson(`/api/walk?t=${t.toFixed(2)}`);
  if (skeletonRoot && etapaActual === "caminar") {
    skeletonRoot.position.y = d.rootY;
    walkParts.lHip.rotation.x = deg(d.leftThigh);
    walkParts.lThigh.pivot.rotation.x = deg(d.leftShin);
    walkParts.rHip.rotation.x = deg(d.rightThigh);
    walkParts.rThigh.pivot.rotation.x = deg(d.rightShin);
    walkParts.lShoulder.rotation.x = deg(-d.leftUpperArm);
    walkParts.lArm.pivot.rotation.x = deg(d.leftForearm * 0.5);
    walkParts.rShoulder.rotation.x = deg(-d.rightUpperArm);
    walkParts.rArm.pivot.rotation.x = deg(d.rightForearm * 0.5);
    if (fakeShadow) fakeShadow.position.x = Math.sin(t) * 0.05;
  }
  $("#csharpOut").textContent = formatOut(d);
  actualizarTeoriaLive("caminar", d);
}

async function updateTransform2D(t) {
  const tipo = API_2D[etapaActual];
  const d = await fetchJson(`/api/transform2d/${tipo}?t=${t.toFixed(2)}`);
  last2DData = d;
  dibujarTransform2D(canvas2d, d, colorSeleccionado);
  $("#csharpOut").textContent =
    d.descripcion + "\n\nmatriz 3x3:\n" + formatMatriz(d.matriz) + "\n\noriginal -> transformado";
  actualizarTeoriaLive(etapaActual, d);
}

async function updateViewport(t) {
  const d = await fetchJson(`/api/viewport?t=${t.toFixed(2)}`);
  last2DData = d;
  dibujarViewport(canvas2d, d, colorSeleccionado);
  $("#csharpOut").textContent =
    d.descripcion +
    `\nsx=${d.sx.toFixed(3)} sy=${d.sy.toFixed(3)}` +
    "\n\nxv = sx*(xw-xwMin)+xvMin";
  actualizarTeoriaLive("viewport", d);
}

/** Capítulo 4: pide parámetros de luz a C# y mueve luces/objetos */
async function updateEtapaLuz(t) {
  const tipo = API_LUZ[etapaActual];
  const d = await fetchJson(`/api/lighting/${tipo}?t=${t.toFixed(2)}`);
  updateLuz(etapaActual, t, d);
  $("#csharpOut").textContent =
    d.descripcion +
    "\n\n" +
    d.formula +
    "\n\nka=" +
    d.ka.toFixed(2) +
    " kd=" +
    d.kd.toFixed(2) +
    " ks=" +
    d.ks.toFixed(2) +
    " n=" +
    d.shininess.toFixed(0);
  actualizarTeoriaLive(etapaActual, d);
}

async function updateEtapa2D(t) {
  if (etapaActual === "viewport") await maybeFetch(updateViewport, t);
  else await maybeFetch(updateTransform2D, t);
}

/** No spamear el API: como mucho una petición cada 200 ms */
async function maybeFetch(fn, t) {
  if (performance.now() - lastApiMs < 200) return;
  lastApiMs = performance.now();
  await fn(t);
}

/** Bucle principal: ~60 veces por segundo actualiza y dibuja */
function tick() {
  const t = clock.getElapsedTime();
  (async () => {
    try {
      if (esModo2d(etapaActual)) await updateEtapa2D(t);
      else if (esModoLuz(etapaActual)) await maybeFetch(updateEtapaLuz, t);
      else if (etapaActual === "hardware") updateHardware();
      else if (etapaActual === "pixeles") updatePixeles();
      else if (etapaActual === "alpha") updateAlpha();
      else if (etapaActual === "bola") await maybeFetch(updateBola, t);
      else if (etapaActual === "expandir") await maybeFetch(updateExpandir, t);
      else if (etapaActual === "transformar") await maybeFetch(updateTransformar, t);
      else if (etapaActual === "textura") updateTextura(t);
      else if (etapaActual === "sombra") updateSombra(t);
      else if (etapaActual === "caminar") await maybeFetch(updateCaminar, t);
    } catch (e) {
      $("#csharpOut").textContent = "error api: " + e.message;
    }
  })();
  if (!esModo2d(etapaActual)) {
    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(tick);
}

/** Genera los botones numerados de la barra inferior */
function buildDock() {
  dock.innerHTML = "";
  (metaEtapas.length ? metaEtapas : ETAPAS).forEach((e) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dock-btn";
    btn.dataset.clave = e.clave;
    btn.title = `${String(e.id).padStart(2, "0")} — ${e.titulo}`;
    btn.innerHTML = `<span class="dock-num">${String(e.id).padStart(2, "0")}</span><span class="dock-title">${e.titulo}</span>`;
    btn.addEventListener("click", () => irEtapa(e.clave));
    dock.appendChild(btn);
  });
  dock.scrollLeft = 0;
  dock.scrollTop = 0;
}

/** Arranque: comprueba API, construye UI y entra en la etapa 00 */
async function init() {
  try {
    await fetchJson("/api/health");
    $("#statusText").textContent = "api ok (docker)";
    metaEtapas = await fetchJson("/api/etapas");
  } catch {
    $("#statusText").textContent = "sin api";
    metaEtapas = ETAPAS.map((e) => ({ ...e, subtitulo: "", concepto: "" }));
  }
  buildDock();
  buildPaleta();
  const alphaSlider = $("#alphaSlider");
  if (alphaSlider) {
    alphaSlider.addEventListener("input", () => {
      alphaSliderVal = Number(alphaSlider.value) / 100;
      $("#alphaValor").textContent = "alpha = " + alphaSliderVal.toFixed(2);
      if (etapaActual === "alpha") updateAlpha();
    });
  }
  irEtapa("hardware");
  requestAnimationFrame(tick);
}

// Si cambias el tamaño de la ventana, redimensionamos canvas y cámara
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (esModo2d(etapaActual)) {
    resizeCanvas2d(canvas2d);
    if (last2DData) {
      if (etapaActual === "viewport") dibujarViewport(canvas2d, last2DData, colorSeleccionado);
      else dibujarTransform2D(canvas2d, last2DData, colorSeleccionado);
    }
  }
});

// Arrancamos; si algo falla, lo mostramos en pantalla
try {
  init().catch((e) => {
    $("#statusText").textContent = "error init: " + e.message;
    console.error(e);
  });
} catch (e) {
  $("#statusText").textContent = "error: " + e.message;
  console.error(e);
}

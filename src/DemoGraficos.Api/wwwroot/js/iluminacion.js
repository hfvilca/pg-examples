/**
 * iluminacion.js — Etapas del capítulo 4 (§4)
 *
 * A diferencia del resto del demo, aquí sí usamos luces de verdad:
 * sombras, brillos, reflejos y mapas de relieve.
 */

import * as THREE from "three";

// Claves internas de las 9 etapas de iluminación
export const ETAPAS_LUZ = new Set([
  "sombra_difusa",
  "sombra_phong",
  "sombra_art",
  "bump",
  "ambiente",
  "mapa_sombra",
  "luz",
  "color_ilum",
  "iluminacion",
]);

// Cómo se llama cada etapa en la URL del API (/api/lighting/...)
export const API_LUZ = {
  sombra_difusa: "difusa",
  sombra_phong: "phong",
  sombra_art: "artistica",
  bump: "bump",
  ambiente: "ambiente",
  mapa_sombra: "shadowmap",
  luz: "luz",
  color_ilum: "color",
  iluminacion: "iluminacion",
};

// Guardamos luces y objetos actuales para poder actualizarlos cada frame
let luzState = null;

/** Imagen en escala de grises tipo tablero — simula un mapa BUMP (relieve) */
function texBump() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const v = (x + y) % 2 === 0 ? 200 : 90;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x * 16, y * 16, 16, 16);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

/** Seis caras de colores — simula el cielo/suelo reflejado en una esfera */
function texEnvCube() {
  const faces = [];
  const cols = [0x6ec8ff, 0x88aacc, 0xcccccc, 0x448866, 0xffcc88, 0x224466];
  cols.forEach((col) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    const hex = "#" + col.toString(16).padStart(6, "0");
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, hex);
    g.addColorStop(1, "#111122");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    faces.push(c);
  });
  const cube = new THREE.CubeTexture(faces);
  cube.needsUpdate = true;
  return cube;
}

/** Piso gris que puede recibir sombras */
function pisoLit(shadows) {
  const p = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.9, metalness: 0 })
  );
  p.rotation.x = -Math.PI / 2;
  p.receiveShadow = shadows;
  return p;
}

/** Esfera de ejemplo; castShadow = si proyecta sombra sobre el piso */
function esferaLit(color, matFn, shadows) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), matFn(color));
  mesh.position.y = 0.45;
  mesh.castShadow = shadows;
  return mesh;
}

/** Luz que viene de lejos, como el sol — puede proyectar sombras */
function addDirLight(scene, x, y, z, intensity, color, shadows) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set(x, y, z);
  l.castShadow = shadows;
  if (shadows) {
    l.shadow.mapSize.set(512, 512);
    l.shadow.camera.near = 0.5;
    l.shadow.camera.far = 12;
    l.shadow.camera.left = -4;
    l.shadow.camera.right = 4;
    l.shadow.camera.top = 4;
    l.shadow.camera.bottom = -4;
  }
  scene.add(l);
  return l;
}

/** Sombras falsas de colores (morado, azul, rosa) — estilo dibujo, no realistas */
function sombrasArtisticas(stageGroup) {
  const parts = [];
  [
    { c: 0x6633aa, ox: 0.12, oz: 0.08, sc: 1.1 },
    { c: 0x224488, ox: -0.1, oz: -0.06, sc: 0.95 },
    { c: 0x883355, ox: 0.05, oz: -0.12, sc: 0.85 },
  ].forEach(({ c, ox, oz, sc }) => {
    const s = new THREE.Mesh(
      new THREE.CircleGeometry(0.42 * sc, 14),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.35, depthWrite: false })
    );
    s.rotation.x = -Math.PI / 2;
    s.position.set(ox, 0.02, oz);
    stageGroup.add(s);
    parts.push(s);
  });
  return parts;
}

/** Activa o desactiva el cálculo de sombras en la GPU según la etapa */
export function configurarRendererLuz(renderer, clave) {
  const sombras = ["mapa_sombra", "iluminacion", "sombra_difusa", "sombra_phong"].includes(clave);
  renderer.shadowMap.enabled = sombras;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

/** Quita las luces de la escena al cambiar de etapa */
export function clearLuz(scene) {
  if (!luzState) return;
  luzState.lights?.forEach((l) => scene.remove(l));
  luzState.helpers?.forEach((h) => scene.remove(h));
  luzState = null;
}

/**
 * Monta la escena 3D para una etapa de iluminación.
 * Cada etapa tiene su combinación de luces, materiales y objetos.
 */
export function setupLuz(clave, scene, stageGroup, renderer, colorHex) {
  clearLuz(scene);
  configurarRendererLuz(renderer, clave);
  const col = colorHex;
  const shadows = renderer.shadowMap.enabled;
  const floor = pisoLit(shadows);
  stageGroup.add(floor);

  const lights = [];
  const helpers = [];
  let mainMesh = null;
  let artShadows = [];

  if (clave === "sombra_difusa") {
    // §4.1.1 — Luz mate, sin brillo; sombra suave
    lights.push(new THREE.AmbientLight(0xffffff, 0.35));
    lights.push(addDirLight(scene, 3, 4, 2, 1, 0xffffff, shadows));
    mainMesh = esferaLit(col, (c) => new THREE.MeshLambertMaterial({ color: c }), shadows);
    stageGroup.add(mainMesh);
  } else if (clave === "sombra_phong") {
    // §4.1.2 — Aparece el puntito blanco brillante
    lights.push(new THREE.AmbientLight(0xffffff, 0.2));
    lights.push(addDirLight(scene, 3, 5, 2, 1.2, 0xffffff, false));
    mainMesh = esferaLit(
      col,
      (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 60, specular: 0xffffff }),
      false
    );
    stageGroup.add(mainMesh);
  } else if (clave === "sombra_art") {
    // §4.1.3 — Manchas de color en el piso
    lights.push(new THREE.AmbientLight(0xffffff, 0.45));
    lights.push(addDirLight(scene, 2, 4, 1, 0.8, 0xffffff, false));
    mainMesh = esferaLit(col, (c) => new THREE.MeshLambertMaterial({ color: c }), false);
    stageGroup.add(mainMesh);
    artShadows = sombrasArtisticas(stageGroup);
  } else if (clave === "bump") {
    // §4.2.1 — Plano con relieve simulado
    const bump = texBump();
    lights.push(new THREE.AmbientLight(0xffffff, 0.25));
    lights.push(addDirLight(scene, 2, 3, 2, 1, 0xffffff, false));
    mainMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.2),
      new THREE.MeshPhongMaterial({
        color: col,
        bumpMap: bump,
        bumpScale: 0.2,
        specular: 0x222222,
        shininess: 12,
      })
    );
    mainMesh.rotation.x = -Math.PI / 2.5;
    mainMesh.position.y = 0.6;
    stageGroup.add(mainMesh);
  } else if (clave === "ambiente") {
    // §4.2.2 — Esfera que refleja el entorno
    const env = texEnvCube();
    lights.push(new THREE.AmbientLight(0xffffff, 0.15));
    lights.push(addDirLight(scene, 2, 3, 1, 0.5, 0xffffff, false));
    mainMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 20, 16),
      new THREE.MeshPhongMaterial({
        color: 0xffffff,
        envMap: env,
        reflectivity: 0.85,
        combine: THREE.MultiplyOperation,
        shininess: 80,
      })
    );
    mainMesh.position.y = 0.55;
    stageGroup.add(mainMesh);
  } else if (clave === "mapa_sombra") {
    // §4.2.3 — Sombras reales + caja de ayuda (wireframe de la luz)
    lights.push(new THREE.AmbientLight(0xffffff, 0.15));
    const dl = addDirLight(scene, 4, 6, 2, 1.1, 0xffffff, true);
    lights.push(dl);
    const h = new THREE.CameraHelper(dl.shadow.camera);
    helpers.push(h);
    scene.add(h);
    mainMesh = esferaLit(col, (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 30 }), true);
    stageGroup.add(mainMesh);
    const caja = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.9, 0.35),
      new THREE.MeshPhongMaterial({ color: 0x4488cc, shininess: 20 })
    );
    caja.position.set(-0.9, 0.45, 0);
    caja.castShadow = true;
    stageGroup.add(caja);
  } else if (clave === "luz") {
    // §4.3 — Tres tipos de luz con iconos visibles
    const amb = new THREE.AmbientLight(0x8888ff, 0.25);
    lights.push(amb);
    const dir = addDirLight(scene, 3, 5, 1, 0.9, 0xffffcc, false);
    lights.push(dir);
    const pt = new THREE.PointLight(0xff8844, 1.2, 8);
    pt.position.set(-1.5, 1.2, 1);
    lights.push(pt);
    scene.add(amb);
    scene.add(dir);
    scene.add(pt);
    helpers.push(new THREE.DirectionalLightHelper(dir, 0.4));
    helpers.push(new THREE.PointLightHelper(pt, 0.15));
    helpers.forEach((h) => scene.add(h));
    mainMesh = esferaLit(col, (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 25 }), false);
    stageGroup.add(mainMesh);
  } else if (clave === "color_ilum") {
    // §4.4 — Tres focos de colores sobre esfera blanca
    lights.push(new THREE.AmbientLight(0x111111, 0.1));
    const lr = new THREE.PointLight(0xff0000, 1.2, 6);
    lr.position.set(1.5, 1, 0.5);
    const lg = new THREE.PointLight(0x00ff00, 1.2, 6);
    lg.position.set(-1.5, 1, 0.5);
    const lb = new THREE.PointLight(0x0088ff, 1.2, 6);
    lb.position.set(0, 1.5, -1);
    [lr, lg, lb].forEach((l) => {
      lights.push(l);
      scene.add(l);
      const h = new THREE.PointLightHelper(l, 0.1);
      helpers.push(h);
      scene.add(h);
    });
    mainMesh = esferaLit(0xffffff, (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 15 }), false);
    stageGroup.add(mainMesh);
  } else if (clave === "iluminacion") {
    // §4.5 — Escena final: todo junto
    const amb = new THREE.AmbientLight(0xffeedd, 0.18);
    lights.push(amb);
    const dl = addDirLight(scene, 3, 5, 2, 1, 0xffffff, true);
    lights.push(dl);
    const pt = new THREE.PointLight(0xffaa66, 0.7, 7);
    pt.position.set(-1.2, 1.5, 0.8);
    lights.push(pt);
    scene.add(amb);
    scene.add(dl);
    scene.add(pt);
    mainMesh = esferaLit(
      col,
      (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 35, specular: 0x444444 }),
      true
    );
    stageGroup.add(mainMesh);
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.08, 8, 16),
      new THREE.MeshPhongMaterial({ color: 0xcccccc, shininess: 40 })
    );
    torus.position.set(0.8, 0.5, 0);
    torus.castShadow = true;
    stageGroup.add(torus);
  }

  // Aseguramos que todas las luces estén en la escena
  lights.forEach((l) => {
    if (!scene.children.includes(l)) scene.add(l);
  });

  luzState = { mainMesh, lights, helpers, artShadows, floor };
  return luzState;
}

/** Cambia el color del objeto cuando el usuario pulsa la paleta */
export function aplicarColorLuz(hex) {
  if (!luzState?.mainMesh?.material) return;
  const m = luzState.mainMesh.material;
  if (m.envMap) m.color.setHex(0xffffff); // la esfera cromo se queda blanca
  else m.color.setHex(hex);
  m.needsUpdate = true;
}

/** Cada frame: movemos la luz y otros valores según lo que mandó C# */
export function updateLuz(clave, t, d) {
  if (!luzState || !d) return;

  luzState.lights.forEach((l) => {
    if (l.isDirectionalLight) l.position.set(d.lightX, d.lightY, d.lightZ);
    if (l.isPointLight && clave !== "color_ilum") l.intensity = d.lightIntensity;
    if (l.isAmbientLight) l.intensity = d.ambientIntensity;
  });

  if (luzState.mainMesh) {
    if (clave === "mapa_sombra" || clave === "iluminacion") {
      luzState.mainMesh.position.y = d.objetoY ?? 0.5;
    }
    const m = luzState.mainMesh.material;
    if (m?.shininess !== undefined && d.shininess) m.shininess = d.shininess;
    if (m?.bumpScale !== undefined) m.bumpScale = d.bumpScale;
  }

  // Sombras artísticas se mueven con la esfera
  if (clave === "sombra_art" && luzState.artShadows?.length) {
    luzState.artShadows.forEach((s, i) => {
      s.position.x = Math.sin(t + i) * 0.25;
      s.position.z = Math.cos(t * 0.8 + i) * 0.2;
    });
    if (luzState.mainMesh) luzState.mainMesh.position.x = Math.sin(t) * 0.5;
  }

  // Luces RGB que pulsan de intensidad
  if (clave === "color_ilum") {
    const pts = luzState.lights.filter((l) => l.isPointLight);
    if (pts[0]) pts[0].color.setRGB(Math.min(1, d.lightR + 0.3), 0.1, 0.1);
    if (pts[1]) pts[1].color.setRGB(0.1, Math.min(1, d.lightG + 0.3), 0.1);
    if (pts[2]) pts[2].color.setRGB(0.1, 0.2, Math.min(1, d.lightB + 0.3));
  }

  if (clave === "ambiente" && luzState.mainMesh) {
    luzState.mainMesh.rotation.y = t * 0.4;
  }
}

export function getMainMeshLuz() {
  return luzState?.mainMesh ?? null;
}

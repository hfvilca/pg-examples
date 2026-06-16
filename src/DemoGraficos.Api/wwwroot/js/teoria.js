/**
 * teoria.js — Textos didácticos del panel derecho
 *
 * Cada etapa tiene: tema del libro, fórmula, explicación en palabras simples
 * y un bloque que se actualiza en vivo (Teoría → Código → Pantalla).
 */

export const TEORIA = {
  // ----- Capítulo 2 -----
  hardware: {
    tema: "§2.1 Dispositivos de visualizacion · §2.2 Hardware grafico",
    formula:
      "Monitor <- framebuffer <- GPU\n\nComponentes:\n- Tarjeta grafica (GPU)\n- Driver (controlador)\n- Memoria de video (VRAM)\n\nWebGL = API que usa la GPU via navegador",
    explica:
      "La escena 3D se rasteriza en la GPU. El resultado son pixeles en el monitor. C# en Docker calcula datos; el navegador dibuja con WebGL.",
    liveInicial: "[1] TEORIA: GPU rasteriza primitivas\n[2] DRIVER: WebGL en el navegador\n[3] PANTALLA: pixeles en el monitor",
    live: () =>
      `[1] TEORIA: vertices -> raster -> pixeles\n` +
      `[2] HARDWARE: GPU + VRAM + monitor\n` +
      `[3] PANTALLA: cuadricula = pixels del framebuffer\n` +
      `Este demo usa WebGL (hardware grafico del PC).`,
    ves: () => "VES: monitor (cuadricula) y cubo GPU al lado.",
  },

  bola: {
    tema: "§2.5 C# · Cinematica y rebote",
    formula:
      "1) vy = vy - g * dt\n2) y  = y  + vy * dt\n3) si y <= radio: vy = -e * vy",
    explica: "El API en C# integra la fisica. El navegador solo mueve la bola a la Y recibida.",
    liveInicial: "[1] TEORIA: gravedad\n[2] CODIGO C#: posY\n[3] PANTALLA: bola rebota",
    live: (d) => {
      const mov = d.velY > 0.05 ? "SUBE" : d.velY < -0.05 ? "BAJA" : "rebota en el piso";
      return `[1] TEORIA: g=9.81\n[2] CODIGO: posY=${d.posY.toFixed(2)} vy=${d.velY.toFixed(2)}\n[3] PANTALLA: bola ${mov}`;
    },
    ves: (d) => (d?.velY > 0 ? "VES: sube (vy positiva)." : "VES: baja por gravedad."),
  },

  expandir: {
    tema: "Transformacion: ESCALA",
    formula: "S(s): v' = S * v\n\ns > 1 agranda, s < 1 encoge",
    explica: "Three.js: mesh.scale.set(s,s,s).",
    liveInicial: "[1] TEORIA: matriz S\n[2] CODIGO: scaleX\n[3] PANTALLA: tamano cambia",
    live: (d) =>
      `[1] TEORIA: s=${d.scaleX.toFixed(2)}\n[2] CODIGO: scale.set(...)\n[3] PANTALLA: ${d.scaleX > 1 ? "mas grande" : "mas pequeno"}`,
    ves: () => "VES: la esfera pulsa de tamano.",
  },

  transformar: {
    tema: "§2.2.2 E/S · Traslacion + rotacion",
    formula: "M = T * R\n\nMouse = entrada\nCanvas = salida raster",
    explica: "Arrastrar el mouse rota la camara (entrada). El canvas muestra el resultado (salida).",
    liveInicial: "[1] TEORIA: M = T*R\n[2] CODIGO: pos + rotY\n[3] PANTALLA: bola se mueve",
    live: (move, rot) =>
      `[1] TEORIA: T(${move.posX.toFixed(1)},0,${move.posZ.toFixed(1)}) R(${rot.rotYDeg.toFixed(0)}°)\n` +
      `[2] ENTRADA: orbit con mouse\n[3] PANTALLA: bola verde en el piso`,
    ves: () => "VES: bola se traslada y gira; mouse controla camara.",
  },

  textura: {
    tema: "§2.3.1 Raster · §2.3.2 Pixeles en imagen",
    formula: "(u,v) -> pixel de la textura\n\nrepeat(2,2) = imagen 2 veces",
    explica: "La textura es una imagen 2D de pixeles pegada al 3D via UV.",
    liveInicial: "[1] TEORIA: UV\n[2] CODIGO: CanvasTexture\n[3] PANTALLA: cubo texturizado",
    live: (t) =>
      `[1] TEORIA: cada texel = pixel\n[2] CODIGO: nearest (pixelado)\n[3] PANTALLA: rot Y=${(t * 0.3).toFixed(2)}`,
    ves: () => "VES: tablero de pixeles en cada cara del cubo.",
  },

  pixeles: {
    tema: "§2.3.3 Colores RGB",
    formula:
      "Color = (R, G, B)\n\nCada pixel almacena 3 bytes (0-255)\n\n#FF0000 = RGB(255,0,0)",
    explica: "La paleta elige un RGB. Cada cuadro de la malla es un pixel con ese color.",
    liveInicial: "[1] TEORIA: RGB por pixel\n[2] PALETA: elige color\n[3] PANTALLA: grilla de pixeles",
    live: (rgb) =>
      `[1] TEORIA: R=${rgb.r} G=${rgb.g} B=${rgb.b}\n` +
      `[2] HEX: #${rgb.hex}\n` +
      `[3] PANTALLA: todos los cuadros usan ese RGB\n` +
      `El cuadro grande = zoom de 1 pixel.`,
    ves: () => "VES: grilla de pixeles + pixel ampliado al centro.",
  },

  sombra: {
    tema: "§2.3.4 Alpha (introduccion)",
    formula: "Sombra = color con alpha < 1\n\nRGBA = (R,G,B,A)",
    explica: "La mancha negra usa transparencia (alpha) para simular sombra.",
    liveInicial: "[1] TEORIA: proyeccion\n[2] CODIGO: opacity en material\n[3] PANTALLA: ovalo semitransparente",
    live: (x) =>
      `[1] TEORIA: alpha mezcla con el piso\n[2] CODIGO: opacity ~0.3\n[3] PANTALLA: sombra x=${x.toFixed(2)}`,
    ves: () => "VES: mancha negra semitransparente bajo la bola.",
  },

  alpha: {
    tema: "§2.3.4 Composicion Alpha",
    formula:
      "resultado = color_frente * alpha\n         + color_fondo * (1-alpha)\n\nalpha=0 invisible, alpha=1 opaco",
    explica: "Mueve el slider: la capa de color se mezcla con lo que hay detras.",
    liveInicial: "[1] TEORIA: mezcla alpha\n[2] SLIDER: cambia alpha\n[3] PANTALLA: cuadrado semitransparente",
    live: (a) =>
      `[1] TEORIA: alpha = ${a.toFixed(2)}\n` +
      `[2] CODIGO: material.opacity = ${a.toFixed(2)}\n` +
      `[3] PANTALLA: ${a < 0.2 ? "casi invisible" : a > 0.8 ? "casi opaco" : "mezcla visible"}`,
    ves: (a) => `VES: cuadrado ${Math.round(a * 100)}% opaco sobre la esfera.`,
  },

  caminar: {
    tema: "§2.5 C# · Cinematica directa (FK)",
    formula: "T_global(hijo) = T_global(padre) * T_local(hijo)",
    explica: "Angulos en C# (/api/walk) -> rotaciones en el esqueleto 3D.",
    liveInicial: "[1] TEORIA: FK\n[2] CODIGO C#: angulos\n[3] PANTALLA: muñeco camina",
    live: (d) =>
      `[1] TEORIA: muslo L=${d.leftThigh.toFixed(0)}° R=${d.rightThigh.toFixed(0)}°\n` +
      `[2] CODIGO: hip.rotation.x\n[3] PANTALLA: piernas en contrafase\n` +
      `Fase: ${d.phaseDeg.toFixed(0)}°`,
    ves: () => "VES: piernas y brazos oscilan al caminar.",
  },

  // ----- Capítulo 3 (transformaciones 2D) -----
  traslacion2d: {
    tema: "§3.1.1 Traslacion en 2D",
    formula:
      "T(tx,ty) = | 1  0  tx |\n           | 0  1  ty |\n           | 0  0   1 |\n\n[x',y',1] = T · [x,y,1]",
    explica: "C# calcula la matriz T y los vertices transformados. Gris = original, color = resultado.",
    liveInicial: "[1] TEORIA: matriz T\n[2] CODIGO C#: /api/transform2d/traslacion\n[3] PANTALLA: triangulo se mueve",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] MATRIZ:\n${fmtMat(d.matriz)}\n` +
      `[3] PANTALLA: triangulo desplazado (color paleta)`,
    ves: () => "VES: triangulo punteado = original; solido = trasladado.",
  },

  escala2d: {
    tema: "§3.1.2 Escalacion en 2D",
    formula:
      "S(sx,sy) = | sx  0  0 |\n            |  0 sy  0 |\n            |  0  0  1 |",
    explica: "Escala respecto al origen (0,0). sx y sy pueden ser distintos.",
    liveInicial: "[1] TEORIA: matriz S\n[2] CODIGO C#: sx, sy animados\n[3] PANTALLA: figura crece/encoge",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] MATRIZ:\n${fmtMat(d.matriz)}\n` +
      `[3] PANTALLA: ${d.matriz[0][0] > 1 ? "mas grande" : "mas pequeno"} que el original`,
    ves: () => "VES: el triangulo color cambia de tamano desde el origen.",
  },

  rotacion2d: {
    tema: "§3.1.3 Rotacion en 2D",
    formula:
      "R(θ) = | cosθ  -sinθ  0 |\n       | sinθ   cosθ  0 |\n       |  0      0    1 |",
    explica: "Gira alrededor del origen. θ aumenta con el tiempo (calculado en C#).",
    liveInicial: "[1] TEORIA: matriz R\n[2] CODIGO C#: angulo θ\n[3] PANTALLA: triangulo gira",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] MATRIZ:\n${fmtMat(d.matriz)}\n` +
      `[3] PANTALLA: rotacion continua alrededor de (0,0)`,
    ves: () => "VES: flecha/triangulo gira; ejes X e Y marcan el origen.",
  },

  reflexion2d: {
    tema: "§3.1.3 Reflexion en 2D",
    formula:
      "Sobre eje X: diag(1,-1)\nSobre eje Y: diag(-1,1)\n\nEspejo: un coordenada cambia de signo",
    explica: "Alterna reflexion sobre eje X y eje Y. Es una transformacion lineal (determinante -1).",
    liveInicial: "[1] TEORIA: reflexion\n[2] CODIGO C#: elige eje\n[3] PANTALLA: figura espejada",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] MATRIZ:\n${fmtMat(d.matriz)}\n` +
      `[3] PANTALLA: triangulo del otro lado del eje`,
    ves: () => "VES: la figura color aparece como espejo de la gris.",
  },

  corte2d: {
    tema: "§3.1.4 Corte (shear) en 2D",
    formula:
      "Shx = | 1  shx  0 |\n      | 0   1   0 |\n\nShy = | 1   0   0 |\n      | shy  1   0 |",
    explica: "El corte inclina la figura: una coordenada se mezcla con la otra (paralelogramo).",
    liveInicial: "[1] TEORIA: shear\n[2] CODIGO C#: shx, shy\n[3] PANTALLA: triangulo inclinado",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] MATRIZ:\n${fmtMat(d.matriz)}\n` +
      `[3] PANTALLA: forma inclinada (no rotacion pura)`,
    ves: () => "VES: el triangulo se deforma en paralelogramo.",
  },

  viewport: {
    tema: "§3.2.1 Ventana y puerto de vision",
    formula:
      "sx = (xv_max - xv_min) / (xw_max - xw_min)\n" +
      "sy = (yv_max - yv_min) / (yw_max - yw_min)\n\n" +
      "xv = sx * (xw - xw_min) + xv_min\n" +
      "yv = sy * (yw - yw_min) + yv_min",
    explica:
      "Izquierda: coordenadas mundo (window, rectangulo azul). Derecha: viewport en pantalla donde se dibuja.",
    liveInicial: "[1] TEORIA: window -> viewport\n[2] CODIGO C#: sx, sy\n[3] PANTALLA: dos marcos",
    live: (d) =>
      `[1] WINDOW: [${d.xwMin.toFixed(1)},${d.xwMax.toFixed(1)}] x [${d.ywMin.toFixed(1)},${d.ywMax.toFixed(1)}]\n` +
      `[2] VIEWPORT: normalizado [${d.xvMin.toFixed(2)},${d.xvMax.toFixed(2)}]\n` +
      `[3] sx=${d.sx.toFixed(3)} sy=${d.sy.toFixed(3)}\n` +
      `La ventana mundo se estira al rectangulo naranja.`,
    ves: () => "VES: izquierda mundo, derecha pantalla; flecha = mapeo.",
  },

  // ----- Capítulo 4 (iluminación y sombras) -----
  sombra_difusa: {
    tema: "§4.1 Sombras · §4.1.1 Difusa (Lambert)",
    formula: "I_d = kd * I_l * max(N · L, 0)\n\nSin componente especular (ks = 0)",
    explica: "MeshLambertMaterial: la luz se reparte de forma difusa. Sombra suave con shadow map PCF.",
    liveInicial: "[1] TEORIA: Lambert\n[2] CODIGO C#: ka, kd\n[3] PANTALLA: esfera mate + sombra",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] ka=${d.ka.toFixed(2)} kd=${d.kd.toFixed(2)} ks=${d.ks.toFixed(2)}\n` +
      `[3] LUZ: (${d.lightX.toFixed(1)}, ${d.lightY.toFixed(1)}, ${d.lightZ.toFixed(1)})`,
    ves: () => "VES: esfera sin brillo; sombra difusa en el piso.",
  },

  sombra_phong: {
    tema: "§4.1.2 Phong",
    formula: "I = ka*Ia + kd*Id*(N·L) + ks*Is*(R·V)^n",
    explica: "MeshPhongMaterial: aparece brillo especular (punto blanco) donde R≈V.",
    liveInicial: "[1] TEORIA: Phong\n[2] CODIGO C#: ks, n\n[3] PANTALLA: highlight especular",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] ks=${d.ks.toFixed(2)} shininess=${d.shininess.toFixed(0)}\n` +
      `[3] PANTALLA: brillo blanco en la esfera`,
    ves: () => "VES: punto brillante que se mueve al girar la camara.",
  },

  sombra_art: {
    tema: "§4.1.3 Artistica",
    formula: "Sombra ≠ negro realista\n\nVarias capas: color + offset + alpha",
    explica: "Sombras moradas/azules desplazadas bajo el objeto (estilo ilustracion).",
    liveInicial: "[1] TEORIA: sombra estilizada\n[2] CODIGO: manchas de color\n[3] PANTALLA: 3 sombras",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] COLORES: morado, azul, rosa (alpha 0.35)\n` +
      `[3] PANTALLA: sombras se mueven con la esfera`,
    ves: () => "VES: manchas de color semitransparentes, no shadow map.",
  },

  bump: {
    tema: "§4.2 Texturas · §4.2.1 BUMP",
    formula: "Normal' = perturbada por mapa de altura (grises)\n\nRelieve falso sin mas poligonos",
    explica: "Canvas en escala de grises como bumpMap. bumpScale controla intensidad (C#).",
    liveInicial: "[1] TEORIA: bump map\n[2] CODIGO C#: bumpScale\n[3] PANTALLA: tablero con relieve",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] bumpScale=${d.bumpScale.toFixed(2)}\n` +
      `[3] PANTALLA: cuadros parecen hundidos/salidos`,
    ves: () => "VES: plano inclinado con patron de tablero en relieve.",
  },

  ambiente: {
    tema: "§4.2.2 Mapas de ambiente",
    formula: "color ≈ reflexion del entorno (cubemap)\n\nenvMap = 6 caras del entorno",
    explica: "Esfera refleja cubemap generado (cielo/suelo por cara). Gira para ver reflejos.",
    liveInicial: "[1] TEORIA: cubemap\n[2] CODIGO: envMap en Phong\n[3] PANTALLA: esfera reflectante",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] reflectivity alta + envMap\n` +
      `[3] PANTALLA: colores del entorno en la esfera`,
    ves: () => "VES: esfera tipo 'cromo' refleja el cubemap.",
  },

  mapa_sombra: {
    tema: "§4.2.3 Mapas de sombras",
    formula: "shadowMap = depth buffer desde la luz\n\nCompara profundidad pixel vs mapa",
    explica: "DirectionalLight con castShadow. Cuadro azul auxiliar. Frustum de sombra visible (helper).",
    liveInicial: "[1] TEORIA: shadow mapping\n[2] GPU: depth pass\n[3] PANTALLA: sombras duras",
    live: (d) =>
      `[1] TEORIA: ${d.descripcion}\n` +
      `[2] mapSize=512x512 PCF soft\n` +
      `[3] objetoY=${d.objetoY.toFixed(2)} (rebota)`,
    ves: () => "VES: sombras reales en piso; wireframe = frustum de la luz.",
  },

  luz: {
    tema: "§4.3 Luz",
    formula:
      "AmbientLight: Ia global\nDirectionalLight: rayos paralelos (sol)\nPointLight: punto en el espacio",
    explica: "Tres tipos visibles con helpers (flecha y esfera). Cada uno aporta distinto.",
    liveInicial: "[1] TEORIA: 3 tipos\n[2] HELPERS: visualizan luz\n[3] PANTALLA: mezcla en esfera",
    live: (d) =>
      `[1] AMBIENT: Ia=${d.ambientIntensity.toFixed(2)}\n` +
      `[2] DIRECTIONAL: intensidad=${d.lightIntensity.toFixed(2)}\n` +
      `[3] POINT: naranja cerca del objeto`,
    ves: () => "VES: iconos de luz direccional (amarilla) y puntual (naranja).",
  },

  color_ilum: {
    tema: "§4.4 Color bajo iluminacion",
    formula: "I_final = I_luz ⊙ color_material\n\n⊙ = producto por canal RGB",
    explica: "Esfera blanca iluminada por luces R, G, B. Donde se mezclan ves colores secundarios.",
    liveInicial: "[1] TEORIA: luz coloreada\n[2] 3 PointLight RGB\n[3] PANTALLA: mezcla en esfera",
    live: (d) =>
      `[1] LUZ R=(${d.lightR.toFixed(2)})\n` +
      `[2] LUZ G=(${d.lightG.toFixed(2)}) B=(${d.lightB.toFixed(2)})\n` +
      `[3] PANTALLA: zonas rojas, verdes, azules y mezclas`,
    ves: () => "VES: esfera blanca teñida por cada luz de color.",
  },

  iluminacion: {
    tema: "§4.5 Iluminacion (escena completa)",
    formula: "I = ka*Ia + kd*Id*(N·L) + ks*Is*(R·V)^n + sombras",
    explica: "Ambient + directional + point + Phong + shadow map. Toro y esfera con sombras.",
    liveInicial: "[1] TEORIA: pipeline completo\n[2] CODIGO C#: todos los coeficientes\n[3] PANTALLA: escena final",
    live: (d) =>
      `[1] ka=${d.ka.toFixed(2)} kd=${d.kd.toFixed(2)} ks=${d.ks.toFixed(2)}\n` +
      `[2] LUZ dir + point + ambient\n` +
      `[3] SOMBRAS: activas en piso`,
    ves: () => "VES: escena oscura con luces calidas y sombras proyectadas.",
  },
};

/** Convierte la matriz numérica a texto alineado para el panel */
function fmtMat(m) {
  if (!m) return "";
  return m.map((row) => "    " + row.map((v) => Number(v).toFixed(2).padStart(6)).join(" ")).join("\n");
}

/** Rellena el panel derecho al entrar en una etapa (texto fijo inicial) */
export function mostrarTeoriaEstatica(clave) {
  const t = TEORIA[clave];
  if (!t) return;
  document.getElementById("teoriaTema").textContent = t.tema;
  document.getElementById("teoriaFormula").textContent = t.formula;
  document.getElementById("teoriaExplica").textContent = t.explica;
  document.getElementById("teoriaLive").textContent = t.liveInicial;
  const es2d = clave.endsWith("2d") || clave === "viewport";
  const esLuz =
    clave.startsWith("sombra_") ||
    ["bump", "ambiente", "mapa_sombra", "luz", "color_ilum", "iluminacion"].includes(clave);
  document.getElementById("teoriaVes").textContent = es2d
    ? "Observa el canvas 2D al centro."
    : esLuz
      ? "Observa la escena 3D con luces reales."
      : "Observa el modelo 3D al centro.";
}

/** Actualiza el bloque "en vivo" mientras corre la animación */
export function actualizarTeoriaLive(clave, ...args) {
  const t = TEORIA[clave];
  if (!t || !t.live) return;
  document.getElementById("teoriaLive").textContent = t.live(...args);
  if (t.ves) {
    const v = args.length === 1 ? t.ves(args[0]) : t.ves(...args);
    if (v) document.getElementById("teoriaVes").textContent = v;
  }
}

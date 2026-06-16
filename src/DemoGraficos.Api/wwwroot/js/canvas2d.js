/**
 * canvas2d.js — Dibujo en 2D para el capítulo 3
 *
 * Aquí no usamos Three.js: es un canvas plano como en Paint.
 * Dibujamos ejes, una cuadrícula y triángulos (original vs transformado).
 */

// Rango visible del "mundo" matemático (ejes X e Y)
const WORLD = { xMin: -2.5, xMax: 3, yMin: -1.5, yMax: 2.5 };

/** Convierte un color numérico (0xff0000) a texto "#ff0000" para el canvas */
function hexCss(hex) {
  return "#" + hex.toString(16).padStart(6, "0");
}

/**
 * Pasa de coordenadas del mundo (ej. x=1, y=2) a píxeles en pantalla.
 * En matemáticas Y sube; en pantalla Y baja, por eso invertimos.
 */
function worldToScreen(x, y, rect, pad = 0.12) {
  const pw = rect.w * (1 - 2 * pad);
  const ph = rect.h * (1 - 2 * pad);
  const sx = rect.x + pad * rect.w + ((x - WORLD.xMin) / (WORLD.xMax - WORLD.xMin)) * pw;
  const sy = rect.y + pad * rect.h + ph - ((y - WORLD.yMin) / (WORLD.yMax - WORLD.yMin)) * ph;
  return [sx, sy];
}

/** Igual pero para coordenadas ya normalizadas 0..1 (viewport) */
function normToScreen(x, y, rect, pad = 0.1) {
  const pw = rect.w * (1 - 2 * pad);
  const ph = rect.h * (1 - 2 * pad);
  const sx = rect.x + pad * rect.w + x * pw;
  const sy = rect.y + pad * rect.h + (1 - y) * ph;
  return [sx, sy];
}

/** Dibuja fondo blanco, cuadrícula fina y ejes X/Y más gruesos */
function drawGrid(ctx, rect) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  ctx.fillStyle = "#fafafa";
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  ctx.strokeStyle = "#ddd";
  ctx.lineWidth = 1;
  for (let x = Math.ceil(WORLD.xMin); x <= WORLD.xMax; x++) {
    const [x0, y0] = worldToScreen(x, WORLD.yMin, rect, 0.12);
    const [, y1] = worldToScreen(x, WORLD.yMax, rect, 0.12);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0, y1);
    ctx.stroke();
  }
  for (let y = Math.ceil(WORLD.yMin); y <= WORLD.yMax; y++) {
    const [x0, y0] = worldToScreen(WORLD.xMin, y, rect, 0.12);
    const [x1] = worldToScreen(WORLD.xMax, y, rect, 0.12);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y0);
    ctx.stroke();
  }

  const [ox, oy] = worldToScreen(0, 0, rect, 0.12);
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rect.x + 12, oy);
  ctx.lineTo(rect.x + rect.w - 12, oy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ox, rect.y + rect.h - 12);
  ctx.lineTo(ox, rect.y + 12);
  ctx.stroke();
  ctx.fillStyle = "#333";
  ctx.font = "12px Courier New";
  ctx.fillText("X", rect.x + rect.w - 22, oy - 6);
  ctx.fillText("Y", ox + 6, rect.y + 18);
  ctx.restore();
}

/**
 * Dibuja un polígono (lista de puntos).
 * dashed=true → línea punteada gris (figura original)
 * dashed=false → relleno con color de la paleta (figura transformada)
 */
function drawPoly(ctx, pts, rect, color, dashed, toScreen = worldToScreen) {
  if (!pts?.length) return;
  ctx.save();
  ctx.beginPath();
  const [x0, y0] = toScreen(pts[0][0], pts[0][1], rect, 0.12);
  ctx.moveTo(x0, y0);
  for (let i = 1; i < pts.length; i++) {
    const [xi, yi] = toScreen(pts[i][0], pts[i][1], rect, 0.12);
    ctx.lineTo(xi, yi);
  }
  ctx.closePath();
  if (dashed) {
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "#888";
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = color + "55";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

/** Título pequeño arriba del área de dibujo */
function drawLabel(ctx, text, rect) {
  ctx.fillStyle = "#222";
  ctx.font = "bold 13px Times New Roman";
  ctx.fillText(text, rect.x + 8, rect.y + 18);
}

/** Ajusta el tamaño del canvas al de la ventana del navegador */
export function resizeCanvas2d(canvas) {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

/** Etapas 09–13: triángulo gris (antes) y de color (después de la matriz) */
export function dibujarTransform2D(canvas, data, colorHex) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(0, 0, w, h);

  const rect = { x: w * 0.22, y: h * 0.08, w: w * 0.56, h: h * 0.72 };
  drawGrid(ctx, rect);
  drawLabel(ctx, "Plano 2D (coordenadas mundo)", rect);
  drawPoly(ctx, data.original, rect, "#888888", true);
  drawPoly(ctx, data.transformado, rect, hexCss(colorHex), false);
}

/** Etapa 14: izquierda = mundo, derecha = cómo se ve en pantalla */
export function dibujarViewport(canvas, data, colorHex) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(0, 0, w, h);

  const left = { x: w * 0.2, y: h * 0.1, w: w * 0.34, h: h * 0.68 };
  const right = { x: w * 0.56, y: h * 0.1, w: w * 0.24, h: h * 0.68 };

  drawGrid(ctx, left);
  drawLabel(ctx, "Window (mundo)", left);

  // Rectángulo azul punteado = ventana de recorte en el mundo
  const [wx0, wy0] = worldToScreen(data.xwMin, data.ywMin, left, 0.12);
  const [wx1, wy1] = worldToScreen(data.xwMax, data.ywMax, left, 0.12);
  ctx.strokeStyle = "#0066cc";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 3]);
  ctx.strokeRect(Math.min(wx0, wx1), Math.min(wy0, wy1), Math.abs(wx1 - wx0), Math.abs(wy1 - wy0));
  ctx.setLineDash([]);

  drawPoly(ctx, data.original, left, "#888888", true);

  ctx.fillStyle = "#fafafa";
  ctx.fillRect(right.x, right.y, right.w, right.h);
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.strokeRect(right.x, right.y, right.w, right.h);
  drawLabel(ctx, "Viewport (pantalla)", right);

  // Rectángulo naranja = zona donde realmente se dibuja en pantalla
  const vpRect = {
    x: right.x + right.w * data.xvMin,
    y: right.y + right.h * (1 - data.yvMax),
    w: right.w * (data.xvMax - data.xvMin),
    h: right.h * (data.yvMax - data.yvMin),
  };
  ctx.strokeStyle = "#cc6600";
  ctx.lineWidth = 2;
  ctx.strokeRect(vpRect.x, vpRect.y, vpRect.w, vpRect.h);

  drawPoly(ctx, data.enViewport, vpRect, hexCss(colorHex), false, normToScreen);

  ctx.fillStyle = "#444";
  ctx.font = "12px Courier New";
  ctx.fillText("→", w * 0.52, h * 0.45);
  ctx.fillText(`sx=${data.sx.toFixed(3)} sy=${data.sy.toFixed(3)}`, w * 0.56, h * 0.82);
}

/** Formatea la matriz 3×3 para mostrarla en el panel izquierdo */
export function formatMatriz(m) {
  if (!m) return "";
  return m.map((row) => row.map((v) => v.toFixed(2).padStart(7)).join(" ")).join("\n");
}

// =============================================================================
// Program.cs — Punto de entrada del servidor web
// =============================================================================
// Este archivo arranca la aplicación en Docker. Sirve la página y expone
// rutas /api/... para que el navegador pida datos calculados en C#.
// =============================================================================

using DemoGraficos.Core;
using DemoGraficos.Core.Animation;
using DemoGraficos.Core.Transforms;
using DemoGraficos.Core.Transforms2D;
using DemoGraficos.Core.Physics;
using DemoGraficos.Core.Lighting;

var builder = WebApplication.CreateBuilder(args);
// Escuchamos en el puerto 8080 dentro del contenedor (Docker lo mapea al 8085)
builder.WebHost.UseUrls("http://0.0.0.0:8080");

var app = builder.Build();

// Sirve index.html, app.js, css, etc. desde la carpeta wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

// Comprueba que el servidor está vivo
app.MapGet("/api/health", () => Results.Ok(new { ok = true, motor = "DemoGraficos", runtime = "net8.0" }));

// Lista de las 24 etapas (botones del dock)
app.MapGet("/api/etapas", () => Results.Ok(EtapasCatalog.All));

// §2 — Física de la bola rebotando
app.MapGet("/api/bola", (double? t) => Results.Ok(BolaPhysics.Get(t ?? 0)));

// §2 — Mover, girar, expandir en 3D
app.MapGet("/api/transform/{tipo}", (string tipo, double? t) =>
    Results.Ok(TransformDemo.Get(tipo, t ?? 0)));

// §2 — Ángulos del muñeco caminando
app.MapGet("/api/walk", (double? t) => Results.Ok(WalkCycle.Compute(t ?? 0)));

// §3 — Transformaciones 2D (trasladar, rotar, etc.)
app.MapGet("/api/transform2d/{tipo}", (string tipo, double? t) =>
    Results.Ok(Transform2DDemo.Get(tipo, t ?? 0)));

// §3 — Ventana y viewport
app.MapGet("/api/viewport", (double? t) => Results.Ok(ViewportDemo.Get(t ?? 0)));

// §4 — Iluminación, sombras y materiales
app.MapGet("/api/lighting/{tipo}", (string tipo, double? t) =>
    Results.Ok(LightingDemo.Get(tipo, t ?? 0)));

app.Run();

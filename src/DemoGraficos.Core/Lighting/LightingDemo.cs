namespace DemoGraficos.Core.Lighting;

// Números que el navegador usa para luces, materiales y sombras (capítulo 4)
public record LightingParams(
    string Tipo,
    string Descripcion,
    string Formula,
    double Ka,              // luz ambiente sobre el material
    double Kd,              // cuánto refleja la luz difusa
    double Ks,              // brillo especular (Phong)
    double Shininess,       // qué tan "duro" es el brillo
    double LightX, double LightY, double LightZ,  // de dónde viene la luz
    double LightIntensity,
    double AmbientIntensity,
    double BumpScale,       // intensidad del relieve falso (bump)
    double LightR, double LightG, double LightB,  // color de la luz (RGB 0–1)
    double ObjetoY          // altura del objeto (para animar rebotes con sombra)
);

/// <summary>
/// Parámetros de iluminación para cada etapa del capítulo 4.
/// La posición de la luz se mueve suavemente con el tiempo (senos).
/// </summary>
public static class LightingDemo
{
    public static LightingParams Get(string tipo, double t)
    {
        // La luz "orbita" alrededor de la escena
        var lx = Math.Sin(t * 0.7) * 3;
        var ly = 2.5 + Math.Sin(t * 0.4) * 0.5;
        var lz = Math.Cos(t * 0.7) * 3;
        var bump = 0.15 + Math.Abs(Math.Sin(t * 1.1)) * 0.35;

        return tipo.ToLowerInvariant() switch
        {
            // §4.1.1 — Solo luz difusa, sin punto brillante
            "difusa" => new(
                "difusa",
                "Modelo difuso (Lambert): sin brillo especular",
                "I = ka*Ia + kd*Id*max(N·L, 0)",
                0.15, 0.85, 0.0, 1,
                lx, ly, lz, 1.0, 0.35, bump,
                1, 1, 1, 0.5),

            // §4.1.2 — Aparece el brillo blanco (Phong)
            "phong" => new(
                "phong",
                "Modelo Phong: componente especular (R·V)^n",
                "I = ka*Ia + kd*Id*(N·L) + ks*Is*(R·V)^n",
                0.1, 0.6, 0.9, 40 + 20 * Math.Sin(t),
                lx, ly, lz, 1.2, 0.2, bump,
                1, 1, 1, 0.5),

            // §4.1.3 — Sombras de colores, estilo dibujo
            "artistica" => new(
                "artistica",
                "Sombra artistica: manchas de color desplazadas (estilo dibujo)",
                "Sombra ≠ solo negro: color + offset + alpha",
                0.2, 0.7, 0.0, 1,
                lx, ly, lz, 0.9, 0.4, bump,
                0.6, 0.2, 0.9, 0.5),

            // §4.2.1 — Relieve sin más polígonos
            "bump" => new(
                "bump",
                "Mapa BUMP: simula relieve sin cambiar la malla",
                "Normal perturbada por mapa de altura (grises)",
                0.12, 0.75, 0.25, 18,
                lx, ly, lz, 1.0, 0.25, bump,
                1, 1, 1, 0),

            // §4.2.2 — La esfera refleja el entorno
            "ambiente" => new(
                "ambiente",
                "Mapa de ambiente: reflejos del entorno en la superficie",
                "color ≈ reflexion del cubemap / entorno",
                0.05, 0.35, 0.95, 60,
                lx, ly, lz, 0.8, 0.15, bump,
                1, 1, 1, 0.5),

            // §4.2.3 — Sombras reales con mapa de profundidad
            "shadowmap" => new(
                "shadowmap",
                "Mapa de sombras: depth buffer desde la luz",
                "shadowMap = profundidad desde camara de la luz",
                0.1, 0.7, 0.3, 24,
                lx, ly, lz, 1.1, 0.15, bump,
                1, 1, 1, 0.55 + Math.Sin(t) * 0.15),

            // §4.3 — Tres tipos de luz a la vez
            "luz" => new(
                "luz",
                "Tipos de luz: ambiental, direccional, puntual",
                "Ambient + Directional + PointLight",
                0.2, 0.5, 0.4, 30,
                lx, ly, lz, 0.8 + 0.4 * Math.Sin(t), 0.25, bump,
                1, 0.95, 0.8, 0.5),

            // §4.4 — Luces roja, verde y azul mezclándose
            "color" => new(
                "color",
                "Color bajo iluminacion: luz coloreada × material",
                "I_final = I_luz * color_material (por canal RGB)",
                0.1, 0.8, 0.2, 20,
                2, 2, 2, 1.0, 0.1, bump,
                0.5 + 0.5 * Math.Sin(t), 0.5 + 0.5 * Math.Sin(t + 2), 0.5 + 0.5 * Math.Sin(t + 4),
                0.5),

            // §4.5 — Todo junto: varias luces + sombras
            "iluminacion" => new(
                "iluminacion",
                "Escena completa: multiples luces + sombras + material",
                "Ambient + Directional + Point + Phong + shadowMap",
                0.12, 0.65, 0.55, 35,
                lx, ly, lz, 1.0, 0.18, bump,
                1, 0.92, 0.85, 0.5 + Math.Sin(t * 0.5) * 0.1),

            _ => new(
                "base",
                "Iluminacion",
                "I = ka*Ia + kd*Id*(N·L)",
                0.15, 0.7, 0.3, 20,
                lx, ly, lz, 1.0, 0.3, bump,
                1, 1, 1, 0.5),
        };
    }
}

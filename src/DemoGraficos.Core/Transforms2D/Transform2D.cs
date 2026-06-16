namespace DemoGraficos.Core.Transforms2D;

// Resultado de aplicar una transformación 2D a un triángulo
public record Transform2DResult(
    string Tipo,
    string Descripcion,
    double[][] Matriz,       // matriz 3×3 que usamos en clase
    double[][] Original,     // puntos antes de transformar
    double[][] Transformado  // puntos después
);

/// <summary>
/// Transformaciones en el plano 2D (capítulo 3).
/// Partimos de un triángulo fijo y lo movemos, rotamos, espejamos, etc.
/// </summary>
public static class Transform2DDemo
{
    // Triángulo de ejemplo (como una flecha apuntando arriba)
    static readonly double[][] Base =
    [
        [0, 0],
        [1, 0],
        [0.5, 1.2],
    ];

    public static Transform2DResult Get(string tipo, double t)
    {
        var (mat, desc) = tipo.ToLowerInvariant() switch
        {
            "traslacion" => TraslacionMeta(t),
            "escala" => EscalaMeta(t),
            "rotacion" => RotacionMeta(t),
            "reflexion" => ReflexionMeta(t),
            "corte" => CorteMeta(t),
            _ => (Identidad(), "Identidad"),
        };

        var orig = Base.Select(p => (double[])p.Clone()).ToArray();
        var trans = Apply(mat, orig);
        return new(tipo, desc, mat, orig, trans);
    }

    // Matriz "no hacer nada"
    static double[][] Identidad() =>
    [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
    ];

    // Desplazar: sumar tx y ty a cada punto
    static double[][] Traslacion(double t)
    {
        var tx = Math.Sin(t * 1.1) * 1.4;
        var ty = Math.Cos(t * 0.9) * 0.9;
        return [[1, 0, tx], [0, 1, ty], [0, 0, 1]];
    }

    // Agrandar o encoger en X e Y por separado
    static double[][] Escala(double t)
    {
        var sx = 0.6 + 0.5 * Math.Abs(Math.Sin(t * 1.5));
        var sy = 0.6 + 0.5 * Math.Abs(Math.Cos(t * 1.2));
        return [[sx, 0, 0], [0, sy, 0], [0, 0, 1]];
    }

    // Girar alrededor del origen (0,0)
    static double[][] Rotacion(double t)
    {
        var rad = t * 0.8;
        var c = Math.Cos(rad);
        var s = Math.Sin(rad);
        return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
    }

    // Espejo: alternamos reflejo en eje X o en eje Y
    static double[][] Reflexion(double t) =>
        Math.Sin(t * 0.7) >= 0
            ? [[1, 0, 0], [0, -1, 0], [0, 0, 1]]   // flip vertical
            : [[-1, 0, 0], [0, 1, 0], [0, 0, 1]];  // flip horizontal

    // Corte (shear): inclina la figura como un paralelogramo
    static double[][] Corte(double t)
    {
        var shx = Math.Sin(t * 1.3) * 0.55;
        var shy = Math.Cos(t * 1.0) * 0.35;
        return [[1, shx, 0], [shy, 1, 0], [0, 0, 1]];
    }

    static (double[][], string) TraslacionMeta(double t)
    {
        var m = Traslacion(t);
        return (m, $"T({m[0][2]:F2}, {m[1][2]:F2})");
    }

    static (double[][], string) EscalaMeta(double t)
    {
        var m = Escala(t);
        return (m, $"S({m[0][0]:F2}, {m[1][1]:F2})");
    }

    static (double[][], string) RotacionMeta(double t)
    {
        var m = Rotacion(t);
        var deg = t * 0.8 * 180 / Math.PI;
        return (m, $"R({deg:F0}°)");
    }

    static (double[][], string) ReflexionMeta(double t)
    {
        var m = Reflexion(t);
        var eje = m[0][0] < 0 ? "eje Y" : "eje X";
        return (m, $"Reflexion sobre {eje}");
    }

    static (double[][], string) CorteMeta(double t)
    {
        var m = Corte(t);
        return (m, $"Corte shx={m[0][1]:F2} shy={m[1][0]:F2}");
    }

    // Multiplica la matriz por cada punto [x, y]
    static double[][] Apply(double[][] m, double[][] pts) =>
        pts.Select(p =>
        {
            var x = m[0][0] * p[0] + m[0][1] * p[1] + m[0][2];
            var y = m[1][0] * p[0] + m[1][1] * p[1] + m[1][2];
            return new[] { x, y };
        }).ToArray();
}

namespace DemoGraficos.Core.Transforms2D;

// Datos para dibujar la etapa "ventana → viewport"
public record ViewportResult(
    double XwMin, double XwMax, double YwMin, double YwMax,  // rectángulo en "mundo"
    double XvMin, double XvMax, double YvMin, double YvMax,  // rectángulo en pantalla (0–1)
    double Sx, double Sy,                                     // factores de escala
    double[][] Original,
    double[][] EnViewport,  // mismo triángulo ya convertido a coordenadas de pantalla
    string Descripcion
);

/// <summary>
/// Muestra cómo lo que dibujas en coordenadas "del mundo" se estira
/// para caber en un rectángulo de la pantalla (viewport).
/// </summary>
public static class ViewportDemo
{
    static readonly double[][] Base =
    [
        [0, 0],
        [1, 0],
        [0.5, 1.2],
    ];

    public static ViewportResult Get(double t)
    {
        // La ventana del mundo se hace un poco más grande/pequeña con el tiempo
        var pad = 0.25 + 0.15 * Math.Sin(t * 0.9);
        var xwMin = -1.2 - pad;
        var xwMax = 1.8 + pad * 0.5;
        var ywMin = -0.4 - pad * 0.5;
        var ywMax = 1.6 + pad;

        // Dónde en la pantalla (normalizado 0..1) queremos dibujar
        var xvMin = 0.08;
        var xvMax = 0.42;
        var yvMin = 0.12;
        var yvMax = 0.88;

        var sx = (xvMax - xvMin) / (xwMax - xwMin);
        var sy = (yvMax - yvMin) / (ywMax - ywMin);

        var orig = Base.Select(p => (double[])p.Clone()).ToArray();
        var mapped = orig.Select(p => Map(p[0], p[1], xwMin, xwMax, ywMin, ywMax, xvMin, xvMax, yvMin, yvMax)).ToArray();

        var desc =
            $"window=[{xwMin:F1},{xwMax:F1}]x[{ywMin:F1},{ywMax:F1}]\n" +
            $"viewport=[{xvMin:F2},{xvMax:F2}]x[{yvMin:F2},{yvMax:F2}]";

        return new(xwMin, xwMax, ywMin, ywMax, xvMin, xvMax, yvMin, yvMax, sx, sy, orig, mapped, desc);
    }

    // Fórmulas del libro: de coordenada mundo (xw,yw) a pantalla (xv,yv)
    static double[] Map(
        double xw, double yw,
        double xwMin, double xwMax, double ywMin, double ywMax,
        double xvMin, double xvMax, double yvMin, double yvMax)
    {
        var sx = (xvMax - xvMin) / (xwMax - xwMin);
        var sy = (yvMax - yvMin) / (ywMax - ywMin);
        var xv = sx * (xw - xwMin) + xvMin;
        var yv = sy * (yw - ywMin) + yvMin;
        return [xv, yv];
    }
}

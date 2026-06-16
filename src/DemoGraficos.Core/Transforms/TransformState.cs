namespace DemoGraficos.Core.Transforms;

// Posición, rotación y escala de un objeto 3D en un momento dado
public record TransformState(
    double PosX,
    double PosY,
    double PosZ,
    double RotXDeg,
    double RotYDeg,
    double RotZDeg,
    double ScaleX,
    double ScaleY,
    double ScaleZ,
    string Descripcion
);

/// <summary>
/// Animaciones simples en 3D: agrandar/encoger, mover en el piso, girar.
/// El navegador aplica estos números al modelo Three.js.
/// </summary>
public static class TransformDemo
{
    public static TransformState Get(string tipo, double phase)
    {
        return tipo.ToLowerInvariant() switch
        {
            "expandir" => Expandir(phase),
            "mover" => Mover(phase),
            "girar" => Girar(phase),
            _ => Identity(),
        };
    }

    // Sin cambios: tamaño 1, sin mover ni girar
    static TransformState Identity() =>
        new(0, 0, 0, 0, 0, 0, 1, 1, 1, "Identidad");

    // La esfera pulsa: crece y se encoge con un seno
    static TransformState Expandir(double t)
    {
        var s = 1.0 + 0.4 * Math.Sin(t * 2.5);
        return new(0, 0, 0, 0, 0, 0, s, s, s, $"escala = {s:F2}");
    }

    // Se mueve en forma de "8" sobre el piso (eje X y Z)
    static TransformState Mover(double t)
    {
        var x = Math.Sin(t * 1.2) * 2.5;
        var z = Math.Cos(t * 0.9) * 1.5;
        return new(x, 0, z, 0, 0, 0, 1, 1, 1, $"pos x={x:F1} z={z:F1}");
    }

    // Gira sobre sí misma; también inclina un poco en X
    static TransformState Girar(double t)
    {
        var y = (t * 45) % 360;
        var x = Math.Sin(t * 0.7) * 25;
        return new(0, 0.5, 0, x, y, 0, 1, 1, 1, $"rotacion Y = {y:F0} grados");
    }
}

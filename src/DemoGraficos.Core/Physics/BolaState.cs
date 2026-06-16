namespace DemoGraficos.Core.Physics;

// Lo que devolvemos al navegador sobre la bola en cada instante
public record BolaState(
    double PosX,
    double PosY,
    double PosZ,
    double VelY,      // velocidad vertical (positiva = sube)
    double Radio,
    string Formula
);

/// <summary>
/// Simula una bola que cae, rebota en el suelo y vuelve a subir.
/// El navegador solo mueve la esfera; aquí está la "física" en C#.
/// </summary>
public static class BolaPhysics
{
    const double Gravedad = 9.81;       // como en la vida real, tira hacia abajo
    const double Radio = 0.45;          // tamaño de la bola en la escena
    const double Suelo = Radio;         // altura del suelo (centro de la esfera)
    const double Rebote = 0.82;         // pierde un poco de energía en cada rebote
    const double ImpulsoInicial = 4.2;  // velocidad con la que arranca hacia arriba

    /// <summary>
    /// Dado un tiempo t en segundos, calcula dónde estaría la bola.
    /// Avanzamos la simulación paso a paso hasta llegar a t.
    /// </summary>
    public static BolaState Get(double t)
    {
        var y = Suelo;
        var vy = ImpulsoInicial;
        var dt = 1.0 / 120.0;  // pasos pequeños para que se vea suave
        var sim = 0.0;

        while (sim < t)
        {
            vy -= Gravedad * dt;  // la gravedad frena la subida o acelera la caída
            y += vy * dt;

            // Si tocó el suelo, rebota hacia arriba (con menos fuerza)
            if (y <= Suelo)
            {
                y = Suelo;
                vy = Math.Abs(vy) * Rebote;
                if (vy < 0.08) vy = ImpulsoInicial * 0.55;  // si casi se paró, la empujamos otra vez
            }
            sim += dt;
        }

        return new(
            0,
            Math.Round(y, 4),
            0,
            Math.Round(vy, 4),
            Radio,
            $"y={y:F2} vy={vy:F2} (simulacion C#)"
        );
    }
}

namespace DemoGraficos.Core.Animation;

// Ángulos de cada parte del cuerpo para el muñeco que camina
public record BoneAngles(
    double RootY,         // pequeño balanceo arriba/abajo al caminar
    double HipSwing,
    double SpineLean,
    double LeftThigh,     // muslo izquierdo
    double LeftShin,      // pantorrilla izquierda
    double LeftFoot,
    double RightThigh,
    double RightShin,
    double RightFoot,
    double LeftUpperArm,
    double LeftForearm,
    double RightUpperArm,
    double RightForearm,
    double PhaseDeg,      // en qué punto del ciclo de paso vamos (0–360°)
    string Nota
);

/// <summary>
/// Genera el movimiento de caminar con matemáticas (senos).
/// Piernas y brazos van en contrafase: cuando una pierna adelante, el brazo contrario también.
/// </summary>
public static class WalkCycle
{
    public static BoneAngles Compute(double timeSeconds)
    {
        // Un ciclo completo de paso tarda ~1 segundo (fase en radianes)
        var phase = timeSeconds * 2 * Math.PI * 0.9;
        var deg = phase * 180 / Math.PI;

        var hip = Math.Sin(phase) * 8;
        var bounce = Math.Abs(Math.Cos(phase)) * 0.06;  // el cuerpo sube un poco en cada paso

        // Piernas: una adelante cuando la otra va atrás (desfase de 180°)
        var lThigh = Math.Sin(phase) * 35;
        var rThigh = Math.Sin(phase + Math.PI) * 35;

        var lShin = Math.Max(0, -Math.Sin(phase)) * 55 + 8;
        var rShin = Math.Max(0, -Math.Sin(phase + Math.PI)) * 55 + 8;

        var lFoot = Math.Sin(phase + 0.4) * 18;
        var rFoot = Math.Sin(phase + Math.PI + 0.4) * 18;

        // Brazos: opuestos a las piernas del mismo lado
        var lArm = Math.Sin(phase + Math.PI) * 28;
        var rArm = Math.Sin(phase) * 28;

        return new(
            bounce,
            hip,
            Math.Sin(phase * 2) * 3,
            lThigh,
            lShin,
            lFoot,
            rThigh,
            rShin,
            rFoot,
            lArm,
            lArm * 0.35,
            rArm,
            rArm * 0.35,
            Math.Round(deg % 360, 1),
            "piernas y brazos con angulos del API"
        );
    }
}

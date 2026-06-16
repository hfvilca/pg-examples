namespace DemoGraficos.Core;

// Datos de una etapa: número, nombre interno, título visible y texto explicativo
public record EtapaInfo(int Id, string Clave, string Titulo, string Subtitulo, string Concepto);

/// <summary>
/// Catálogo de las 24 etapas del demo. Cada botón del dock sale de aquí.
/// </summary>
public static class EtapasCatalog
{
    public static IReadOnlyList<EtapaInfo> All { get; } =
    [
        // --- Capítulo 2: fundamentos de gráficos ---
        new(0, "hardware", "Pantalla y GPU", "§2.1 · §2.2", "Monitor, tarjeta grafica, driver y memoria de video. WebGL usa la GPU del PC."),
        new(1, "bola", "Bola rebotando", "§2.5 C#", "Fisica en C#: posicion Y con gravedad y rebote."),
        new(2, "expandir", "Expandir", "Transformacion", "Matriz de escala S(s) aplicada al objeto."),
        new(3, "transformar", "Mover y girar", "§2.2.2 E/S", "Traslacion y rotacion. El mouse es dispositivo de entrada."),
        new(4, "textura", "Textura UV", "§2.3.1 · §2.3.2", "Imagen raster repetida sobre el cubo (pixeles en UV)."),
        new(5, "pixeles", "Pixeles RGB", "§2.3.3", "Cada cuadro es un pixel con color RGB de la paleta."),
        new(6, "sombra", "Sombra en piso", "§2.3.4 intro", "Mancha semitransparente bajo el objeto."),
        new(7, "alpha", "Composicion Alpha", "§2.3.4", "Mezcla de color con canal alpha (transparencia)."),
        new(8, "caminar", "Persona caminando", "§2.5 C#", "Angulos FK calculados en C# y aplicados al esqueleto."),

        // --- Capítulo 3: transformaciones 2D ---
        new(9, "traslacion2d", "Traslacion 2D", "§3.1.1", "Matriz T(tx,ty) desplaza el poligono en el plano XY."),
        new(10, "escala2d", "Escalacion 2D", "§3.1.2", "Matriz S(sx,sy) cambia el tamano respecto al origen."),
        new(11, "rotacion2d", "Rotacion 2D", "§3.1.3", "Matriz R(theta) gira alrededor del origen."),
        new(12, "reflexion2d", "Reflexion 2D", "§3.1.3", "Espejo sobre eje X o eje Y."),
        new(13, "corte2d", "Corte 2D", "§3.1.4", "Matriz de corte (shear) inclina la figura."),
        new(14, "viewport", "Ventana y viewport", "§3.2.1", "Mapeo de coordenadas mundo (window) a pantalla (viewport)."),

        // --- Capítulo 4: iluminación y texturas avanzadas ---
        new(15, "sombra_difusa", "Sombra difusa", "§4.1.1", "Modelo Lambert: luz difusa sin brillo especular."),
        new(16, "sombra_phong", "Sombra Phong", "§4.1.2", "Modelo Phong: difusa + componente especular (R·V)^n."),
        new(17, "sombra_art", "Sombra artistica", "§4.1.3", "Sombras de color desplazadas, estilo artistico."),
        new(18, "bump", "Textura BUMP", "§4.2.1", "Mapa de relieve que altera las normales sin cambiar geometria."),
        new(19, "ambiente", "Mapa ambiente", "§4.2.2", "Reflejos del entorno (cubemap) en la superficie."),
        new(20, "mapa_sombra", "Mapa sombras", "§4.2.3", "Shadow mapping: buffer de profundidad desde la luz."),
        new(21, "luz", "Luz", "§4.3", "Tipos: ambiental, direccional y puntual."),
        new(22, "color_ilum", "Color", "§4.4", "Color del material modificado por el color de la luz."),
        new(23, "iluminacion", "Iluminacion", "§4.5", "Escena completa con multiples luces y sombras."),
    ];
}

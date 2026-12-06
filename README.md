# Neon Genesis Evangelion · Cronología del origen al final

Web de una sola página con la trama, los significados y las referencias de *Neon Genesis Evangelion* y *The End of Evangelion*, ordenados cronológicamente. Basada en la presentación de Figma del proyecto.

**Contiene spoilers.**

## Estructura

```
index.html      Contenido (4 capítulos + anexos)
css/styles.css  Estilos (tokens de color y tipografía del archivo de Figma)
js/main.js      Progreso de lectura, navegación activa, menú móvil y buscador del glosario
REVISION.md     Correcciones y cambios respecto a las diapositivas
```

HTML, CSS y JavaScript sin frameworks ni dependencias. Las fuentes (Oswald, Inter, Space Mono, Bodoni Moda) se cargan desde Google Fonts.

## Sistema de color

La paleta es la del archivo de Figma. El color tiene significado:

| Color | Uso |
|---|---|
| Morado `#625084` | Estructura: portadas de capítulo, cierre, navegación activa, barra de progreso |
| Rojo `#FF5947` | SEELE, Adán, Ángeles, Kaworu, impactos y Campo AT, Asuka, Kyoko y Eva-02 |
| Lila `#B7A4FF` | Shinji y la familia Ikari: Yui, Gendo y Eva-01 |
| Verde `#D0FA68` | NERV, GEHIRN, MAGI, Lilith, Rei y Eva-00 |
| Crema y grises | Títulos, texto, notas, anexos |

Para colorear un bloque, añade la clase `t-red`, `t-lav` o `t-lime`; sus etiquetas, cifras y numerales toman ese color.

## Imágenes

La web tiene 13 huecos para capturas. Mientras falte un archivo, se ve un marcador con su nombre. Guarda cada imagen en `img/` con el nombre exacto (JPG, proporción 4:3, unos 1600 × 1200 px y menos de 300 KB). La 12 es panorámica (16:9).

| Archivo | Momento | Dónde aparece |
|---|---|---|
| `01-segundo-impacto.jpg` | El Segundo Impacto visto desde la órbita | II · Segundo Impacto |
| `02-lilith-terminal-dogma.jpg` | Misato y Kaji ante Lilith (ep. 15) | II · Los Ángeles |
| `03-primer-combate.jpg` | El Eva-01 contra Sachiel (ep. 1–2) | III · Shinji |
| `03b-shamshel.jpg` | El Eva-01 contra Shamshel (ep. 3) | III · La vida en Tokio-3 |
| `04-operacion-yashima.jpg` | Shinji y Rei antes de la Operación Yashima (ep. 6) · **panorámica** | III · La vida en Tokio-3 |
| `05-dummy-plug.jpg` | El Eva-01 destroza el Eva-03 (ep. 18) | III · El Dummy Plug |
| `06-zeruel.jpg` | **Pendiente.** El Eva-01 en berserk frente a Zeruel (ep. 19) | III · El Eva-01 despierta |
| `07-lanza-arael.jpg` | El Eva-00 lanza la Lanza de Longinus (ep. 22) | III · Arael |
| `08-kaworu.jpg` | Kaworu Nagisa (ep. 24) | III · Kaworu |
| `09-misato-ascensor.jpg` | La despedida de Misato en el ascensor (EoE) | IV · El asalto a NERV |
| `10-rei-lilith.jpg` | Rei/Lilith en el Tercer Impacto (EoE) | IV · Rei elige a Shinji |
| `11-felicidades.jpg` | La felicitación final (ep. 26) | IV · Episodios 25 y 26 |
| `12-playa.jpg` | La playa, con los restos de Lilith (EoE) · **16:9** | IV · La playa |

Si usas capturas de la serie, cita siempre la fuente (el pie de foto ya indica el episodio).

## Verla en local

Abre `index.html` en el navegador.

## Publicar con GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / `(root)`.

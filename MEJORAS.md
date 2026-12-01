# Lista de mejoras — Ajedrez JAT

## Hecho
- [x] v1.0 (2026-11-28): pedido de Jorge: app de ajedrez con todas las ideas propuestas, y sobre todo la escalera:
      "haz una partida y evalúa en qué nivel estoy y así ir subiendo en la escalera".
      Partida de evaluación que analiza cada jugada y ubica en un peldaño; escalera de 15 peldaños con lecciones,
      ejercicios y retos; contra el celular (8 niveles); dos jugadores; reloj; pistas; deshacer; entrenador que explica
      errores; problema del día con racha; historial y estadísticas; partida guardada; tablero grande alto contraste;
      jugada en negritas grandes y en voz alta; respaldo en Descargas.
- [x] v1.1 (2026-11-29): pedido de Jorge: "enséñame cómo aperturar dependiendo de la apertura del rival".
      Nueva sección 📖 Aperturas según el rival: repertorio de 21 líneas (blancas: Sistema Londres contra 1...d5, Af5,
      c5+Db6, India de Rey, 1...c5, 1...e6, Holandesa; negras contra Italiana, Española, Española del cambio, Escocesa,
      mate del pastor, dama temprana, Vienesa, Gambito de Rey, Apertura del Centro, Gambito de Dama, Londres, 2.Cf3,
      Inglesa y 1.Cf3), cada jugada explicada. Modos Aprender (marca la jugada) y Practicar (te corrige), práctica al azar,
      chuleta, progreso (dominada = 2 veces sin errores), "seguir jugando desde aquí", y en las partidas el entrenador
      avisa qué toca según el repertorio o si el rival salió de él. Botón también en el peldaño 9.
- [x] v1.2 (2026-11-29): pedido de Jorge: "pon un actualizador para que se descargue desde la app".
      Al abrir la app revisa una vez al día si hay versión nueva en GitHub (Releases de Ajedrez.apk) y ofrece
      actualizar; también ⚙ Ajustes → 🔄 Buscar actualización. Descarga con barra de avance y abre el instalador.
      La primera vez Android pide activar "Permitir desde esta fuente".
- [x] v1.3 (2026-11-29): pedido de Jorge: "en las partidas de entrenamiento, cuando me equivoque dime por qué otra
      jugada es mejor y cuál es el objetivo". El entrenador ahora muestra: Tu jugada (qué falló: pieza colgada, mate
      que no viste, amenaza que no atendiste, rey/dama/peón de orilla en la apertura, pieza movida dos veces),
      Mejor era, 🎯 Objetivo (captura gratis, gana material, defiende/saca una pieza del ataque, evita mate, doble ataque,
      amenaza, jaque, desarrolla, centro, enroque, corona, activa el rey) y 📈 Cómo seguiría (3 jugadas).
      Al tocar Deshacer, marca la mejor jugada en el tablero para probarla. En los ejercicios no revela la solución.
- [x] v1.4 (2026-11-30): pedido de Jorge: "mejora el tablero" (con una imagen de referencia). Tablero con marco de
      madera y sombra, casillas crema y verde, piezas nuevas de forma clásica con relieve (degradado) y sombra, más grandes.
- [x] v1.5 (2026-11-30): pedido de Jorge: usar sus imágenes del "Maestro Veterano" (hoja de expresiones que él envió)
      como entrenador. Aparece en el cuadro del entrenador: normal (explica), contento (buena jugada / correcto),
      preocupado (error). Se mueve mientras habla la voz.
      (Jorge había pedido primero a Anatoli Karpov: se le explicó que no se usa la imagen de una persona real.)
- [x] v1.6 (2026-11-30): Jorge envió una captura de otra app de ajedrez como referencia (botón Jugar + barra inferior).
      Inicio nuevo con botón verde grande "Jugar" arriba y barra inferior propia: Inicio, Problemas (problema del día
      con aviso rojo si falta resolverlo + práctica por tema), Aprender (escalera), Aperturas y Más (dos jugadores,
      evaluar nivel, estadísticas, ajustes/respaldo/actualización). Íconos y colores propios de Ajedrez JAT.
- [x] v1.7 (2026-11-30): pedido de Jorge: "que sea más estética" con una imagen de referencia. Tema nuevo: fondo oscuro
      cálido con siluetas de piezas, tarjetas azul noche con borde dorado, botón Jugar verde con borde dorado y caballo,
      tarjeta del peldaño con letra grande elegante (serif), línea dorada y escalera dibujada, barra inferior a juego.
- [x] v1.8 (2026-11-30): pedido de Jorge: "la voz no me gusta, hay voces de hombre mejores, menos robóticas".
      ⚙ Ajustes → 🗣 Voz del maestro: lista de todas las voces en español del celular (calidad, si usa internet o hay
      que descargarla) con ▶ Probar y Elegir; deslizadores de Tono (más grave) y Velocidad; botón para abrir los
      ajustes de voz de Android y descargar voces de Google. Por defecto: la mejor voz instalada y tono algo grave (0.85).

## Pendiente / ideas
- [ ] Más líneas de aperturas (Siciliana y Caro-Kann como alternativas con negras, más respuestas raras del rival).
- [ ] Más ejercicios por peldaño (sobre todo tácticas y mate en 2) para que no se repitan.
- [ ] Revisar una partida terminada jugada por jugada con el análisis (adelante/atrás en el tablero).
- [ ] Ajustar la evaluación de nivel con partidas reales de Jorge (si lo ubica muy alto o muy bajo).
- [ ] Peldaño de "mate en 3" y de finales de torre.
- [ ] Recuperar el respaldo automáticamente en Android 13+ (no deja leer archivos de una instalación anterior sin elegirlos).

## Bitácora
- 2026-11-28: Creación. Mismo esquema que Carga JAT (Kotlin sin librerías, compila en GitHub Actions, firma jat.keystore),
  pero la interfaz es HTML/JS dentro de un WebView para poder probarla en el navegador.
  Motor probado con las pruebas estándar "perft" (cuenta exacta de jugadas legales en 5 posiciones difíciles: todo OK).
  Ejercicios verificados con el motor (cada uno tiene solución; los mates en 2 comprobados con un resolvedor exacto).
  Evaluación: pérdida promedio por jugada (centipeones) → peldaño; topes si deja piezas colgadas, no ve mates o
  pierde muy rápido; +1 si le gana a la computadora. Menos de 15 jugadas → máximo peldaño 8.
  Respaldo (regla JAT): Descargas/AjedrezJAT/respaldo_ajedrez_jat.json (si no se puede escribir, usa _2 … _6).
- 2026-11-29: v1.1 Aperturas según el rival (assets/aperturas.js + pantalla en app.js). Cada línea verificada con el
  motor: todas las jugadas legales y en cada posición tu repertorio tiene una sola respuesta (sin contradicciones).
  Respaldo (regla JAT): el progreso de aperturas va dentro del mismo respaldo_ajedrez_jat.json (campo "aperturas").
- 2026-11-29: v1.2 Actualizador (Actualizador.kt + ApkProvider; permisos INTERNET y REQUEST_INSTALL_PACKAGES).
  Compara el número de versión instalada (1.0.N) con el tag del último Release (v1.0.N). Mismo método que TV JAT.
  El repositorio se renombró a Jtbarzallo/Ajedrez.apk (con mayúscula); el actualizador usa ese nombre.
  Respaldo: antes de descargar se guarda todo; los datos no se pierden al actualizar (misma firma).
  IMPORTANTE: esta versión hay que instalarla a mano una vez; desde la siguiente ya se actualiza sola desde la app.
- 2026-11-29: v1.3 Entrenador explica objetivos (motor.js: amenazas(), objetivoJugada(), lineaEjemplo(); analizarJugada
  devuelve problema/objetivo/linea). Reglas del motor re-probadas (perft OK). Sin cambios en el respaldo.
- 2026-11-30: v1.4 Tablero nuevo (index.html: .marco/.tabla y degradados gBlanca/gNegra; app.js: piezas SVG propias). Sin cambios en el respaldo.
- 2026-11-30: v1.5 Maestro en el entrenador: assets/img/maestro_{normal,contento,preocupado}.png (recortadas de la imagen
  de Jorge, 220x280). Android avisa inicio/fin de la voz (UtteranceProgressListener → App.hablando). Sin cambios en el respaldo.
- 2026-11-30: v1.6 Barra inferior (index.html #barra-abajo, app.js pintarBarra/pestana, pantallas problemas y mas). Sin cambios en el respaldo.
- 2026-11-30: v1.7 Tema visual (index.html <style id="tema-jat">, encabezado con logo; app.js tarjeta .destacada). Sin cambios en el respaldo.
- 2026-11-30: v1.8 Elegir voz (MainActivity.kt: vocesDisponibles/ponerVoz/abrirAjustesVoz, aplicarVozGuardada).
  Respaldo: la voz, el tono y la velocidad elegidos se guardan también en el respaldo (ajustes.vozNombre/tono/velocidad)
  y se vuelven a aplicar al abrir la app.
- [x] 2026-11-30: pedido de Jorge: firma de autor **JanOceans** (olas verdes, "Jan" en verde) con "JAT – Jorge Andrés Toledo · Cuenca, Ecuador · mes y año de desarrollo" al pie de la pantalla. (Nov 2026)
- [x] 2026-11-30: pedido de Jorge: la firma JanOceans va dentro de una tarjeta blanca (letra oscura, "Jan" en verde), también en las apps de fondo oscuro.
- [x] 2026-11-30: pedido de Jorge (con su imagen de ejemplo): inicio con diseño sobrio en tono azul: tarjetas azul oscuro iguales (Jugar ya no es verde ni Evaluar dorado), íconos dorados de línea en lugar de emojis, y la firma JanOceans sin tarjeta, entre dos líneas finas, con olas y "Jan" en azul.

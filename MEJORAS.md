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

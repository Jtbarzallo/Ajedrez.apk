# ♞ Ajedrez JAT

App Android para **aprender y jugar ajedrez**, con una **Escalera de Ajedrez** que sube paso a paso y una **partida de evaluación** que te dice en qué peldaño empezar.

**Descargar:** sección *Releases* → `AjedrezJAT.apk` (se compila sola con GitHub Actions en cada cambio).

## Qué tiene
- 🎯 **Evaluar mi nivel:** juegas contra la computadora (nivel Aficionado). Cada jugada tuya se analiza: precisión, errores graves, mates que no viste. Al final te ubica en un peldaño.
- 🪜 **Escalera (15 peldaños):** movimiento de piezas → capturas → jaque → mate en 1 → no dejar piezas colgadas → horquillas → clavadas → mate en 2 → aperturas → finales → retos contra niveles 4 a 8. Cada peldaño tiene lección con tablero, ejercicios (se aprueba con 70 %) y partida de práctica.
- 📖 **Aperturas según el rival:** con blancas el Sistema Londres; con negras, qué responder a cada apertura del rival. Modo Aprender, Practicar, chuleta y consejo del entrenador durante las partidas.
- 🤖 **Contra el celular:** 8 niveles, elegir color, reloj (5/10/15 min).
- 🎓 **Entrenador:** después de cada jugada dice si fue buena y **explica por qué fue mala** (pieza colgada, mate que no viste, captura que no hiciste).
- 💡 **Pista** (la mejor jugada) y ↩ **Deshacer**.
- 👥 **Dos jugadores** en el mismo celular, con reloj y tablero que gira.
- 🧩 **Problema del día** con racha de días.
- 📊 **Estadísticas e historial:** ganadas/perdidas/tablas por nivel, precisión de las últimas partidas.
- 👀 **Para ver bien:** tablero grande y de alto contraste, la jugada en **negritas grandes** y **en voz alta**.
- 💾 **Respaldo:** todo se guarda también en `Descargas/AjedrezJAT/respaldo_ajedrez_jat.json` (sobrevive si se desinstala la app). Se recupera solo al reinstalar o con ⚙ → Recuperar respaldo.
- 🔄 **Actualizador:** la app avisa cuando hay versión nueva y la descarga e instala sola (⚙ → Buscar actualización).
- La partida sin terminar se guarda y se continúa desde el inicio.

## Cómo está hecha
- `android/app/src/main/assets/motor.js` — reglas completas (enroque, al paso, coronación, tablas) y la computadora (búsqueda alfa-beta).
- `assets/escalera.js` — lecciones y ejercicios (todos verificados con el motor).
- `assets/app.js` + `index.html` — pantallas.
- `MainActivity.kt` — WebView, voz (TextToSpeech) y respaldo.

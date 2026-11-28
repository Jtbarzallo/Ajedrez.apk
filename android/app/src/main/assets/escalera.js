/* Ajedrez JAT — Escalera de Ajedrez: peldaños con lección y ejercicios.
   Tipos de ejercicio:
   - jugada:    solo valen las jugadas de "acepta" (formato e2e4)
   - mate:      cualquier jugada que fuerce mate en "n"
   - gana:      cualquier jugada casi tan buena como la mejor (no perder material / ganarlo)
   - jaque:     dar jaque sin regalar material
   - secuencia: jugar la apertura; la computadora responde con las jugadas escritas
   - final:     jugar contra la computadora hasta dar mate (meta "mate") o coronar (meta "coronar") en "limite" jugadas */
(function (raiz) {
  'use strict';
  var E = [
    {
      id: 1, titulo: 'Cómo se mueve cada pieza', nivel: 1,
      leccion: [
        { t: 'El tablero tiene 64 casillas. Las columnas son letras (a a h) y las filas son números (1 a 8). Cada casilla tiene nombre: por ejemplo e4.', fen: '8/8/8/8/8/8/8/8 w - - 0 1', marcas: ['e4'] },
        { t: 'La TORRE se mueve en línea recta: hacia adelante, atrás y a los lados, todas las casillas que quiera mientras no haya nada en el camino.', fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', mover: 'd4' },
        { t: 'El ALFIL se mueve en diagonal, todas las casillas que quiera. Un alfil siempre se queda en casillas del mismo color.', fen: '8/8/8/8/3B4/8/8/8 w - - 0 1', mover: 'd4' },
        { t: 'La DAMA (reina) es la pieza más fuerte: se mueve como torre y como alfil juntos.', fen: '8/8/8/8/3Q4/8/8/8 w - - 0 1', mover: 'd4' },
        { t: 'El CABALLO salta en forma de "L": dos casillas en una dirección y una hacia el costado. Es la única pieza que puede saltar por encima de otras.', fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', mover: 'd4' },
        { t: 'El REY se mueve una sola casilla en cualquier dirección. Es la pieza más importante: si le dan jaque mate, se pierde la partida.', fen: '8/8/8/8/3K4/8/8/8 w - - 0 1', mover: 'd4' },
        { t: 'El PEÓN avanza hacia adelante una casilla (dos en su primera jugada), pero CAPTURA en diagonal. Si llega a la última fila se CORONA: se convierte en dama, torre, alfil o caballo.', fen: '8/8/8/2p1p3/3P4/8/4P3/8 w - - 0 1', marcas: ['c5', 'e5', 'e3', 'e4'] },
        { t: 'Enroque: una vez por partida, el rey se mueve dos casillas hacia una torre y la torre salta al otro lado. Sirve para proteger al rey. Solo se puede si el rey y esa torre no se han movido, no hay piezas en medio y el rey no está en jaque.', fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', marcas: ['g1', 'c1'] }
      ],
      ejercicios: [
        { tipo: 'jugada', fen: 'k7/8/8/8/3p4/8/8/3RK3 w - - 0 1', texto: 'Captura el peón con la TORRE.', acepta: ['d1d4'] },
        { tipo: 'jugada', fen: 'k7/8/8/8/6p1/8/8/3BK3 w - - 0 1', texto: 'Captura el peón con el ALFIL (en diagonal).', acepta: ['d1g4'] },
        { tipo: 'jugada', fen: 'k7/8/8/3p4/8/2N5/8/4K3 w - - 0 1', texto: 'Captura el peón con el CABALLO (salto en L).', acepta: ['c3d5'] },
        { tipo: 'jugada', fen: 'k7/8/8/7p/8/8/8/3QK3 w - - 0 1', texto: 'Captura el peón con la DAMA.', acepta: ['d1h5'] },
        { tipo: 'jugada', fen: 'k7/8/8/3np3/4P3/8/8/4K3 w - - 0 1', texto: 'El peón captura en diagonal: captura el caballo.', acepta: ['e4d5'] },
        { tipo: 'jugada', fen: 'k7/8/8/8/8/8/3p4/4K3 w - - 0 1', texto: 'Captura el peón con el REY.', acepta: ['e1d2'] },
        { tipo: 'jugada', fen: 'r3k3/pppq4/8/8/8/8/5PPP/4K2R w K - 0 1', texto: 'Haz el enroque corto (toca el rey y luego la casilla g1).', acepta: ['e1g1'] },
        { tipo: 'jugada', fen: 'k7/4P3/8/8/8/8/8/4K3 w - - 0 1', texto: 'Avanza el peón y corónalo como DAMA.', acepta: ['e7e8q'] }
      ]
    },
    {
      id: 2, titulo: 'Valor de las piezas y capturas', nivel: 1,
      leccion: [
        { t: 'Cada pieza vale puntos: Peón = 1, Caballo = 3, Alfil = 3, Torre = 5, Dama = 9. El Rey no tiene precio porque no se puede perder.' },
        { t: 'Antes de capturar pregúntate: ¿la pieza que voy a capturar está DEFENDIDA? Si está defendida, el rival recapturará. Cambiar tu dama (9) por un caballo (3) es un mal negocio.', fen: 'k7/8/4p3/3n3b/8/8/8/3QK3 w - - 0 1', marcas: ['d5', 'e6', 'h5'] },
        { t: 'Una pieza "colgada" es una pieza que nadie defiende. ¡Capturarla es ganar puntos gratis! Busca siempre la captura que más puntos te da.' }
      ],
      ejercicios: [
        { tipo: 'gana', fen: 'r3k3/8/8/8/8/8/8/R3K3 w - - 0 1', texto: 'Hay una pieza sin defensa. ¡Captúrala!' },
        { tipo: 'gana', fen: 'k7/8/8/8/2B5/8/4q3/4K3 w - - 0 1', texto: 'La dama negra quedó sin defensa. Captúrala.' },
        { tipo: 'gana', fen: 'k7/2r1p3/8/3N4/8/8/8/4K3 w - - 0 1', texto: 'El caballo puede capturar dos piezas. Elige la que vale más.' },
        { tipo: 'gana', fen: 'k7/8/4p3/3n3b/8/8/8/3QK3 w - - 0 1', texto: 'Una pieza está defendida y otra no. Captura la que es gratis.' },
        { tipo: 'gana', fen: 'k7/8/8/3q4/4P3/8/8/4K3 w - - 0 1', texto: 'Un peón puede ganar mucho. ¡Búscalo!' },
        { tipo: 'gana', fen: 'k7/8/8/8/8/2n5/8/1R2K3 w - - 0 1', texto: 'Captura la pieza que está sin defensa.' }
      ]
    },
    {
      id: 3, titulo: 'El jaque', nivel: 2,
      leccion: [
        { t: 'JAQUE es cuando una pieza ataca al rey. El que recibe jaque está OBLIGADO a salir del jaque en su siguiente jugada.', fen: '4k3/8/8/8/8/8/8/4R1K1 b - - 0 1', marcas: ['e8'] },
        { t: 'Hay 3 formas de salir del jaque: 1) MOVER el rey a una casilla segura, 2) CAPTURAR la pieza que da jaque, 3) TAPAR poniendo una pieza en medio.' },
        { t: 'Dar jaque es bueno solo si sirve para algo y si no regalas tu pieza. Un jaque sin plan no sirve.' }
      ],
      ejercicios: [
        { tipo: 'jaque', fen: 'k7/8/8/8/8/8/8/1R2K3 w - - 0 1', texto: 'Da jaque con la torre, sin regalarla.' },
        { tipo: 'jaque', fen: '4k3/8/8/8/8/8/8/4KB2 w - - 0 1', texto: 'Da jaque con el alfil.' },
        { tipo: 'gana', fen: 'k7/8/8/8/8/8/3q4/4K3 w - - 0 1', texto: 'Estás en jaque. Sal del jaque CAPTURANDO la pieza que te ataca.' },
        { tipo: 'gana', fen: 'k7/8/8/8/8/8/8/r3K3 w - - 0 1', texto: 'Estás en jaque. Mueve el rey a una casilla segura.' },
        { tipo: 'jugada', fen: 'k7/8/8/8/8/8/4B3/r3K3 w - - 0 1', texto: 'Estás en jaque. TAPA el jaque poniendo el alfil en medio (en una casilla que tu rey defienda).', acepta: ['e2d1'] },
        { tipo: 'jaque', fen: '3k4/8/8/8/3N4/8/8/4K3 w - - 0 1', texto: 'Da jaque con el caballo (piensa en la L), sin regalarlo.' }
      ]
    },
    {
      id: 4, titulo: 'Jaque mate en 1', nivel: 2,
      leccion: [
        { t: 'JAQUE MATE es un jaque del que el rey no puede salir de ninguna forma. Quien da jaque mate GANA la partida.' },
        { t: 'Mate del pasillo: el rey está encerrado por sus propios peones y una torre o dama le da jaque en la última fila.', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', marcas: ['a8', 'g8'] },
        { t: 'Para encontrar un mate, mira todas las casillas a donde puede escapar el rey y asegúrate de que todas estén atacadas o tapadas.' }
      ],
      ejercicios: [
        { tipo: 'mate', n: 1, fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', texto: 'Blancas juegan y dan mate en 1.' },
        { tipo: 'mate', n: 1, fen: '7k/8/6K1/8/8/8/Q7/8 w - - 0 1', texto: 'Blancas juegan y dan mate en 1.' },
        { tipo: 'mate', n: 1, fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', texto: 'Blancas juegan y dan mate en 1 (el famoso mate del pastor).' },
        { tipo: 'mate', n: 1, fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', texto: 'Ahora juegas con NEGRAS: da mate en 1.' },
        { tipo: 'mate', n: 1, fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', texto: 'Mate en 1 con el caballo (mate ahogado).' },
        { tipo: 'mate', n: 1, fen: 'k7/7R/8/8/8/8/8/K5R1 w - - 0 1', texto: 'Mate en 1 con las dos torres.' },
        { tipo: 'mate', n: 1, fen: '3k4/8/3K4/8/8/8/8/7Q w - - 0 1', texto: 'Mate en 1 con la dama y el rey.' }
      ]
    },
    {
      id: 5, titulo: 'No dejes piezas colgadas', nivel: 3,
      leccion: [
        { t: 'Antes de cada jugada hazte 2 preguntas: 1) ¿Qué quiere hacer el rival con su última jugada? 2) ¿Alguna de mis piezas está atacada y sin defensa?' },
        { t: 'Si una pieza tuya está atacada puedes: moverla a una casilla segura, defenderla con otra pieza, o capturar a la pieza que la ataca.' },
        { t: 'Cuidado: una pieza atacada por un PEÓN casi siempre debe moverse, aunque esté defendida, porque el peón vale menos.' }
      ],
      ejercicios: [
        { tipo: 'gana', fen: 'k7/8/2p5/3p4/4N3/8/8/4K3 w - - 0 1', texto: 'Tu caballo está atacado por un peón. Ponlo a salvo.' },
        { tipo: 'gana', fen: 'k7/8/8/8/8/2b5/3Q4/4K3 w - - 0 1', texto: 'Tu dama está atacada. ¿Cuál es la mejor solución?' },
        { tipo: 'gana', fen: '7k/8/8/8/8/2n5/R7/4K3 w - - 0 1', texto: 'El caballo ataca tu torre. Sálvala.' },
        { tipo: 'gana', fen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3', texto: 'El caballo negro ataca tu peón de e4. Haz una buena jugada sin perder material.' }
      ]
    },
    {
      id: 6, titulo: 'Doble ataque (horquilla)', nivel: 3,
      leccion: [
        { t: 'Un DOBLE ATAQUE es atacar dos piezas a la vez. El rival solo puede salvar una, y tú capturas la otra.' },
        { t: 'El caballo es el rey de las horquillas, porque sus saltos son difíciles de ver. Aquí el caballo en c7 ataca al rey y a la torre.', fen: 'r3k3/2N5/8/8/8/8/8/4K3 b - - 0 1', marcas: ['c7', 'e8', 'a8'] },
        { t: 'Los peones y la dama también hacen horquillas. Si el doble ataque es con jaque, ¡mucho mejor!' }
      ],
      ejercicios: [
        { tipo: 'gana', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', texto: 'Haz una horquilla con el caballo y gana la torre.' },
        { tipo: 'gana', fen: '3q3k/8/8/6N1/8/8/8/4K3 w - - 0 1', texto: 'Horquilla de caballo: ataca al rey y a la dama.' },
        { tipo: 'gana', fen: 'k7/8/8/2n1n3/8/3P4/2P5/7K w - - 0 1', texto: 'Horquilla de peón: ataca los dos caballos a la vez.' },
        { tipo: 'gana', fen: '1k6/8/8/8/7r/8/8/3QK3 w - - 0 1', texto: 'Con la dama, ataca al rey y a la torre al mismo tiempo.' },
        { tipo: 'gana', fen: '3k4/8/8/q3N3/8/8/8/6K1 w - - 0 1', texto: 'Doble ataque con jaque: busca el salto del caballo.' }
      ]
    },
    {
      id: 7, titulo: 'Clavada, rayos X y descubierta', nivel: 4,
      leccion: [
        { t: 'CLAVADA: una pieza no puede moverse porque detrás está su rey (o una pieza más valiosa). La dama negra está clavada al rey por el alfil.', fen: 'k7/1q6/8/8/8/5B2/4K3/8 b - - 0 1', marcas: ['f3', 'b7', 'a8'] },
        { t: 'RAYOS X (pincho): das jaque al rey, el rey se mueve, y capturas la pieza que estaba detrás.' },
        { t: 'ATAQUE DESCUBIERTO: mueves una pieza y "descubres" el ataque de otra que estaba detrás. ¡Dos ataques en una jugada!' }
      ],
      ejercicios: [
        { tipo: 'gana', fen: 'k7/1q6/8/8/6B1/8/4K3/8 w - - 0 1', texto: 'Clava la dama negra contra su rey.' },
        { tipo: 'gana', fen: 'r3k3/8/8/8/8/8/8/4K2R w - - 0 1', texto: 'Rayos X: da jaque y después captura la torre.' },
        { tipo: 'gana', fen: '4k3/1q6/8/8/4B3/8/8/4RK2 w - - 0 1', texto: 'Ataque descubierto: mueve el alfil y gana algo grande.' },
        { tipo: 'gana', fen: '3qk3/8/8/8/8/8/8/3QK2R w - - 0 1', texto: 'Rayos X otra vez: busca la jugada que gana la dama.' }
      ]
    },
    {
      id: 8, titulo: 'Jaque mate en 2', nivel: 4,
      leccion: [
        { t: 'Un mate en 2 son dos jugadas tuyas. La primera prepara: a veces es un jaque y a veces es una jugada tranquila que encierra al rey.' },
        { t: 'Truco: busca primero cómo quedaría el mate final, y luego qué jugada lo hace imposible de evitar.' },
        { t: 'Mate de la escalera: una torre corta una fila y la otra da jaque en la siguiente.', fen: '4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1', marcas: ['a7', 'b1'] }
      ],
      ejercicios: [
        { tipo: 'mate', n: 2, fen: '4k3/8/8/8/8/8/R7/1R4K1 w - - 0 1', texto: 'Mate en 2 con las dos torres (escalera).' },
        { tipo: 'mate', n: 2, fen: '2k5/3p4/3R4/8/Q6K/8/8/8 w - - 0 1', texto: 'Mate en 2. Pista: una jugada tranquila de la dama.' },
        { tipo: 'mate', n: 2, fen: '1k6/p1p5/6QK/8/8/6R1/8/8 w - - 0 1', texto: 'Mate en 2 con dama y torre.' },
        { tipo: 'mate', n: 2, fen: '4rk2/5pp1/3K4/4R3/8/8/R7/8 w - - 0 1', texto: 'Mate en 2 con las dos torres.' },
        { tipo: 'mate', n: 2, fen: '5k2/4pp2/7R/8/8/3Q4/1K6/8 w - - 0 1', texto: 'Mate en 2: empieza con un jaque.' },
        { tipo: 'mate', n: 2, fen: '6k1/5p1p/R7/5K2/8/8/8/1Q6 w - - 0 1', texto: 'Mate en 2. Pista: ¡el rey también ayuda a dar mate!' }
      ]
    },
    {
      id: 9, titulo: 'Aperturas: cómo empezar bien', nivel: 5,
      leccion: [
        { t: 'Los 3 principios de la apertura: 1) Controla el CENTRO (casillas e4, d4, e5, d5) con peones. 2) DESARROLLA: saca caballos y alfiles. 3) ENROCA pronto para proteger al rey.', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', marcas: ['d4', 'e4', 'd5', 'e5'] },
        { t: 'Errores típicos: sacar la dama muy temprano (te la persiguen), mover la misma pieza muchas veces, y mover peones delante de tu rey.' },
        { t: 'Ahora practica aperturas famosas. Tú haces tus jugadas y la computadora responde.' }
      ],
      ejercicios: [
        { tipo: 'secuencia', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Apertura Italiana (blancas): e4, Cf3, Ac4 y enroque.',
          jugadas: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1'],
          guia: ['Avanza el peón del rey dos casillas (e4).', '', 'Saca el caballo del rey a f3: ataca al peón de e5.', '', 'Saca el alfil a c4: apunta a f7, el punto débil.', '', '¡Enroca corto!'] },
        { tipo: 'secuencia', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Defensa Siciliana (juegas con NEGRAS).', color: 'b',
          jugadas: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6'],
          guia: ['', 'Responde con el peón c dos casillas (c5).', '', 'Avanza el peón d una casilla (d6).', '', 'Captura el peón de d4 con tu peón de c5.', '', 'Saca el caballo a f6: ataca al peón de e4.'] },
        { tipo: 'secuencia', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Gambito de Dama (blancas).',
          jugadas: ['d2d4', 'd7d5', 'c2c4', 'e7e6', 'b1c3', 'g8f6', 'c1g5'],
          guia: ['Avanza el peón de la dama dos casillas (d4).', '', 'Ofrece el peón de c: c4.', '', 'Saca el caballo de la dama a c3.', '', 'Saca el alfil a g5: clava al caballo de f6.'] },
        { tipo: 'secuencia', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', texto: 'Sistema Londres (blancas): fácil de recordar.',
          jugadas: ['d2d4', 'd7d5', 'c1f4', 'g8f6', 'e2e3', 'e7e6', 'g1f3', 'c7c5', 'c2c3'],
          guia: ['Peón d dos casillas (d4).', '', 'Saca el alfil a f4 antes de mover el peón e.', '', 'Peón e una casilla (e3).', '', 'Caballo a f3.', '', 'Peón c una casilla (c3): tu centro queda firme.'] },
        { tipo: 'gana', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', texto: 'Juegas con NEGRAS. Las blancas amenazan el mate del pastor (Dxf7). ¡Defiéndete!' }
      ]
    },
    {
      id: 10, titulo: 'Finales básicos', nivel: 5,
      leccion: [
        { t: 'Con Rey y Dama contra Rey se gana siempre. El plan: con la dama encierra al rey rival en una "caja" cada vez más pequeña, acerca tu rey y da mate en la orilla.', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1' },
        { t: '¡CUIDADO con el AHOGADO! Si el rey rival no está en jaque y no tiene ninguna jugada legal, la partida es TABLAS. Deja siempre una casilla libre al rey hasta el mate.', fen: '7k/8/6Q1/8/8/8/8/6K1 b - - 0 1', marcas: ['h8'] },
        { t: 'Rey y Torre contra Rey: igual, pero la torre necesita ayuda del rey. Pon los reyes frente a frente y da jaque con la torre.' },
        { t: 'Para coronar un peón, el rey debe ir DELANTE del peón, abriéndole el camino.' }
      ],
      ejercicios: [
        { tipo: 'final', meta: 'mate', limite: 25, fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', texto: 'Da mate con Rey y Dama en menos de 25 jugadas. ¡Sin ahogar!' },
        { tipo: 'final', meta: 'mate', limite: 35, fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', texto: 'Da mate con Rey y Torre en menos de 35 jugadas.' },
        { tipo: 'final', meta: 'coronar', limite: 15, fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', texto: 'Corona el peón (llévalo a la fila 8) sin que lo capturen.' },
        { tipo: 'final', meta: 'mate', limite: 20, fen: '8/8/8/8/4k3/8/8/R3K2R w - - 0 1', texto: 'Mate con dos torres (escalera) en menos de 20 jugadas.' }
      ]
    },
    { id: 11, titulo: 'Reto: gana al nivel Aficionado', reto: 4, leccion: [{ t: 'Ya conoces lo básico. Ahora a jugar: gánale una partida a la computadora en nivel 4 (Aficionado). Usa todo lo aprendido: centro, desarrollo, enroque, y revisa siempre tus piezas colgadas.' }] },
    { id: 12, titulo: 'Reto: gana al nivel Intermedio', reto: 5, leccion: [{ t: 'Gánale una partida a la computadora en nivel 5 (Intermedio). Consejo: antes de mover, busca jaques, capturas y amenazas, tuyas y del rival.' }] },
    { id: 13, titulo: 'Reto: gana al nivel Bueno', reto: 6, leccion: [{ t: 'Gánale una partida al nivel 6 (Bueno). Aquí la computadora ya no regala piezas: tendrás que ganar con tácticas y buenos finales.' }] },
    { id: 14, titulo: 'Reto: gana al nivel Fuerte', reto: 7, leccion: [{ t: 'Gánale al nivel 7 (Fuerte). ¡Si lo logras, ya juegas muy bien!' }] },
    { id: 15, titulo: 'Reto final: gana al nivel Muy fuerte', reto: 8, leccion: [{ t: 'El último peldaño: gánale al nivel 8. ¡Campeón de la escalera!' }] }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
  else raiz.ESCALERA = E;
})(this);

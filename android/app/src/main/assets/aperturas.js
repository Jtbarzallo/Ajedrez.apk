/* Ajedrez JAT — Repertorio de aperturas según lo que juegue el rival.
   Cada línea: jugadas en orden desde el inicio, [jugada, explicación].
   Las jugadas del color del alumno son las que debe aprender; las del rival explican qué hizo el rival. */
(function (raiz) {
  'use strict';
  var A = [
    // ================= BLANCAS: Sistema Londres =================
    { id: 'w1', color: 'w', grupo: 'Con BLANCAS (Sistema Londres)', nombre: 'Si el rival juega 1...d5', jugadas: [
      ['d2d4', 'Abre con el peón de dama: controla el centro y libera a tu alfil.'],
      ['d7d5', 'El rival responde igual: peón al centro.'],
      ['c1f4', 'Sistema Londres: saca el alfil a f4 ANTES de mover el peón e; si no, quedaría encerrado.'],
      ['g8f6', 'El rival desarrolla su caballo.'],
      ['e2e3', 'Peón a e3: sostiene a d4 y abre camino a tu otro alfil.'],
      ['e7e6', 'El rival abre su alfil.'],
      ['g1f3', 'Caballo a f3: desarrolla y vigila la casilla e5.'],
      ['c7c5', 'El rival ataca tu centro con c5.'],
      ['c2c3', 'Peón a c3: tu centro queda firme como una pirámide (c3-d4-e3).'],
      ['b8c6', 'Otro caballo rival sale.'],
      ['b1d2', 'Caballo a d2 (no a c3: ahí taparías tu peón de c3).'],
      ['f8d6', 'El alfil negro quiere cambiarse por tu alfil de f4.'],
      ['f4g3', 'Retira el alfil a g3: si lo cambian, tu peón h recaptura y se abre la columna h para tu torre.'],
      ['e8g8', 'El rival enroca.'],
      ['f1d3', 'Alfil a d3 apuntando al enroque rival. Después enrocas corto.']
    ] },
    { id: 'w2', color: 'w', grupo: 'Con BLANCAS (Sistema Londres)', nombre: 'Si el rival juega 1...d5 y 2...Af5', jugadas: [
      ['d2d4', 'Peón de dama al centro.'],
      ['d7d5', 'El rival responde igual.'],
      ['c1f4', 'Alfil a f4, como siempre en el Londres.'],
      ['c8f5', 'El rival copia tu idea: también saca su alfil.'],
      ['e2e3', 'Peón e3: sostiene d4.'],
      ['e7e6', 'El rival abre su otro alfil.'],
      ['g1f3', 'Caballo a f3.'],
      ['g8f6', 'El rival saca su caballo.'],
      ['f1d3', 'Alfil a d3: ofreces cambiar alfiles. Si cambian, tu dama recaptura y queda bien colocada.'],
      ['f5d3', 'El rival cambia los alfiles.'],
      ['d1d3', 'Recaptura con la dama. Luego: Cbd2 y enroque.']
    ] },
    { id: 'w3', color: 'w', grupo: 'Con BLANCAS (Sistema Londres)', nombre: 'Si el rival juega 2...c5 y ataca b2 con la dama', jugadas: [
      ['d2d4', 'Peón de dama al centro.'],
      ['d7d5', 'El rival responde igual.'],
      ['c1f4', 'Alfil a f4.'],
      ['c7c5', 'El rival ataca tu centro enseguida.'],
      ['e2e3', 'Peón e3: sostiene d4.'],
      ['b8c6', 'El rival presiona d4 con el caballo.'],
      ['c2c3', 'Peón c3: otra defensa para d4.'],
      ['d8b6', '¡Cuidado! La dama negra ataca tu peón de b2, que no tiene defensa.'],
      ['d1b3', 'Dama a b3: defiendes b2 y ofreces cambiar damas. Sin damas tu posición es muy cómoda.']
    ] },
    { id: 'w4', color: 'w', grupo: 'Con BLANCAS (Sistema Londres)', nombre: 'Si el rival juega 1...Cf6 y g6 (India de Rey)', jugadas: [
      ['d2d4', 'Peón de dama al centro.'],
      ['g8f6', 'El rival saca primero el caballo.'],
      ['c1f4', 'Igual: alfil a f4. El Londres se arma casi igual contra todo.'],
      ['g7g6', 'El rival prepara su alfil en g7.'],
      ['e2e3', 'Peón e3.'],
      ['f8g7', 'El alfil negro apunta a tu centro desde g7.'],
      ['g1f3', 'Caballo a f3.'],
      ['e8g8', 'El rival enroca.'],
      ['f1e2', 'Alfil a e2: aquí está más seguro que en d3, porque el rival quiere avanzar e5.'],
      ['d7d6', 'El rival prepara e5.'],
      ['h2h3', 'Peón h3: una casita para tu alfil (puede ir a h2) y el rival no puede usar g4.'],
      ['b8d7', 'El rival desarrolla.'],
      ['e1g1', 'Enroca: tu rey queda seguro y la apertura está lista.']
    ] },
    { id: 'w5', color: 'w', grupo: 'Con BLANCAS (Sistema Londres)', nombre: 'Si el rival juega 1...c5', jugadas: [
      ['d2d4', 'Peón de dama al centro.'],
      ['c7c5', 'El rival ataca tu peón d4 de inmediato.'],
      ['d4d5', 'Avanza a d5: ganas espacio y el peón c5 ya no ataca nada.'],
      ['e7e5', 'El rival cierra el centro.'],
      ['e2e4', 'Peón e4: sostiene a d5. Tienes más espacio.'],
      ['d7d6', 'El rival defiende e5.'],
      ['b1c3', 'Caballo a c3: también defiende e4.'],
      ['g8f6', 'El rival ataca tu peón de e4.'],
      ['g1f3', 'Caballo a f3. Luego alfil a e2 y enroque.']
    ] },
    { id: 'w6', color: 'w', grupo: 'Con BLANCAS (Sistema Londres)', nombre: 'Si el rival juega 1...e6', jugadas: [
      ['d2d4', 'Peón de dama al centro.'],
      ['e7e6', 'El rival juega tranquilo con e6.'],
      ['c1f4', 'Alfil a f4 (antes de que el peón e lo encierre).'],
      ['d7d5', 'El rival pone su peón en el centro.'],
      ['e2e3', 'Peón e3.'],
      ['g8f6', 'Caballo rival.'],
      ['g1f3', 'Caballo a f3.'],
      ['f8d6', 'El alfil negro quiere cambiar tu alfil.'],
      ['f4g3', 'Alfil a g3: si cambian, recapturas con el peón h.'],
      ['e8g8', 'El rival enroca.'],
      ['f1d3', 'Alfil a d3 y después enroque.']
    ] },
    { id: 'w7', color: 'w', grupo: 'Con BLANCAS (Sistema Londres)', nombre: 'Si el rival juega 1...f5 (Holandesa)', jugadas: [
      ['d2d4', 'Peón de dama al centro.'],
      ['f7f5', 'El rival avanza el peón f: quiere controlar e4.'],
      ['c1f4', 'Alfil a f4.'],
      ['g8f6', 'Caballo rival.'],
      ['e2e3', 'Peón e3.'],
      ['e7e6', 'El rival abre su alfil.'],
      ['g1f3', 'Caballo a f3.'],
      ['f8e7', 'Alfil rival a e7.'],
      ['f1d3', 'Alfil a d3: presiona al peón de f5.'],
      ['e8g8', 'El rival enroca.'],
      ['e1g1', 'Enroca tú también.']
    ] },

    // ================= NEGRAS contra 1.e4 =================
    { id: 'b1', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si el rival juega la Italiana (Ac4)', jugadas: [
      ['e2e4', 'El rival abre con el peón de rey.'],
      ['e7e5', 'Responde igual: peón a e5, tu parte del centro.'],
      ['g1f3', 'El caballo blanco ataca tu peón de e5.'],
      ['b8c6', 'Defiende e5 con el caballo (y de paso lo desarrollas).'],
      ['f1c4', 'Apertura Italiana: el alfil blanco apunta a tu punto débil f7.'],
      ['f8c5', 'Saca tu alfil a c5: apunta a f2, igual que él.'],
      ['c2c3', 'El rival prepara avanzar d4.'],
      ['g8f6', 'Caballo a f6: ataca el peón de e4 y prepara tu enroque.'],
      ['d2d3', 'El rival defiende e4.'],
      ['d7d6', 'Peón d6: sostiene e5 y abre a tu alfil de c8.'],
      ['e1g1', 'El rival enroca.'],
      ['e8g8', '¡Enroca tú también! Tu rey queda seguro.']
    ] },
    { id: 'b2', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si el rival juega la Española (Ab5)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['g1f3', 'Ataca e5.'],
      ['b8c6', 'Defiende con el caballo.'],
      ['f1b5', 'Apertura Española: el alfil ataca al caballo que defiende e5.'],
      ['a7a6', 'Pregúntale al alfil con a6: ¿te vas o cambias?'],
      ['b5a4', 'El alfil se retira.'],
      ['g8f6', 'Caballo a f6: ataca el peón de e4.'],
      ['e1g1', 'El rival enroca.'],
      ['f8e7', 'Alfil a e7: sólido, y preparas el enroque.']
    ] },
    { id: 'b3', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si en la Española cambia el alfil (Axc6)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['g1f3', 'Ataca e5.'],
      ['b8c6', 'Defiende con el caballo.'],
      ['f1b5', 'Española.'],
      ['a7a6', 'Pregúntale al alfil con a6.'],
      ['b5c6', 'El rival cambia el alfil por tu caballo.'],
      ['d7c6', 'Recaptura con el peón d (hacia el centro): se abre la diagonal de tu alfil y la dama.'],
      ['e1g1', 'El rival enroca.'],
      ['f7f6', 'Peón f6: defiende e5 de forma firme. Tienes la pareja de alfiles.']
    ] },
    { id: 'b4', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si el rival juega la Escocesa (d4)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['g1f3', 'Ataca e5.'],
      ['b8c6', 'Defiende con el caballo.'],
      ['d2d4', 'Escocesa: el rival abre el centro.'],
      ['e5d4', 'Captura el peón.'],
      ['f3d4', 'El caballo recupera el peón.'],
      ['g8f6', 'Caballo a f6: ataca el peón de e4.'],
      ['b1c3', 'El rival defiende e4.'],
      ['f8b4', 'Alfil a b4: clava al caballo que defiende e4. Luego enroque.']
    ] },
    { id: 'b5', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si intenta el mate del pastor (Ac4 y Dh5)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['f1c4', 'El alfil apunta a f7. ¡Atento!'],
      ['b8c6', 'Caballo a c6: desarrollo normal.'],
      ['d1h5', '¡Amenaza el mate del pastor: Dxf7#!'],
      ['g7g6', 'Peón g6: echa a la dama. ¡NUNCA Cf6 aquí, perderías por mate!'],
      ['h5f3', 'La dama vuelve a amenazar f7.'],
      ['g8f6', 'Ahora sí, caballo a f6: tapa el ataque a f7. La dama blanca salió muy temprano y la vas a perseguir.']
    ] },
    { id: 'b6', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si saca la dama de inmediato (2.Dh5)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['d1h5', 'La dama sale muy temprano: ataca e5 y f7.'],
      ['b8c6', 'Caballo a c6: defiende e5.'],
      ['f1c4', 'Ahora amenaza Dxf7#.'],
      ['g7g6', 'Peón g6: echa a la dama y cierra el camino.'],
      ['h5f3', 'La dama vuelve a amenazar f7.'],
      ['g8f6', 'Caballo a f6: tapa f7. Luego Cd4 ataca a la dama.']
    ] },
    { id: 'b7', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si el rival juega 2.Cc3 (Vienesa)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['b1c3', 'El rival saca el caballo de dama.'],
      ['g8f6', 'Caballo a f6: desarrolla y ataca e4.'],
      ['g1f3', 'El rival saca el otro caballo.'],
      ['b8c6', 'Caballo a c6: defiende e5. Luego Ab4 o Ac5 y enroque.']
    ] },
    { id: 'b8', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si el rival juega 2.f4 (Gambito de Rey)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['f2f4', 'Gambito de Rey: te ofrece un peón para abrir el juego.'],
      ['d7d5', 'Contraataca en el centro con d5: la respuesta más simple.'],
      ['e4d5', 'El rival captura en d5.'],
      ['e5f4', 'Ahora sí captura el peón de f4.'],
      ['g1f3', 'El rival desarrolla.'],
      ['g8f6', 'Caballo a f6: desarrolla y vigila d5.']
    ] },
    { id: 'b9', color: 'b', grupo: 'Con NEGRAS contra 1.e4', nombre: 'Si el rival juega 2.d4 (Apertura del Centro)', jugadas: [
      ['e2e4', 'Peón de rey.'],
      ['e7e5', 'Peón a e5.'],
      ['d2d4', 'El rival abre el centro de inmediato.'],
      ['e5d4', 'Captura el peón.'],
      ['d1d4', 'La dama blanca recaptura y sale al centro.'],
      ['b8c6', '¡Caballo a c6 atacando a la dama! Ganas tiempo mientras desarrollas.']
    ] },

    // ================= NEGRAS contra 1.d4 y otras =================
    { id: 'b10', color: 'b', grupo: 'Con NEGRAS contra 1.d4 y otras', nombre: 'Si el rival juega el Gambito de Dama (c4)', jugadas: [
      ['d2d4', 'El rival abre con el peón de dama.'],
      ['d7d5', 'Responde igual: peón a d5.'],
      ['c2c4', 'Gambito de Dama: ofrece el peón de c4.'],
      ['e7e6', 'Peón e6: sostienes d5 sin aceptar el gambito. Es lo más sólido.'],
      ['b1c3', 'El rival presiona d5.'],
      ['g8f6', 'Caballo a f6: otra defensa para d5.'],
      ['c1g5', 'El alfil blanco clava tu caballo contra la dama.'],
      ['f8e7', 'Alfil a e7: quita la clavada y prepara el enroque.'],
      ['e2e3', 'El rival abre su alfil.'],
      ['e8g8', 'Enroca: tu rey queda seguro.']
    ] },
    { id: 'b11', color: 'b', grupo: 'Con NEGRAS contra 1.d4 y otras', nombre: 'Si el rival juega el Londres (Af4)', jugadas: [
      ['d2d4', 'Peón de dama.'],
      ['d7d5', 'Peón a d5.'],
      ['c1f4', 'El rival juega el Sistema Londres.'],
      ['g8f6', 'Caballo a f6.'],
      ['e2e3', 'El rival sostiene d4.'],
      ['c7c5', 'Peón c5: ataca su centro.'],
      ['c2c3', 'El rival defiende d4.'],
      ['b8c6', 'Caballo a c6: más presión sobre d4.'],
      ['g1f3', 'El rival desarrolla.'],
      ['d8b6', 'Dama a b6: ataca el peón de b2, que quedó sin defensa.']
    ] },
    { id: 'b12', color: 'b', grupo: 'Con NEGRAS contra 1.d4 y otras', nombre: 'Si el rival juega 2.Cf3', jugadas: [
      ['d2d4', 'Peón de dama.'],
      ['d7d5', 'Peón a d5.'],
      ['g1f3', 'El rival saca el caballo.'],
      ['g8f6', 'Caballo a f6.'],
      ['c2c4', 'Ahora ofrece el peón de c4.'],
      ['e7e6', 'Peón e6: sostienes d5.'],
      ['b1c3', 'El rival presiona d5.'],
      ['f8e7', 'Alfil a e7 y después enroque.']
    ] },
    { id: 'b13', color: 'b', grupo: 'Con NEGRAS contra 1.d4 y otras', nombre: 'Si el rival juega 1.c4 (Inglesa)', jugadas: [
      ['c2c4', 'Apertura Inglesa: peón de alfil de dama.'],
      ['e7e5', 'Peón e5: toma el centro que el rival dejó libre.'],
      ['b1c3', 'El rival saca el caballo.'],
      ['g8f6', 'Caballo a f6.'],
      ['g1f3', 'El caballo blanco ataca e5.'],
      ['b8c6', 'Caballo a c6: defiende e5.']
    ] },
    { id: 'b14', color: 'b', grupo: 'Con NEGRAS contra 1.d4 y otras', nombre: 'Si el rival juega 1.Cf3', jugadas: [
      ['g1f3', 'El rival saca primero el caballo.'],
      ['d7d5', 'Peón d5: ocupa el centro.'],
      ['g2g3', 'El rival prepara su alfil en g2.'],
      ['g8f6', 'Caballo a f6.'],
      ['f1g2', 'El alfil blanco en la diagonal larga.'],
      ['e7e6', 'Peón e6: abre tu alfil.'],
      ['e1g1', 'El rival enroca.'],
      ['f8e7', 'Alfil a e7 y después enroca.']
    ] }
  ];

  var PRINCIPIOS = [
    'Controla el CENTRO (e4, d4, e5, d5) con peones.',
    'DESARROLLA caballos y alfiles antes de mover la dama.',
    'ENROCA pronto para proteger a tu rey.',
    'No muevas la misma pieza dos veces sin motivo.',
    'Si el rival ataca algo, primero defiéndelo; después sigue con tu plan.'
  ];

  var R = { lineas: A, principios: PRINCIPIOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  else raiz.APERTURAS = R;
})(this);

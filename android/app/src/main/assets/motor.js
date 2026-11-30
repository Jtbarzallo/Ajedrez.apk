/* Ajedrez JAT — motor: reglas completas + computadora por niveles + análisis de jugadas.
   Casillas 0..63: 0 = a8, 7 = h8, 56 = a1, 63 = h1.
   Piezas: 'P','N','B','R','Q','K' blancas; minúsculas negras; '' vacía. */
(function (raiz) {
  'use strict';

  var VALOR = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  var MATE = 100000;

  // Tablas de posición (vista de blancas, índice 0 = a8)
  var TP = {
    P: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
        0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    N: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
        -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    B: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
        -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    R: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
        -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    Q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
        0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    K: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
        -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    KF: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30,
         -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]
  };

  var DN = [-17, -15, -10, -6, 6, 10, 15, 17];
  var DIR_N = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  var DIR_K = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  var DIR_B = [[-1,-1],[-1,1],[1,-1],[1,1]];
  var DIR_R = [[-1,0],[1,0],[0,-1],[0,1]];

  function fila(s) { return s >> 3; }
  function col(s) { return s & 7; }
  function esBlanca(p) { return p !== '' && p === p.toUpperCase(); }
  function colorDe(p) { return p === '' ? null : (esBlanca(p) ? 'w' : 'b'); }
  function tipo(p) { return p.toUpperCase(); }
  function nombreCasilla(s) { return 'abcdefgh'[col(s)] + (8 - fila(s)); }
  function casilla(n) { return (8 - parseInt(n[1], 10)) * 8 + 'abcdefgh'.indexOf(n[0]); }

  var INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function desdeFEN(fen) {
    var partes = fen.trim().split(/\s+/);
    var b = [];
    var filas = partes[0].split('/');
    for (var r = 0; r < 8; r++) {
      var f = filas[r] || '';
      for (var i = 0; i < f.length; i++) {
        var ch = f[i];
        if (/\d/.test(ch)) { for (var k = 0; k < parseInt(ch, 10); k++) b.push(''); }
        else b.push(ch);
      }
    }
    var c = partes[2] || '-';
    var pos = {
      b: b,
      turno: partes[1] || 'w',
      enroque: { K: c.indexOf('K') >= 0, Q: c.indexOf('Q') >= 0, k: c.indexOf('k') >= 0, q: c.indexOf('q') >= 0 },
      alPaso: (partes[3] && partes[3] !== '-') ? casilla(partes[3]) : -1,
      medio: parseInt(partes[4] || '0', 10),
      numero: parseInt(partes[5] || '1', 10),
      historia: []
    };
    pos.historia.push(clave(pos));
    return pos;
  }

  function aFEN(pos) {
    var s = '';
    for (var r = 0; r < 8; r++) {
      var vac = 0;
      for (var c = 0; c < 8; c++) {
        var p = pos.b[r * 8 + c];
        if (p === '') vac++;
        else { if (vac) { s += vac; vac = 0; } s += p; }
      }
      if (vac) s += vac;
      if (r < 7) s += '/';
    }
    var e = (pos.enroque.K ? 'K' : '') + (pos.enroque.Q ? 'Q' : '') + (pos.enroque.k ? 'k' : '') + (pos.enroque.q ? 'q' : '');
    return s + ' ' + pos.turno + ' ' + (e || '-') + ' ' + (pos.alPaso >= 0 ? nombreCasilla(pos.alPaso) : '-') + ' ' + pos.medio + ' ' + pos.numero;
  }

  function clave(pos) {
    var e = (pos.enroque.K ? 'K' : '') + (pos.enroque.Q ? 'Q' : '') + (pos.enroque.k ? 'k' : '') + (pos.enroque.q ? 'q' : '');
    return pos.b.join(',') + pos.turno + e + pos.alPaso;
  }

  function copiar(pos) {
    return { b: pos.b.slice(), turno: pos.turno, enroque: { K: pos.enroque.K, Q: pos.enroque.Q, k: pos.enroque.k, q: pos.enroque.q },
             alPaso: pos.alPaso, medio: pos.medio, numero: pos.numero, historia: pos.historia.slice() };
  }

  // ¿La casilla s está atacada por el color 'por'?
  function atacada(b, s, por) {
    var r = fila(s), c = col(s), i, rr, cc, p;
    var blanco = por === 'w';
    // peones
    var dr = blanco ? 1 : -1; // un peón blanco ataca desde la fila de abajo (r+1)
    for (i = -1; i <= 1; i += 2) {
      rr = r + dr; cc = c + i;
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { p = b[rr * 8 + cc]; if (p === (blanco ? 'P' : 'p')) return true; }
    }
    for (i = 0; i < 8; i++) {
      rr = r + DIR_N[i][0]; cc = c + DIR_N[i][1];
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { p = b[rr * 8 + cc]; if (p === (blanco ? 'N' : 'n')) return true; }
      rr = r + DIR_K[i][0]; cc = c + DIR_K[i][1];
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { p = b[rr * 8 + cc]; if (p === (blanco ? 'K' : 'k')) return true; }
    }
    var d, dirs;
    for (d = 0; d < 4; d++) {
      // diagonales: alfil o dama
      rr = r; cc = c;
      while (true) {
        rr += DIR_B[d][0]; cc += DIR_B[d][1];
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) break;
        p = b[rr * 8 + cc];
        if (p !== '') { if (p === (blanco ? 'B' : 'b') || p === (blanco ? 'Q' : 'q')) return true; break; }
      }
      rr = r; cc = c;
      while (true) {
        rr += DIR_R[d][0]; cc += DIR_R[d][1];
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) break;
        p = b[rr * 8 + cc];
        if (p !== '') { if (p === (blanco ? 'R' : 'r') || p === (blanco ? 'Q' : 'q')) return true; break; }
      }
    }
    return false;
  }

  function reyDe(b, color) {
    var k = color === 'w' ? 'K' : 'k';
    for (var i = 0; i < 64; i++) if (b[i] === k) return i;
    return -1;
  }

  function enJaque(pos, color) {
    color = color || pos.turno;
    var k = reyDe(pos.b, color);
    return k >= 0 && atacada(pos.b, k, color === 'w' ? 'b' : 'w');
  }

  // Jugadas pseudo-legales
  function pseudo(pos, soloCapturas) {
    var b = pos.b, yo = pos.turno, lista = [];
    var blanco = yo === 'w';
    function agregar(de, a, extra) {
      var m = { de: de, a: a, pieza: b[de], captura: b[a] };
      if (extra) for (var k in extra) m[k] = extra[k];
      lista.push(m);
    }
    for (var s = 0; s < 64; s++) {
      var p = b[s];
      if (p === '' || colorDe(p) !== yo) continue;
      var t = tipo(p), r = fila(s), c = col(s), rr, cc, d, q;
      if (t === 'P') {
        var dir = blanco ? -1 : 1, ini = blanco ? 6 : 1, ult = blanco ? 0 : 7;
        rr = r + dir;
        if (rr >= 0 && rr < 8) {
          if (!soloCapturas || rr === ult) {
            if (b[rr * 8 + c] === '') {
              if (rr === ult) { ['Q', 'R', 'B', 'N'].forEach(function (cp) { agregar(s, rr * 8 + c, { corona: cp }); }); }
              else {
                agregar(s, rr * 8 + c);
                if (r === ini && b[(r + 2 * dir) * 8 + c] === '') agregar(s, (r + 2 * dir) * 8 + c, { doble: true });
              }
            }
          }
          for (d = -1; d <= 1; d += 2) {
            cc = c + d;
            if (cc < 0 || cc > 7) continue;
            var dest = rr * 8 + cc;
            if (b[dest] !== '' && colorDe(b[dest]) !== yo) {
              if (rr === ult) { ['Q', 'R', 'B', 'N'].forEach(function (cp) { agregar(s, dest, { corona: cp }); }); }
              else agregar(s, dest);
            } else if (dest === pos.alPaso) {
              agregar(s, dest, { alPaso: true, captura: blanco ? 'p' : 'P' });
            }
          }
        }
      } else if (t === 'N' || t === 'K') {
        var dirs = t === 'N' ? DIR_N : DIR_K;
        for (d = 0; d < 8; d++) {
          rr = r + dirs[d][0]; cc = c + dirs[d][1];
          if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
          q = b[rr * 8 + cc];
          if (q === '' ? !soloCapturas : colorDe(q) !== yo) agregar(s, rr * 8 + cc);
        }
        if (t === 'K' && !soloCapturas) {
          var enemigo = blanco ? 'b' : 'w';
          if (blanco && s === 60) {
            if (pos.enroque.K && b[61] === '' && b[62] === '' && b[63] === 'R' && !atacada(b, 60, enemigo) && !atacada(b, 61, enemigo) && !atacada(b, 62, enemigo))
              agregar(60, 62, { enroque: 'corto' });
            if (pos.enroque.Q && b[59] === '' && b[58] === '' && b[57] === '' && b[56] === 'R' && !atacada(b, 60, enemigo) && !atacada(b, 59, enemigo) && !atacada(b, 58, enemigo))
              agregar(60, 58, { enroque: 'largo' });
          }
          if (!blanco && s === 4) {
            if (pos.enroque.k && b[5] === '' && b[6] === '' && b[7] === 'r' && !atacada(b, 4, enemigo) && !atacada(b, 5, enemigo) && !atacada(b, 6, enemigo))
              agregar(4, 6, { enroque: 'corto' });
            if (pos.enroque.q && b[3] === '' && b[2] === '' && b[1] === '' && b[0] === 'r' && !atacada(b, 4, enemigo) && !atacada(b, 3, enemigo) && !atacada(b, 2, enemigo))
              agregar(4, 2, { enroque: 'largo' });
          }
        }
      } else {
        var ds = t === 'B' ? DIR_B : (t === 'R' ? DIR_R : DIR_B.concat(DIR_R));
        for (d = 0; d < ds.length; d++) {
          rr = r; cc = c;
          while (true) {
            rr += ds[d][0]; cc += ds[d][1];
            if (rr < 0 || rr > 7 || cc < 0 || cc > 7) break;
            q = b[rr * 8 + cc];
            if (q === '') { if (!soloCapturas) agregar(s, rr * 8 + cc); }
            else { if (colorDe(q) !== yo) agregar(s, rr * 8 + cc); break; }
          }
        }
      }
    }
    return lista;
  }

  // Hace la jugada sobre pos (la modifica) y devuelve datos para deshacer
  function hacer(pos, m) {
    var b = pos.b;
    var u = { m: m, enroque: { K: pos.enroque.K, Q: pos.enroque.Q, k: pos.enroque.k, q: pos.enroque.q }, alPaso: pos.alPaso, medio: pos.medio, numero: pos.numero };
    var p = b[m.de];
    b[m.a] = m.corona ? (pos.turno === 'w' ? m.corona : m.corona.toLowerCase()) : p;
    b[m.de] = '';
    if (m.alPaso) b[pos.turno === 'w' ? m.a + 8 : m.a - 8] = '';
    if (m.enroque) {
      if (m.a === 62) { b[61] = 'R'; b[63] = ''; }
      else if (m.a === 58) { b[59] = 'R'; b[56] = ''; }
      else if (m.a === 6) { b[5] = 'r'; b[7] = ''; }
      else if (m.a === 2) { b[3] = 'r'; b[0] = ''; }
    }
    if (p === 'K') { pos.enroque.K = false; pos.enroque.Q = false; }
    if (p === 'k') { pos.enroque.k = false; pos.enroque.q = false; }
    if (m.de === 63 || m.a === 63) pos.enroque.K = false;
    if (m.de === 56 || m.a === 56) pos.enroque.Q = false;
    if (m.de === 7 || m.a === 7) pos.enroque.k = false;
    if (m.de === 0 || m.a === 0) pos.enroque.q = false;
    pos.alPaso = m.doble ? (m.de + m.a) / 2 : -1;
    pos.medio = (tipo(p) === 'P' || m.captura) ? 0 : pos.medio + 1;
    if (pos.turno === 'b') pos.numero++;
    pos.turno = pos.turno === 'w' ? 'b' : 'w';
    return u;
  }

  function deshacer(pos, u) {
    var b = pos.b, m = u.m;
    pos.turno = pos.turno === 'w' ? 'b' : 'w';
    b[m.de] = m.pieza;
    b[m.a] = m.alPaso ? '' : (m.captura || '');
    if (m.alPaso) b[pos.turno === 'w' ? m.a + 8 : m.a - 8] = m.captura;
    if (m.enroque) {
      if (m.a === 62) { b[63] = 'R'; b[61] = ''; }
      else if (m.a === 58) { b[56] = 'R'; b[59] = ''; }
      else if (m.a === 6) { b[7] = 'r'; b[5] = ''; }
      else if (m.a === 2) { b[0] = 'r'; b[3] = ''; }
    }
    pos.enroque = u.enroque; pos.alPaso = u.alPaso; pos.medio = u.medio; pos.numero = u.numero;
  }

  function legales(pos, soloCapturas) {
    var yo = pos.turno, res = [];
    var ps = pseudo(pos, soloCapturas);
    for (var i = 0; i < ps.length; i++) {
      var u = hacer(pos, ps[i]);
      if (!enJaque(pos, yo)) res.push(ps[i]);
      deshacer(pos, u);
    }
    return res;
  }

  function uci(m) { return nombreCasilla(m.de) + nombreCasilla(m.a) + (m.corona ? m.corona.toLowerCase() : ''); }

  function buscarJugada(pos, texto) {
    var l = legales(pos);
    for (var i = 0; i < l.length; i++) if (uci(l[i]) === texto) return l[i];
    // coronación sin letra => dama
    for (i = 0; i < l.length; i++) if (uci(l[i]) === texto + 'q') return l[i];
    return null;
  }

  // Juega de verdad (guarda historia para repeticiones)
  function jugar(pos, m) {
    hacer(pos, m);
    pos.historia.push(clave(pos));
  }

  function materialInsuficiente(b) {
    var piezas = [];
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (p === '' || tipo(p) === 'K') continue;
      var t = tipo(p);
      if (t === 'P' || t === 'R' || t === 'Q') return false;
      piezas.push({ t: t, c: (fila(i) + col(i)) % 2 });
    }
    if (piezas.length === 0) return true;
    if (piezas.length === 1) return true; // rey y alfil o rey y caballo
    var todosAlfilesMismoColor = piezas.every(function (x) { return x.t === 'B' && x.c === piezas[0].c; });
    return todosAlfilesMismoColor;
  }

  function repeticiones(pos) {
    var k = pos.historia[pos.historia.length - 1], n = 0;
    for (var i = 0; i < pos.historia.length; i++) if (pos.historia[i] === k) n++;
    return n;
  }

  // Estado de la partida
  function estado(pos) {
    var l = legales(pos);
    if (l.length === 0) {
      if (enJaque(pos)) return { fin: true, tipo: 'mate', ganador: pos.turno === 'w' ? 'b' : 'w', texto: 'Jaque mate' };
      return { fin: true, tipo: 'ahogado', ganador: null, texto: 'Tablas por rey ahogado' };
    }
    if (pos.medio >= 100) return { fin: true, tipo: 'cincuenta', ganador: null, texto: 'Tablas por la regla de 50 jugadas' };
    if (materialInsuficiente(pos.b)) return { fin: true, tipo: 'material', ganador: null, texto: 'Tablas: no queda material para dar mate' };
    if (repeticiones(pos) >= 3) return { fin: true, tipo: 'repeticion', ganador: null, texto: 'Tablas por repetir 3 veces la posición' };
    return { fin: false, jaque: enJaque(pos) };
  }

  // ===================== Nombres en español =====================
  var LETRA = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C', P: '' };
  var NOMBRE = { K: 'Rey', Q: 'Dama', R: 'Torre', B: 'Alfil', N: 'Caballo', P: 'Peón' };

  // Notación corta en español (ej. Cf3, Axe5, O-O, e8=D+)
  function san(pos, m, todas) {
    var s;
    if (m.enroque) s = m.enroque === 'corto' ? 'O-O' : 'O-O-O';
    else {
      var t = tipo(m.pieza);
      s = LETRA[t];
      if (t !== 'P') {
        todas = todas || legales(pos);
        var mismaFila = false, mismaCol = false, ambiguo = false;
        todas.forEach(function (o) {
          if (o.a === m.a && o.de !== m.de && o.pieza === m.pieza) {
            ambiguo = true;
            if (fila(o.de) === fila(m.de)) mismaFila = true;
            if (col(o.de) === col(m.de)) mismaCol = true;
          }
        });
        if (ambiguo) {
          if (!mismaCol) s += 'abcdefgh'[col(m.de)];
          else if (!mismaFila) s += (8 - fila(m.de));
          else s += nombreCasilla(m.de);
        }
      } else if (m.captura) s += 'abcdefgh'[col(m.de)];
      if (m.captura) s += 'x';
      s += nombreCasilla(m.a);
      if (m.corona) s += '=' + LETRA[m.corona];
    }
    var u = hacer(pos, m);
    var e = legales(pos).length;
    var j = enJaque(pos);
    deshacer(pos, u);
    if (j) s += e === 0 ? '#' : '+';
    return s;
  }

  // Frase completa para mostrar en grande y decir en voz alta
  function frase(pos, m) {
    var s;
    var t = tipo(m.pieza);
    if (m.enroque) s = m.enroque === 'corto' ? 'Enroque corto' : 'Enroque largo';
    else {
      s = NOMBRE[t];
      if (m.captura) s += ' captura ' + NOMBRE[tipo(m.captura)] + ' en ' + nombreCasilla(m.a);
      else s += ' a ' + nombreCasilla(m.a);
      if (m.alPaso) s += ' (al paso)';
      if (m.corona) s += ' y corona ' + NOMBRE[m.corona];
    }
    var u = hacer(pos, m);
    var e = legales(pos).length;
    var j = enJaque(pos);
    deshacer(pos, u);
    if (j) s += e === 0 ? '. ¡Jaque mate!' : '. Jaque';
    return s;
  }

  // ===================== Evaluación y búsqueda =====================
  function fase(b) {
    var m = 0;
    for (var i = 0; i < 64; i++) { var p = b[i]; if (p !== '' && tipo(p) !== 'P' && tipo(p) !== 'K') m += VALOR[tipo(p)]; }
    return m; // material sin peones ni reyes
  }

  // Puntaje desde el punto de vista del que mueve
  function evaluar(pos) {
    var b = pos.b, s = 0, final = fase(b) <= 1300;
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (p === '') continue;
      var t = tipo(p);
      var blanca = esBlanca(p);
      var idx = blanca ? i : (7 - fila(i)) * 8 + col(i);
      var v = VALOR[t] + (t === 'K' ? (final ? TP.KF[idx] : TP.K[idx]) : TP[t][idx]);
      s += blanca ? v : -v;
    }
    // En finales ganados, empujar al rey rival a la orilla y acercar el propio (ayuda a dar mate)
    if (final) {
      var wk = reyDe(b, 'w'), bk = reyDe(b, 'b');
      if (wk >= 0 && bk >= 0) {
        var dist = Math.abs(fila(wk) - fila(bk)) + Math.abs(col(wk) - col(bk));
        var orilla = function (k) { var r = fila(k), c = col(k); return Math.max(3 - r, r - 4) + Math.max(3 - c, c - 4); };
        if (s > 200) s += 10 * orilla(bk) + 4 * (14 - dist);
        else if (s < -200) s -= 10 * orilla(wk) + 4 * (14 - dist);
      }
    }
    return pos.turno === 'w' ? s : -s;
  }

  function ordenar(lista) {
    for (var i = 0; i < lista.length; i++) {
      var m = lista[i];
      var o = 0;
      if (m.captura) o += 10 * VALOR[tipo(m.captura)] - VALOR[tipo(m.pieza)] / 10 + 1000;
      if (m.corona) o += VALOR[m.corona] + 900;
      m._o = o;
    }
    lista.sort(function (a, b) { return b._o - a._o; });
    return lista;
  }

  var ctx = null; // { nodos, limite, inicio, cortado }

  function quiescencia(pos, alfa, beta, prof) {
    ctx.nodos++;
    var est = evaluar(pos);
    if (est >= beta) return beta;
    if (est > alfa) alfa = est;
    if (prof > 6) return alfa;
    var ms = ordenar(pseudo(pos, true));
    var yo = pos.turno;
    for (var i = 0; i < ms.length; i++) {
      var u = hacer(pos, ms[i]);
      if (enJaque(pos, yo)) { deshacer(pos, u); continue; }
      var v = -quiescencia(pos, -beta, -alfa, prof + 1);
      deshacer(pos, u);
      if (v >= beta) return beta;
      if (v > alfa) alfa = v;
    }
    return alfa;
  }

  function negamax(pos, prof, alfa, beta, ply) {
    ctx.nodos++;
    if ((ctx.nodos & 1023) === 0 && Date.now() - ctx.inicio > ctx.limite) ctx.cortado = true;
    if (ctx.cortado) return 0;
    if (ply > 0 && (pos.medio >= 100)) return 0;
    var jaque = enJaque(pos);
    if (jaque) prof++; // extender jaques
    if (prof <= 0) return quiescencia(pos, alfa, beta, 0);
    var ms = ordenar(pseudo(pos, false));
    var yo = pos.turno, hubo = false;
    for (var i = 0; i < ms.length; i++) {
      var u = hacer(pos, ms[i]);
      if (enJaque(pos, yo)) { deshacer(pos, u); continue; }
      hubo = true;
      var v = -negamax(pos, prof - 1, -beta, -alfa, ply + 1);
      deshacer(pos, u);
      if (ctx.cortado) return 0;
      if (v >= beta) return beta;
      if (v > alfa) alfa = v;
    }
    if (!hubo) return jaque ? -MATE + ply : 0;
    return alfa;
  }

  // Puntúa todas las jugadas de la raíz (desde el punto de vista del que mueve)
  function puntuarTodas(pos, prof, limiteMs) {
    var p = copiar(pos);
    ctx = { nodos: 0, limite: limiteMs || 4000, inicio: Date.now(), cortado: false };
    var ms = ordenar(legales(p));
    var res = [];
    for (var i = 0; i < ms.length; i++) {
      var u = hacer(p, ms[i]);
      var v;
      // repetición inmediata = tablas
      p.historia.push(clave(p));
      if (repeticiones(p) >= 3) v = 0;
      else v = -negamax(p, prof - 1, -MATE - 1, MATE + 1, 1);
      p.historia.pop();
      deshacer(p, u);
      if (ctx.cortado) { v = res.length ? res[res.length - 1].v - 1 : 0; }
      res.push({ m: ms[i], v: v });
    }
    res.sort(function (a, b) { return b.v - a.v; });
    return res;
  }

  // Mejor jugada con profundización iterativa (para niveles altos)
  function mejor(pos, profMax, limiteMs) {
    var p = copiar(pos);
    var ms = ordenar(legales(p));
    if (ms.length === 0) return null;
    var mejorM = ms[0], mejorV = -MATE - 1;
    ctx = { nodos: 0, limite: limiteMs || 2000, inicio: Date.now(), cortado: false };
    for (var prof = 1; prof <= profMax; prof++) {
      var alfa = -MATE - 1, bm = null, bv = -MATE - 1;
      for (var i = 0; i < ms.length; i++) {
        var u = hacer(p, ms[i]);
        p.historia.push(clave(p));
        var v = repeticiones(p) >= 3 ? 0 : -negamax(p, prof - 1, -MATE - 1, -alfa, 1);
        p.historia.pop();
        deshacer(p, u);
        if (ctx.cortado) break;
        if (v > bv) { bv = v; bm = ms[i]; }
        if (v > alfa) alfa = v;
      }
      if (ctx.cortado && !bm) break;
      if (bm) {
        mejorM = bm; mejorV = bv;
        // poner la mejor primero para la siguiente vuelta
        ms.splice(ms.indexOf(bm), 1); ms.unshift(bm);
      }
      if (ctx.cortado) break;
      if (Math.abs(mejorV) > MATE - 100) break; // ya encontró mate
    }
    return { m: mejorM, v: mejorV };
  }

  // Niveles de la computadora (1 = muy fácil, 8 = muy fuerte)
  var NIVELES = [
    null,
    { nombre: 'Principiante', prof: 1, ruido: 250, azar: 0.35 },
    { nombre: 'Muy fácil', prof: 1, ruido: 140, azar: 0.15 },
    { nombre: 'Fácil', prof: 2, ruido: 90, azar: 0.05 },
    { nombre: 'Aficionado', prof: 2, ruido: 40, azar: 0 },
    { nombre: 'Intermedio', prof: 3, ruido: 20, azar: 0 },
    { nombre: 'Bueno', prof: 4, ruido: 0, azar: 0, tiempo: 1500 },
    { nombre: 'Fuerte', prof: 5, ruido: 0, azar: 0, tiempo: 2500 },
    { nombre: 'Muy fuerte', prof: 7, ruido: 0, azar: 0, tiempo: 4000 }
  ];

  function jugadaComputadora(pos, nivel) {
    var n = NIVELES[nivel] || NIVELES[4];
    var ls = legales(pos);
    if (ls.length === 0) return null;
    if (ls.length === 1) return ls[0];
    if (n.azar && Math.random() < n.azar) {
      // jugada al azar, pero si puede dar mate o capturar dama gratis lo hace igual a veces
      return ls[Math.floor(Math.random() * ls.length)];
    }
    if (n.ruido > 0) {
      var todas = puntuarTodas(pos, n.prof, 3000);
      var mejorR = null, mejorV = -Infinity;
      todas.forEach(function (x) {
        var esMate = x.v > MATE - 100;
        var v = x.v + (esMate ? 0 : (Math.random() * 2 - 1) * n.ruido);
        if (v > mejorV) { mejorV = v; mejorR = x.m; }
      });
      return mejorR;
    }
    var r = mejor(pos, n.prof, n.tiempo || 2000);
    return r ? r.m : ls[0];
  }

  // ===================== Análisis de la jugada del jugador =====================
  function textoPuntaje(v) {
    if (v > MATE - 100) return 'mate en ' + Math.ceil((MATE - v) / 2);
    if (v < -MATE + 100) return 'te dan mate en ' + Math.ceil((MATE + v) / 2);
    return (v / 100).toFixed(1);
  }

  function esMate(v) { return Math.abs(v) > MATE - 100; }

  function art(t) { return (t === 'Q' || t === 'R') ? 'la' : 'el'; }
  function piezaTxt(p, sq) { var t = tipo(p); return art(t) + ' ' + NOMBRE[t] + (sq !== undefined ? ' de ' + nombreCasilla(sq) : ''); }
  function loLa(p) { var t = tipo(p); return (t === 'Q' || t === 'R') ? 'la' : 'lo'; }
  function otro(c) { return c === 'w' ? 'b' : 'w'; }

  // Lo que "color" podría capturar con ganancia si le tocara jugar (amenazas). También si amenaza mate.
  function amenazas(pos, color) {
    var p = copiar(pos);
    p.turno = color; p.alPaso = -1;
    var res = { mate: false, capturas: [] };
    res.jaque = enJaque(p, otro(color));
    var ls = legales(p);
    var porCasilla = {};
    for (var i = 0; i < ls.length; i++) {
      var m = ls[i];
      if (!m.captura || m.alPaso) continue;
      var V = VALOR[tipo(m.captura)], A = VALOR[tipo(m.pieza)];
      var def = atacada(p.b, m.a, otro(color));
      var g = !def ? V : V - A;
      if (g >= 100 && (!porCasilla[m.a] || porCasilla[m.a].g < g)) porCasilla[m.a] = { sq: m.a, g: g, pieza: m.captura, atacante: m.pieza, de: m.de };
    }
    for (var k in porCasilla) res.capturas.push(porCasilla[k]);
    res.capturas.sort(function (a, b) { return b.g - a.g; });
    if (!res.jaque) { try { res.mate = mateEn(p, 1); } catch (e) { } }
    return res;
  }

  // ¿Para qué sirve la jugada m? Devuelve frases sencillas con el objetivo.
  function objetivoJugada(pos, m) {
    var S = pos.turno, O = otro(S), f = [];
    var P2 = copiar(pos); hacer(P2, m);
    var est = legales(P2).length === 0;
    if (est && enJaque(P2)) return ['Da jaque mate y gana la partida.'];
    var tm = tipo(m.pieza);
    // 1) captura
    if (m.captura) {
      var V = VALOR[tipo(m.captura)], A = VALOR[tm];
      var def = m.alPaso ? true : atacada(pos.b, m.a, O);
      if (!def) f.push('Captura ' + piezaTxt(m.captura) + ' gratis, porque nadie ' + loLa(m.captura) + ' defiende (ganas ' + Math.round(V / 100) + ' punto' + (V >= 200 ? 's' : '') + ').');
      else if (V > A + 50) f.push('Gana material: cambias tu ' + NOMBRE[tm] + ' (' + Math.round(A / 100) + ') por su ' + NOMBRE[tipo(m.captura)] + ' (' + Math.round(V / 100) + ').');
      else f.push('Cambia piezas: capturas ' + piezaTxt(m.captura) + ' y simplificas la posición.');
    }
    // 2) defensa: ¿qué amenazaba el rival antes y ya no?
    var antes = amenazas(pos, O);
    var despues = amenazas(P2, O);
    if (antes.mate && !despues.mate) f.push('Evita el jaque mate que preparaba el rival.');
    if (antes.capturas.length) {
      var t = antes.capturas[0];
      var sigue = despues.capturas.some(function (x) { return x.sq === t.sq || (x.sq === m.a && m.de === t.sq); });
      if (!sigue) {
        if (m.de === t.sq) f.push('Saca a ' + piezaTxt(t.pieza, t.sq) + ' del ataque (' + piezaTxt(t.atacante) + ' rival ' + loLa(t.pieza) + ' iba a capturar).');
        else if (m.captura && m.a === t.de) f.push('Además elimina a la pieza que atacaba a tu ' + NOMBRE[tipo(t.pieza)] + '.');
        else f.push('Defiende a tu ' + NOMBRE[tipo(t.pieza)] + ' de ' + nombreCasilla(t.sq) + ', que estaba atacado.');
      }
    }
    // 3) amenazas nuevas que crea
    var mias0 = amenazas(pos, S), mias = amenazas(P2, S);
    var nuevas = mias.capturas.filter(function (x) { return !mias0.capturas.some(function (y) { return y.sq === x.sq; }); });
    if (mias.mate && !mias0.mate) f.push('Amenaza dar jaque mate en la próxima jugada.');
    else if (enJaque(P2) && nuevas.length >= 1) f.push('Hace un DOBLE ATAQUE con jaque: el rey tiene que salir del jaque y después capturas ' + piezaTxt(nuevas[0].pieza, nuevas[0].sq) + '.');
    else if (nuevas.length >= 2) f.push('Hace un DOBLE ATAQUE: amenaza ' + piezaTxt(nuevas[0].pieza, nuevas[0].sq) + ' y ' + piezaTxt(nuevas[1].pieza, nuevas[1].sq) + '. El rival no puede salvar las dos.');
    else if (nuevas.length === 1) f.push('Crea una amenaza: ataca ' + piezaTxt(nuevas[0].pieza, nuevas[0].sq) + '.');
    if (enJaque(P2) && !m.captura && !nuevas.length) f.push('Da jaque: obliga al rival a responder y le quitas tiempo.');
    // 4) ideas de apertura y posición
    if (m.enroque) f.push('Enroca: pone al rey a salvo y conecta las torres.');
    var filaInicial = S === 'w' ? 7 : 0;
    if ((tm === 'N' || tm === 'B') && fila(m.de) === filaInicial && pos.numero <= 15 && !m.captura) f.push('Desarrolla ' + art(tm) + ' ' + NOMBRE[tm] + ': lo saca de su casilla inicial para que participe en el juego.');
    if (tm === 'P' && [27, 28, 35, 36].indexOf(m.a) >= 0 && pos.numero <= 15) f.push('Ocupa el centro con un peón: más espacio para tus piezas.');
    if (m.corona) f.push('Corona el peón: ¡ganas una ' + NOMBRE[m.corona] + '!');
    if (tm === 'P' && !m.corona && (S === 'w' ? fila(m.a) <= 2 : fila(m.a) >= 5) && !m.captura) f.push('Avanza el peón hacia la coronación.');
    if (!f.length) {
      if (tm === 'K' && fase(pos.b) <= 1300) f.push('Activa al rey: en el final el rey es una pieza fuerte que debe acercarse al centro y a los peones.');
      else f.push('Mejora la posición de ' + art(tm) + ' ' + NOMBRE[tm] + ': desde ' + nombreCasilla(m.a) + ' controla más casillas importantes.');
    }
    return f.slice(0, 3);
  }

  // Ejemplo de cómo sigue: la jugada, la respuesta del rival y la siguiente tuya
  function lineaEjemplo(pos, m) {
    var p = copiar(pos), out = [frase(p, m)];
    hacer(p, m);
    for (var i = 0; i < 2; i++) {
      if (legales(p).length === 0) break;
      var r = mejor(p, 2, 500);
      if (!r) break;
      out.push((i === 0 ? '(rival) ' : '') + frase(p, r.m));
      hacer(p, r.m);
    }
    return out.join(' → ');
  }

  // Analiza la jugada m hecha en pos. Devuelve pérdida, qué falló y el objetivo de la mejor jugada.
  function analizarJugada(pos, m, prof) {
    prof = prof || 3;
    var todas = puntuarTodas(pos, prof, 3500);
    var mejorJ = todas[0];
    var suya = null;
    for (var i = 0; i < todas.length; i++) if (uci(todas[i].m) === uci(m)) { suya = todas[i]; break; }
    if (!suya) suya = { m: m, v: mejorJ.v };
    var perdida = mejorJ.v - suya.v;
    if (esMate(mejorJ.v) && esMate(suya.v) && mejorJ.v > 0 && suya.v > 0) perdida = Math.min(perdida, 30);
    var perdidaTope = Math.max(0, Math.min(perdida, 1000));
    var r = {
      mejor: mejorJ.m, mejorSan: san(pos, mejorJ.m), mejorFrase: frase(pos, mejorJ.m),
      vMejor: mejorJ.v, vSuya: suya.v, perdida: perdidaTope, esMejor: uci(mejorJ.m) === uci(m) || perdida <= 5,
      calidad: '', explicacion: '', problema: '', objetivo: [], linea: '', puntos: 0
    };
    if (r.esMejor) r.calidad = 'mejor';
    else if (perdida < 50) r.calidad = 'buena';
    else if (perdida < 120) r.calidad = 'imprecisa';
    else if (perdida < 300) r.calidad = 'error';
    else r.calidad = 'grave';
    r.puntos = esMate(mejorJ.v) || esMate(suya.v) ? 0 : Math.max(1, Math.round(perdida / 100));

    if (r.calidad === 'mejor') { r.explicacion = '¡Muy bien! Es la mejor jugada.'; return r; }
    if (r.calidad === 'buena') { r.explicacion = 'Buena jugada.'; return r; }

    // ¿Qué falló en la jugada del jugador?
    var nom = NOMBRE[tipo(m.pieza)];
    var p2 = copiar(pos);
    var prob = '';
    if (suya.v < -MATE + 100) {
      hacer(p2, m);
      var rm = mejor(p2, 3, 1500);
      prob = 'Deja que el rival te dé jaque mate' + (rm ? ' con ' + frase(p2, rm.m).replace('. ¡Jaque mate!', '').replace('. Jaque', '') : '') + '.';
    } else if (mejorJ.v > MATE - 100 && !(suya.v > MATE - 100)) {
      var nm = Math.ceil((MATE - mejorJ.v) / 2);
      prob = nm === 1 ? 'Tenías jaque mate en una jugada y no lo diste.' : 'Tenías un mate forzado en ' + nm + ' jugadas.';
    } else {
      hacer(p2, m);
      var resp = mejor(p2, 2, 1200);
      if (resp && resp.m.captura) {
        var cap = resp.m.captura;
        if (resp.m.a === m.a) prob = 'Pusiste tu ' + nom + ' en ' + nombreCasilla(m.a) + ', donde el rival lo captura con ' + piezaTxt(resp.m.pieza) + '.';
        else prob = 'Tu ' + NOMBRE[tipo(cap)] + ' de ' + nombreCasilla(resp.m.a) + ' queda sin defensa: el rival lo captura con ' + piezaTxt(resp.m.pieza) + '.';
      } else {
        var antes = amenazas(pos, otro(pos.turno));
        var desp = amenazas(p2, p2.turno);
        if (antes.capturas.length && desp.capturas.some(function (x) { return x.sq === antes.capturas[0].sq; }))
          prob = 'No atendiste la amenaza del rival: sigue atacando tu ' + NOMBRE[tipo(antes.capturas[0].pieza)] + ' de ' + nombreCasilla(antes.capturas[0].sq) + '.';
        else if (mejorJ.m.captura) prob = 'Dejaste pasar una captura que ganaba material.';
        else {
          var tu = tipo(m.pieza), apertura = pos.numero <= 12;
          if (apertura && tu === 'K' && !m.enroque) prob = 'Mover el rey al comienzo es peligroso: pierdes el derecho a enrocar y tu rey queda expuesto en el centro.';
          else if (apertura && tu === 'Q' && pos.numero <= 6) prob = 'Sacar la dama tan temprano no conviene: el rival la ataca con sus piezas y gana tiempo para desarrollarse.';
          else if (apertura && tu === 'P' && (col(m.de) === 0 || col(m.de) === 7)) prob = 'Mover los peones de las orillas (a o h) en la apertura no ayuda: no controla el centro ni desarrolla piezas.';
          else if (apertura && (tu === 'N' || tu === 'B') && fila(m.de) !== (pos.turno === 'w' ? 7 : 0)) prob = 'Moviste otra vez una pieza que ya estaba desarrollada; en la apertura conviene sacar piezas nuevas.';
          else prob = r.calidad === 'imprecisa' ? 'No es mala, pero hay otra jugada que aprovecha mejor la posición.' : 'Dejaste pasar una jugada mucho mejor.';
        }
      }
    }
    if (r.puntos) prob += ' Pierdes ' + (r.puntos > 1 ? 'unos ' + r.puntos + ' puntos' : '1 punto') + ' de ventaja (1 punto = 1 peón).';
    r.problema = prob.replace(/Tu Torre de ([a-h][1-8]) queda sin defensa: el rival lo/g, 'Tu Torre de $1 queda sin defensa: el rival la')
      .replace(/Tu Dama de ([a-h][1-8]) queda sin defensa: el rival lo/g, 'Tu Dama de $1 queda sin defensa: el rival la')
      .replace(/tu Torre en ([a-h][1-8]), donde el rival lo/g, 'tu Torre en $1, donde el rival la')
      .replace(/tu Dama en ([a-h][1-8]), donde el rival lo/g, 'tu Dama en $1, donde el rival la');
    try { r.objetivo = objetivoJugada(pos, mejorJ.m); } catch (e) { r.objetivo = []; }
    try { r.linea = lineaEjemplo(pos, mejorJ.m); } catch (e) { r.linea = ''; }
    r.explicacion = r.problema + ' Lo mejor era ' + r.mejorFrase + '. Objetivo: ' + r.objetivo.join(' ');
    return r;
  }

  // ¿El que mueve puede forzar mate en n jugadas suyas? (resolvedor exacto para ejercicios)
  function mateEn(pos, n) {
    var p = copiar(pos);
    function puede(nn) {
      var ms = legales(p);
      for (var i = 0; i < ms.length; i++) {
        var u = hacer(p, ms[i]);
        var resp = legales(p);
        var ok;
        if (resp.length === 0) ok = enJaque(p);
        else if (nn === 1) ok = false;
        else {
          ok = true;
          for (var j = 0; j < resp.length && ok; j++) {
            var u2 = hacer(p, resp[j]);
            if (!puede(nn - 1)) ok = false;
            deshacer(p, u2);
          }
        }
        deshacer(p, u);
        if (ok) return true;
      }
      return false;
    }
    return puede(n);
  }

  // ¿La jugada m fuerza mate en n (contando m)?
  function jugadaDaMateEn(pos, m, n) {
    var p = copiar(pos);
    hacer(p, m);
    var resp = legales(p);
    if (resp.length === 0) return enJaque(p);
    if (n === 1) return false;
    for (var j = 0; j < resp.length; j++) {
      var p3 = copiar(p);
      hacer(p3, resp[j]);
      if (!mateEn(p3, n - 1)) return false;
    }
    return true;
  }

  // Mejor defensa contra un mate (la que más alarga o evita el mate)
  function mejorDefensa(pos) {
    var r = mejor(pos, 4, 1500);
    return r ? r.m : null;
  }

  var Motor = {
    INICIAL: INICIAL, VALOR: VALOR, MATE: MATE, NIVELES: NIVELES, NOMBRE: NOMBRE, LETRA: LETRA,
    desdeFEN: desdeFEN, aFEN: aFEN, copiar: copiar, legales: legales, jugar: jugar, estado: estado,
    enJaque: enJaque, reyDe: reyDe, atacada: atacada, uci: uci, buscarJugada: buscarJugada, san: san, frase: frase,
    nombreCasilla: nombreCasilla, casilla: casilla, colorDe: colorDe, tipo: tipo, esBlanca: esBlanca,
    evaluar: evaluar, puntuarTodas: puntuarTodas, mejor: mejor, jugadaComputadora: jugadaComputadora,
    analizarJugada: analizarJugada, objetivoJugada: objetivoJugada, amenazas: amenazas, lineaEjemplo: lineaEjemplo, mateEn: mateEn, jugadaDaMateEn: jugadaDaMateEn, mejorDefensa: mejorDefensa,
    textoPuntaje: textoPuntaje, esMate: esMate, hacer: hacer, deshacer: deshacer
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Motor;
  else raiz.Motor = Motor;
})(this);

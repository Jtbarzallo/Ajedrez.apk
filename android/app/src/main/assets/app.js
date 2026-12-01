/* Ajedrez JAT — interfaz: partidas, escalera, evaluación de nivel, entrenador, reloj, voz, historial y respaldo. */
(function () {
  'use strict';
  var M = window.Motor, E = window.ESCALERA, AP = window.APERTURAS;
  var MATE = M.MATE;

  // ===================== Piezas (dibujo propio en SVG) =====================
  var BASE = '<path d="M10,40h25a2,2 0 0 0 2,-2v-1.5a2.5,2.5 0 0 0 -2.5,-2.5h-24a2.5,2.5 0 0 0 -2.5,2.5v1.5a2,2 0 0 0 2,2z"/>';
  var FORMAS = {
    P: '<circle cx="22.5" cy="11.5" r="5.2"/><path d="M17.5,19.5c0,5.5-2.5,10.5-4.5,14.5h19c-2-4-4.5-9-4.5-14.5z"/><ellipse cx="22.5" cy="18.3" rx="6" ry="2"/>' + BASE,
    R: '<path d="M14,34.5l1.5-17h14l1.5,17z"/><rect x="13" y="15" width="19" height="3.5" rx="1"/><path d="M12,15.5v-7.5h4v3h4.2v-3h4.6v3h4.2v-3h4v7.5z"/>' + BASE +
       '<path class="det" d="M16,30.5h13M16.5,22h12" fill="none"/>',
    N: '<path d="M14,34.5h18.5c0.5-7.5-1-14.5-4-19.5c-2-3.5-5-6-8.5-6.5l-0.6-3.2l-2.4,3.4l-1.6-1.4l-0.3,3.2c-3.2,2.5-5.2,6.5-5.7,10.5c-0.2,1.6,1,2.6,2.6,2l2.5-1c1.6-0.6,3.2-1,4.7-1.6c-1.2,4.6-4.2,8.4-5.2,14.1z"/>' + BASE +
       '<circle class="ojo" cx="17.6" cy="13.4" r="1.3"/><path class="det" d="M27.5,15c2.2,4.8,3.2,10.5,3,17" fill="none"/><path class="det" d="M11.5,20.6l1.2-0.4" fill="none"/>',
    B: '<path d="M15,34.5c1-4.5 2.5-7.5 3.5-9.5h8c1,2 2.5,5 3.5,9.5z"/><ellipse cx="22.5" cy="24.2" rx="6" ry="1.9"/>' +
       '<path d="M22.5,8c-5.5,4.5-7,8.5-6,12c0.7,2.3 3,3.5 6,3.5s5.3-1.2 6-3.5c1-3.5-0.5-7.5-6-12z"/><circle cx="22.5" cy="6.2" r="2.2"/>' + BASE +
       '<path class="det" d="M24.8,12.5l-3.8,5" fill="none"/>',
    Q: '<path d="M13,34.5l-2-18.5l4,10l2-14l3,12l2.5-14l2.5,14l3-12l2,14l4-10l-2,18.5z"/><circle cx="11" cy="15" r="2.3"/><circle cx="17" cy="11" r="2.3"/>' +
       '<circle cx="22.5" cy="9" r="2.3"/><circle cx="28" cy="11" r="2.3"/><circle cx="34" cy="15" r="2.3"/><ellipse cx="22.5" cy="31" rx="9.5" ry="1.8"/>' + BASE,
    K: '<path d="M13,34.5c-2-5.5-2.5-11.5 1-14.5c3-2.5 6.5-0.5 8.5,3c2-3.5 5.5-5.5 8.5-3c3.5,3 3,9 1,14.5z"/>' +
       '<path d="M22.5,23c-1.5-4-1.5-6.5 0-8.5c1.5,2 1.5,4.5 0,8.5z"/><path d="M21.2,3.5h2.6v3.3h3.3v2.6h-3.3v4.6h-2.6v-4.6h-3.3v-2.6h3.3z"/>' +
       '<ellipse cx="22.5" cy="31" rx="9.5" ry="1.8"/>' + BASE
  };
  function svgPieza(p) {
    if (!p) return '';
    var blanca = M.esBlanca(p);
    var f = blanca ? 'url(#gBlanca)' : 'url(#gNegra)', s = blanca ? '#2A2118' : '#000000', det = blanca ? '#6A5E4C' : '#B9B9B9';
    return '<svg viewBox="0 0 45 45"><g fill="' + f + '" stroke="' + s + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' +
      FORMAS[M.tipo(p)].replace(/class="det"/g, 'stroke="' + det + '" stroke-width="1.3"').replace('class="ojo"', 'fill="' + (blanca ? '#2A2118' : '#E8E8E8') + '" stroke="none"') +
      '</g></svg>';
  }

  // ===================== Datos y respaldo (regla JAT) =====================
  var D;
  function datosIniciales() {
    return {
      app: 'Ajedrez JAT', version: 1, guardado: 0,
      perfil: { peldano: 1, diagnostico: null, historialDiag: [] },
      escalera: {},
      actual: null,
      historial: [],
      diario: {},
      aperturas: {},
      ajustes: { voz: true, entrenador: true, girar: true, nivel: 3, color: 'w', reloj: 0, coords: true }
    };
  }
  function completar(d) {
    var base = datosIniciales();
    for (var k in base) if (d[k] === undefined) d[k] = base[k];
    for (var a in base.ajustes) if (d.ajustes[a] === undefined) d.ajustes[a] = base.ajustes[a];
    for (var p in base.perfil) if (d.perfil[p] === undefined) d.perfil[p] = base.perfil[p];
    return d;
  }
  function cargar() {
    var txt = null;
    try { if (window.Android && Android.leer) txt = Android.leer(); } catch (e) { }
    if (!txt) { try { txt = localStorage.getItem('ajedrez_jat'); } catch (e) { } }
    try { D = txt ? completar(JSON.parse(txt)) : datosIniciales(); } catch (e) { D = datosIniciales(); }
  }
  function guardar() {
    D.guardado = Date.now();
    var txt = JSON.stringify(D);
    try { if (window.Android && Android.guardar) Android.guardar(txt); } catch (e) { }
    try { localStorage.setItem('ajedrez_jat', txt); } catch (e) { }
  }

  // ===================== Utilidades =====================
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var tAviso = null;
  function aviso(t) {
    var a = $('aviso'); a.textContent = t; a.style.display = 'block';
    clearTimeout(tAviso); tAviso = setTimeout(function () { a.style.display = 'none'; }, 2600);
  }
  function hablar(t) {
    if (!D.ajustes.voz || !t) return;
    var limpio = String(t).replace(/<[^>]+>/g, '').replace(/¡|!/g, '');
    try {
      // por si no llega el aviso de fin, se detiene solo según el largo del texto
      hablando(true);
      tHabla = setTimeout(function () { hablando(false); }, 900 + limpio.length * 70);
      if (window.Android && Android.hablar) { Android.hablar(limpio); return; }
      if (window.speechSynthesis) {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(limpio); u.lang = 'es-ES';
        u.onend = function () { hablando(false); };
        speechSynthesis.speak(u);
      }
    } catch (e) { }
  }
  function hoy() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function fechaCorta(ts) {
    var d = new Date(ts);
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear() + ' ' +
      ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function modal(html) { $('modal-cuerpo').innerHTML = html; $('modal').classList.add('activa'); }
  function cerrarModal() { $('modal').classList.remove('activa'); }
  function peldanoPorId(id) { for (var i = 0; i < E.length; i++) if (E[i].id === id) return E[i]; return null; }
  function nombreNivel(n) { return n + ' · ' + M.NIVELES[n].nombre; }
  function precisionDe(acpl) { return Math.round(100 * Math.exp(-acpl / 250)); }

  // ===================== Navegación =====================
  var pantallaActual = 'inicio';
  function ir(p) {
    cerrarModal();
    var ps = document.querySelectorAll('.pantalla');
    for (var i = 0; i < ps.length; i++) ps[i].classList.remove('activa');
    $(p).classList.add('activa');
    pantallaActual = p;
    window.scrollTo(0, 0);
    if (p === 'inicio') pintarInicio();
    if (p === 'escalera') pintarEscalera();
    if (p === 'historial') pintarHistorial();
    if (p === 'ajustes') pintarAjustes();
    if (p === 'aperturas') pintarAperturas();
    if (p === 'problemas') pintarProblemas();
    if (p === 'mas') pintarMas();
    pintarBarra();
  }

  // ===================== BARRA DE ABAJO =====================
  var PEST_DE = { inicio: 'inicio', problemas: 'problemas', escalera: 'aprender', leccion: null, aperturas: 'aperturas', mas: 'mas', historial: 'mas', ajustes: 'mas' };
  function pintarBarra() {
    var pest = PEST_DE[pantallaActual];
    var ver = pest !== undefined && pest !== null;
    $('barra-abajo').classList.toggle('ver', ver);
    document.body.classList.toggle('con-barra', ver);
    ['inicio', 'problemas', 'aprender', 'aperturas', 'mas'].forEach(function (k) { $('pest-' + k).classList.toggle('activa', k === pest); });
    var g = $('pest-problemas').querySelector('.globo');
    var pendiente = D.diario[hoy()] !== true;
    if (pendiente && !g) $('pest-problemas').insertAdjacentHTML('beforeend', '<span class="globo">1</span>');
    if (!pendiente && g) g.remove();
  }
  function pestana(k) { ir(k === 'aprender' ? 'escalera' : k); }

  function pintarProblemas() {
    var dia = D.diario[hoy()];
    var h = '<button class="boton principal" onclick="App.diario()">🧩 Problema del día<span class="sub">' +
      (dia === true ? '✔ Resuelto hoy' : dia === false ? 'Intentado hoy' : 'Uno nuevo cada día') + ' · racha: ' + racha() + ' días</span></button>' +
      '<h2>Practicar por tema</h2>';
    [4, 8, 2, 5, 6, 7, 3].forEach(function (id) {
      var p = peldanoPorId(id), d = D.escalera[String(id)] || {};
      h += '<button class="boton" onclick="App.practicar(' + id + ')">' + esc(p.titulo) + '<span class="sub">' + p.ejercicios.length + ' problemas' +
        (d.mejor !== undefined ? ' · mejor: ' + d.mejor + ' %' : '') + '</span></button>';
    });
    $('problemas-cuerpo').innerHTML = h;
  }

  function pintarMas() {
    var h = '<button class="boton" onclick="App.pantallaNueva(\'dos\')">👥 Dos jugadores<span class="sub">En el mismo celular, con reloj</span></button>' +
      '<button class="boton" onclick="App.diagnostico()">🎯 ' + (D.perfil.diagnostico ? 'Volver a evaluar mi nivel' : 'Evaluar mi nivel') + '</button>' +
      '<button class="boton" onclick="App.ir(\'historial\')">📊 Estadísticas e historial</button>' +
      '<button class="boton" onclick="App.ir(\'ajustes\')">⚙ Ajustes, respaldo y actualización</button>';
    $('mas-cuerpo').innerHTML = h;
  }

  // ===================== INICIO =====================
  function pintarInicio() {
    var pel = peldanoPorId(Math.min(D.perfil.peldano, E.length)) || E[E.length - 1];
    var dg = D.perfil.diagnostico;
    var r = '';
    if (!dg) {
      r = '<h3>¡Bienvenido!</h3><p class="tenue">Primero juega la <b>partida de evaluación</b>: analizo cada jugada tuya y te ubico en el peldaño correcto de la escalera.</p>';
    } else {
      r = '<div class="tenue">Tu peldaño actual</div><div class="grande-serif">' + (D.perfil.peldano > E.length ? '¡Campeón!' : 'Peldaño ' + pel.id) + '</div>' +
        '<div style="font-size:22px;font-weight:bold;color:#F1DFA8">' + (D.perfil.peldano > E.length ? 'Terminaste la escalera' : esc(pel.titulo)) + '</div>' +
        '<div class="linea-oro"></div><div class="tenue" style="padding-right:70px">Evaluación: precisión ' + dg.precision + ' % · ' + fechaCorta(dg.fecha).slice(0, 10) + '</div>' +
        '<svg class="escalera-dib" viewBox="0 0 60 80"><g stroke="#C9A25C" stroke-width="3.5" stroke-linecap="round"><line x1="12" y1="4" x2="6" y2="76"/><line x1="48" y1="4" x2="42" y2="76"/><line x1="11" y1="16" x2="47" y2="16"/><line x1="10" y1="30" x2="46" y2="30"/><line x1="9" y1="44" x2="45" y2="44"/><line x1="8" y1="58" x2="44" y2="58"/></g></svg>';
    }
    var diario = D.diario[hoy()];
    $('resumen-inicio').innerHTML = r;
    $('resumen-inicio').className = 'tarjeta' + (dg ? ' destacada' : '');
    var b = '<button class="jugar" onclick="App.pantallaNueva(\'compu\')">' + svgPieza('N').replace('<svg', '<svg class="icono"') + 'Jugar<span class="sub">Contra el celular · nivel ' + nivelRecomendado() + '</span></button>';
    if (D.actual && !D.actual.fin) {
      b += '<button class="boton inicio-op" onclick="App.continuar()"><svg class="ico" viewBox="0 0 24 24" fill="#D9B65C"><path d="M7 4.5v15l12-7.5z"/></svg>Continuar partida<span class="sub">' + esc(D.actual.titulo || 'Partida guardada') + ' · ' + D.actual.jugadas.length + ' jugadas</span></button>';
    }
    if (!dg) b += '<button class="boton inicio-op" onclick="App.diagnostico()"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="#D9B65C" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4.5"/><circle cx="11" cy="13" r="1.2" fill="#D9B65C"/><path d="M11 13 20 4M17 3.5 20 4l.5 3"/></svg>Evaluar mi nivel<span class="sub">Una partida para saber en qué peldaño empiezas</span></button>';
    b += '<button class="boton inicio-op" onclick="App.ir(\'escalera\')"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="#D9B65C" stroke-width="2.2" stroke-linecap="round"><path d="M7 2v20M17 2v20M7 6h10M7 11h10M7 16h10M7 21h10"/></svg>Seguir en la escalera<span class="sub">' + (D.perfil.peldano > E.length ? 'Escalera completada' : 'Peldaño ' + pel.id + ': ' + esc(pel.titulo)) + '</span></button>';
    if (diario !== true) b += '<button class="boton inicio-op" onclick="App.diario()"><svg class="ico" viewBox="0 0 24 24" fill="#D9B65C"><path d="M4 7h4.2a2.3 2.3 0 1 1 4.6 0H17v4.2a2.3 2.3 0 1 1 0 4.6V20h-4.2a2.3 2.3 0 1 0-4.6 0H4v-4.2a2.3 2.3 0 1 0 0-4.6z"/></svg>Problema del día<span class="sub">Racha: ' + racha() + ' días</span></button>';
    $('botones-inicio').innerHTML = b;
  }
  function racha() {
    var n = 0, d = new Date();
    for (var i = 0; i < 400; i++) {
      var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      if (D.diario[k] === true) n++;
      else if (i > 0) break;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  // ===================== Nueva partida =====================
  var opcNueva = {};
  function pantallaNueva(modo) {
    opcNueva = { modo: modo, nivel: D.ajustes.nivel, color: D.ajustes.color, reloj: D.ajustes.reloj };
    $('nueva-titulo').textContent = modo === 'compu' ? 'Jugar contra el celular' : 'Dos jugadores';
    pintarNueva();
    ir('nueva');
  }
  function pintarNueva() {
    var o = opcNueva, h = '';
    if (o.modo === 'compu') {
      var recomendado = nivelRecomendado();
      h += '<h3>Nivel de la computadora</h3><div class="tenue" style="font-size:16px">Recomendado para ti: ' + nombreNivel(recomendado) + '</div><div class="opciones">';
      for (var n = 1; n <= 8; n++) h += '<button class="boton chico ' + (o.nivel === n ? 'elegido' : '') + '" onclick="App.opc(\'nivel\',' + n + ')">' + nombreNivel(n) + (n === recomendado ? ' ⭐' : '') + '</button>';
      h += '</div><h3>Tu color</h3><div class="fila">' +
        '<button class="boton chico ' + (o.color === 'w' ? 'elegido' : '') + '" onclick="App.opc(\'color\',\'w\')">Blancas</button>' +
        '<button class="boton chico ' + (o.color === 'b' ? 'elegido' : '') + '" onclick="App.opc(\'color\',\'b\')">Negras</button>' +
        '<button class="boton chico ' + (o.color === 'r' ? 'elegido' : '') + '" onclick="App.opc(\'color\',\'r\')">Al azar</button></div>';
    }
    h += '<h3>Reloj</h3><div class="fila">';
    [0, 5, 10, 15].forEach(function (r) {
      h += '<button class="boton chico ' + (o.reloj === r ? 'elegido' : '') + '" onclick="App.opc(\'reloj\',' + r + ')">' + (r ? r + ' min' : 'Sin reloj') + '</button>';
    });
    h += '</div><button class="boton principal centro" style="margin-top:18px" onclick="App.empezarNueva()">Empezar ▶</button>';
    $('nueva-cuerpo').innerHTML = h;
  }
  function opc(k, v) { opcNueva[k] = v; pintarNueva(); }
  function nivelRecomendado() {
    var p = Math.min(D.perfil.peldano, 10);
    var pel = peldanoPorId(p);
    var n = pel && pel.nivel ? pel.nivel : 1;
    if (D.perfil.peldano > 10) n = Math.min(8, (peldanoPorId(Math.min(D.perfil.peldano, E.length)) || {}).reto || 8);
    return n;
  }
  function empezarNueva() {
    var o = opcNueva;
    D.ajustes.reloj = o.reloj;
    if (o.modo === 'compu') {
      D.ajustes.nivel = o.nivel; D.ajustes.color = o.color;
      var color = o.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : o.color;
      iniciarPartida({ modo: 'compu', nivel: o.nivel, color: color, reloj: o.reloj, titulo: 'Contra nivel ' + nombreNivel(o.nivel) });
    } else {
      iniciarPartida({ modo: 'dos', color: null, reloj: o.reloj, titulo: 'Dos jugadores' });
    }
    guardar();
  }

  // ===================== Estado de la partida =====================
  var J = null;
  var relojTimer = null;

  function iniciarPartida(o) {
    J = {
      modo: o.modo, titulo: o.titulo, fenInicial: o.fen || M.INICIAL, pos: M.desdeFEN(o.fen || M.INICIAL),
      jugadas: [], analisis: {}, colorJugador: o.color, nivel: o.nivel || 0,
      reloj: o.reloj ? { w: o.reloj * 60000, b: o.reloj * 60000, inicial: o.reloj } : null,
      fin: null, selec: -1, pistas: [], marcas: [], pensando: false, pistasUsadas: 0, deshechas: 0,
      entrenador: (o.modo === 'compu' || o.modo === 'practica') && D.ajustes.entrenador,
      evaluar: o.modo === 'diagnostico' || o.modo === 'compu' || o.modo === 'practica' || o.modo === 'reto',
      peldano: o.peldano || 0, ej: null, inicio: Date.now()
    };
    entrarJuego();
    if (J.colorJugador && J.pos.turno !== J.colorJugador) turnoCompu();
  }

  function serializar() {
    if (!J || J.modo === 'ejercicio' || J.modo === 'diario' || J.modo === 'apertura') return null;
    var an = {};
    for (var k in J.analisis) { var a = J.analisis[k]; an[k] = { perdida: a.perdida, calidad: a.calidad, vMejor: a.vMejor, mejorSan: a.mejorSan }; }
    return {
      modo: J.modo, titulo: J.titulo, fenInicial: J.fenInicial, jugadas: J.jugadas.map(function (x) { return x.u; }),
      colorJugador: J.colorJugador, nivel: J.nivel, reloj: J.reloj, analisis: an, peldano: J.peldano,
      entrenador: J.entrenador, pistasUsadas: J.pistasUsadas, deshechas: J.deshechas, inicio: J.inicio, fin: J.fin
    };
  }
  function guardarActual() { D.actual = serializar(); guardar(); }

  function reconstruir(fenInicial, ucis) {
    var pos = M.desdeFEN(fenInicial), lista = [];
    for (var i = 0; i < ucis.length; i++) {
      var m = M.buscarJugada(pos, ucis[i]);
      if (!m) break;
      lista.push({ u: ucis[i], san: M.san(pos, m), frase: M.frase(pos, m), color: pos.turno, m: m });
      M.jugar(pos, m);
    }
    return { pos: pos, lista: lista };
  }

  function continuar() {
    var a = D.actual;
    if (!a) return;
    var r = reconstruir(a.fenInicial, a.jugadas);
    J = {
      modo: a.modo, titulo: a.titulo, fenInicial: a.fenInicial, pos: r.pos, jugadas: r.lista, analisis: a.analisis || {},
      colorJugador: a.colorJugador, nivel: a.nivel, reloj: a.reloj, fin: null, selec: -1, pistas: [], marcas: [], pensando: false,
      pistasUsadas: a.pistasUsadas || 0, deshechas: a.deshechas || 0, entrenador: a.entrenador,
      evaluar: a.modo !== 'dos', peldano: a.peldano || 0, ej: null, inicio: a.inicio || Date.now()
    };
    entrarJuego();
    if (J.colorJugador && J.pos.turno !== J.colorJugador) turnoCompu();
  }

  function entrarJuego() {
    ir('juego');
    $('juego-titulo').textContent = J.titulo;
    $('entrenador').style.display = 'none';
    $('jugada-grande').textContent = '';
    $('enunciado').textContent = '';
    $('caja-jugadas').style.display = J.modo === 'ejercicio' || J.modo === 'diario' ? 'none' : 'block';
    if (J.modo === 'diagnostico') entrenador('info', '🎯 <b>Partida de evaluación.</b> Juega lo mejor que puedas. No hay pistas ni deshacer. Analizo cada jugada en silencio y al final te digo tu nivel. Puedes terminar a partir de la jugada 10; termina sola en la jugada 25.');
    if (J.modo === 'reto') entrenador('info', '🏆 <b>Reto del peldaño.</b> Gana esta partida para subir. No hay pistas ni deshacer.');
    iniciarReloj();
    pintarJuego();
    var c0 = consejoApertura();
    if (c0) entrenador('info', c0);
  }

  // ¿Quién está abajo?
  function abajo() {
    if (J.colorJugador) return J.colorJugador;
    if (J.modo === 'dos' && D.ajustes.girar) return J.pos.turno;
    return 'w';
  }

  function pintarJuego() {
    if (!J) return;
    var pos = J.pos;
    var flip = abajo() === 'b';
    var flipReal = flip !== girado;
    var ult = J.jugadas.length ? J.jugadas[J.jugadas.length - 1].m : null;
    var jaqueSq = -1;
    var est = M.estado(pos);
    if (M.enJaque(pos)) jaqueSq = M.reyDe(pos.b, pos.turno);
    var destinos = [];
    if (J.selec >= 0) M.legales(pos).forEach(function (m) { if (m.de === J.selec) destinos.push(m.a); });
    pintarTablero($('tablero'), pos, {
      flip: flip, ultima: ult ? [ult.de, ult.a] : [], jaque: jaqueSq, selec: J.selec, destinos: destinos,
      pistas: J.pistas, marcas: J.marcas, tocar: true
    });
    // jugadores
    var arriba = flipReal ? 'w' : 'b', abajoC = flipReal ? 'b' : 'w';
    $('info-arriba').innerHTML = cajaJugador(arriba);
    $('info-abajo').innerHTML = cajaJugador(abajoC);
    // botones
    pintarBotonesJuego();
    // lista
    var h = '';
    J.jugadas.forEach(function (j, i) {
      if (j.color === 'w') h += '<b>' + (Math.floor(i / 2) + 1 + (M.desdeFEN(J.fenInicial).turno === 'b' ? 1 : 0)) + '.</b> ';
      else if (i === 0) h += '<b>1...</b> ';
      var a = J.analisis[i], cls = '', marca = '';
      if (a && J.modo !== 'diagnostico') {
        if (a.calidad === 'grave') { cls = 'calidad-grave'; marca = '??'; }
        else if (a.calidad === 'error') { cls = 'calidad-error'; marca = '?'; }
        else if (a.calidad === 'imprecisa') { cls = 'calidad-imprecisa'; marca = '?!'; }
      }
      h += '<span class="' + cls + '">' + esc(j.san) + marca + '</span> ';
    });
    $('lista-jugadas').innerHTML = h || '<span class="tenue">—</span>';
  }

  function cajaJugador(c) {
    var nombre;
    if (J.modo === 'dos') nombre = c === 'w' ? 'Blancas' : 'Negras';
    else if (J.modo === 'ejercicio' || J.modo === 'diario' || J.modo === 'apertura') nombre = c === J.colorJugador ? 'Tú (' + (c === 'w' ? 'blancas' : 'negras') + ')' : 'Rival';
    else nombre = c === J.colorJugador ? 'Tú (' + (c === 'w' ? 'blancas' : 'negras') + ')' : '🤖 Nivel ' + nombreNivel(J.nivel);
    var turno = !J.fin && J.pos.turno === c;
    var r = '';
    if (J.reloj) {
      var ms = Math.max(0, J.reloj[c]);
      var s = Math.ceil(ms / 1000);
      r = '<span class="reloj ' + (s <= 30 ? 'poco' : '') + '">' + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2) + '</span>';
    }
    var extra = (turno && J.pensando && c !== J.colorJugador) ? ' <span class="pensando">pensando…</span>' : '';
    return '<div class="jugador ' + (turno ? 'turno' : '') + '" style="display:flex;justify-content:space-between;align-items:center"><span>' +
      (c === 'w' ? '⚪ ' : '⚫ ') + esc(nombre) + extra + '</span>' + r + '</div>';
  }

  function pintarBotonesJuego() {
    var h = '';
    if (J.fin) {
      if (J.modo === 'compu' || J.modo === 'dos' || J.modo === 'practica' || J.modo === 'reto') {
        h += '<div class="fila"><button class="boton chico principal" onclick="App.revancha()">🔁 Otra partida</button><button class="boton chico" onclick="App.ir(\'inicio\')">🏠 Inicio</button></div>';
      }
      if (J.modo === 'diagnostico') h += '<button class="boton principal centro" onclick="App.verDiagnostico()">Ver mi resultado</button>';
    } else if (J.modo === 'apertura') {
      h += '<div class="fila">' + (J.ap.modo === 'practicar' ? '<button class="boton chico" onclick="App.verJugadaApertura()">💡 Ver jugada</button>' : '') +
        '<button class="boton chico" onclick="App.girar()">🔄 Girar</button></div>';
    } else if (J.modo === 'ejercicio' || J.modo === 'diario') {
      var ej = J.ej;
      if (ej.estado === 'bien' || ej.estado === 'resuelto') h += '<button class="boton principal centro" onclick="App.siguienteEjercicio()">Siguiente ▶</button>';
      else {
        h += '<div class="fila"><button class="boton chico" onclick="App.pistaEjercicio()">💡 Pista</button><button class="boton chico" onclick="App.verSolucion()">👁 Ver solución</button></div>';
        if (ej.estado === 'mal') h += '<button class="boton chico centro" onclick="App.siguienteEjercicio()">Saltar ▶</button>';
      }
    } else {
      var puedePista = J.modo !== 'diagnostico' && J.modo !== 'reto';
      h += '<div class="fila">';
      if (puedePista) h += '<button class="boton chico" onclick="App.pista()">💡 Pista</button><button class="boton chico" onclick="App.deshacer()">↩ Deshacer</button>';
      h += '<button class="boton chico" onclick="App.girar()">🔄 Girar</button></div>';
      if (J.modo === 'diagnostico') {
        var mias = jugadasDelJugador();
        if (mias >= 10) h += '<button class="boton principal centro" onclick="App.terminarDiagnostico()">Terminar evaluación (' + mias + ' jugadas)</button>';
        else h += '<div class="tenue" style="text-align:center">Jugada ' + mias + ' de mínimo 10</div>';
      }
    }
    $('botones-juego').innerHTML = h;
  }

  function jugadasDelJugador() {
    var n = 0;
    J.jugadas.forEach(function (j) { if (j.color === J.colorJugador) n++; });
    return n;
  }

  // ===================== Tablero =====================
  var girado = false; // giro manual
  function pintarTablero(cont, pos, o) {
    var flip = o.flip !== girado ? true : false;
    if (!o.tocar) flip = !!o.flip;
    var h = '';
    for (var vi = 0; vi < 64; vi++) {
      var s = flip ? 63 - vi : vi;
      var r = s >> 3, c = s & 7;
      var clase = 'cas ' + ((r + c) % 2 === 0 ? 'c' : 'o');
      if (o.ultima && o.ultima.indexOf(s) >= 0) clase += ' ultima';
      if (o.selec === s) clase += ' sel';
      if (o.pistas && o.pistas.indexOf(s) >= 0) clase += ' pista';
      if (o.marcas && o.marcas.indexOf(s) >= 0) clase += ' marca';
      if (o.jaque === s) clase += ' jaque';
      var dentro = svgPieza(pos.b[s]);
      if (o.destinos && o.destinos.indexOf(s) >= 0) dentro += pos.b[s] ? '<div class="aro"></div>' : '<div class="punto"></div>';
      if (D.ajustes.coords) {
        var filaV = vi >> 3, colV = vi & 7;
        if (colV === 0) dentro += '<span class="coord l">' + (8 - r) + '</span>';
        if (filaV === 7) dentro += '<span class="coord n">' + 'abcdefgh'[c] + '</span>';
      }
      h += '<div class="' + clase + '"' + (o.tocar ? ' onclick="App.tocar(' + s + ')"' : '') + '>' + dentro + '</div>';
    }
    cont.innerHTML = h;
    var ancho = Math.min(window.innerWidth - 42, Math.round(window.innerHeight * (o.tocar ? 0.6 : 0.5)), 680);
    cont.style.width = ancho + 'px';
    cont.parentNode.style.width = (ancho + 18) + 'px';
  }

  function girar() { girado = !girado; pintarJuego(); }

  // ===================== Tocar casillas =====================
  function puedeMover() {
    if (!J || J.fin || J.pensando) return false;
    if (J.ap && J.ap.bloqueado) return false;
    if (J.ej && (J.ej.estado === 'bien' || J.ej.estado === 'resuelto' || J.ej.bloqueado)) return false;
    if (J.modo === 'dos') return true;
    return J.pos.turno === J.colorJugador;
  }

  function tocar(s) {
    if (!puedeMover()) return;
    var pos = J.pos;
    if (J.selec >= 0) {
      var cands = M.legales(pos).filter(function (m) { return m.de === J.selec && m.a === s; });
      if (cands.length) {
        if (cands.length > 1) { pedirCoronacion(cands); return; }
        J.selec = -1;
        jugadaUsuario(cands[0]);
        return;
      }
    }
    var p = pos.b[s];
    if (p && M.colorDe(p) === pos.turno && J.selec !== s) J.selec = s;
    else J.selec = -1;
    pintarJuego();
  }

  function pedirCoronacion(cands) {
    var c = J.pos.turno;
    var h = '<h3>¿En qué quieres coronar el peón?</h3><div class="coronar">';
    ['Q', 'R', 'B', 'N'].forEach(function (t) {
      h += '<button onclick="App.coronar(\'' + t + '\')">' + svgPieza(c === 'w' ? t : t.toLowerCase()) + '</button>';
    });
    h += '</div><button class="boton chico centro" onclick="App.cerrarModal()">Cancelar</button>';
    J._coronar = cands;
    modal(h);
  }
  function coronar(t) {
    cerrarModal();
    var m = J._coronar.filter(function (x) { return x.corona === t; })[0];
    J.selec = -1;
    if (m) jugadaUsuario(m);
  }

  // ===================== Jugadas =====================
  function registrar(m) {
    var pos = J.pos;
    var reg = { u: M.uci(m), san: M.san(pos, m), frase: M.frase(pos, m), color: pos.turno, m: m };
    M.jugar(pos, m);
    J.jugadas.push(reg);
    $('jugada-grande').textContent = (reg.color === 'w' ? '⚪ ' : '⚫ ') + reg.frase;
    return reg;
  }

  function jugadaUsuario(m) {
    J.pistas = []; J.marcas = [];
    if (J.ej) { jugadaEjercicio(m); return; }
    if (J.ap) { jugadaApertura(m); return; }
    var antes = M.copiar(J.pos);
    var idx = J.jugadas.length;
    var reg = registrar(m);
    hablar(reg.frase);
    if (J.entrenador) $('entrenador').style.display = 'none';
    pintarJuego();
    guardarActual();
    if (revisarFin()) { if (J.evaluar && J.modo !== 'dos') analizarLuego(antes, m, idx); return; }
    if (J.modo === 'dos') return;
    // la computadora responde y después se analiza la jugada
    turnoCompu(function () { if (J.evaluar) analizarLuego(antes, m, idx); });
    if (J.modo === 'diagnostico' && jugadasDelJugador() >= 25) { /* se termina tras la respuesta */ }
  }

  function analizarLuego(antes, m, idx) {
    setTimeout(function () {
      if (!J) return;
      var a;
      try { a = M.analizarJugada(antes, m, 3); } catch (e) { return; }
      J.analisis[idx] = a;
      J._ultimoAnalisis = { idx: idx, a: a };
      if (J.entrenador && J.modo !== 'diagnostico' && J.modo !== 'reto') {
        if (a.calidad === 'mejor' || a.calidad === 'buena') entrenador('bien', '✔ ' + esc(a.explicacion));
        else {
          var tit = a.calidad === 'grave' ? '❌ <b>Error grave.</b>' : a.calidad === 'error' ? '⚠ <b>Error.</b>' : '🤔 <b>Se podía jugar mejor.</b>';
          var h = tit + '<br><b>Tu jugada:</b> ' + esc(a.problema) +
            '<br><br>✅ <b>Mejor era:</b> <b>' + esc(a.mejorFrase) + '</b>' +
            (a.objetivo && a.objetivo.length ? '<br>🎯 <b>Objetivo:</b> ' + a.objetivo.map(esc).join(' ') : '') +
            (a.linea ? '<br>📈 <b>Cómo seguiría:</b> ' + esc(a.linea) : '') +
            '<br><span class="tenue">Toca ↩ Deshacer y te marco la mejor jugada en el tablero para que la pruebes.</span>';
          entrenador(a.calidad === 'imprecisa' ? 'info' : 'mal', h);
          if (a.calidad !== 'imprecisa') hablar(a.problema + ' Mejor era ' + a.mejorFrase + '. ' + (a.objetivo && a.objetivo[0] ? a.objetivo[0] : ''));
        }
      }
      var c2 = consejoApertura();
      if (c2) {
        if ($('entrenador').style.display !== 'none') $('entrenador-texto').innerHTML += '<br><br>' + c2;
        else entrenador('info', c2);
      }
      pintarJuego();
      guardarActual();
      if (J.modo === 'diagnostico' && !J.fin && jugadasDelJugador() >= 25 && J.pos.turno === J.colorJugador) terminarDiagnostico();
    }, 40);
  }

  function entrenador(tipo, html) {
    var e = $('entrenador');
    e.className = tipo; e.style.display = 'flex';
    $('entrenador-texto').innerHTML = html;
    var cara = tipo === 'bien' ? 'contento' : tipo === 'mal' ? 'preocupado' : 'normal';
    var img = $('maestro');
    if (img.getAttribute('data-cara') !== cara) { img.src = 'img/maestro_' + cara + '.png'; img.setAttribute('data-cara', cara); }
  }

  // El maestro se mueve mientras habla la voz
  var tHabla = null;
  function hablando(si) {
    var img = $('maestro');
    if (!img) return;
    clearTimeout(tHabla);
    if (si) img.classList.add('hablando'); else img.classList.remove('hablando');
  }

  function turnoCompu(despues) {
    if (!J || J.fin) return;
    J.pensando = true;
    pintarJuego();
    var yo = J;
    setTimeout(function () {
      if (J !== yo || J.fin) return;
      var m = M.jugadaComputadora(J.pos, J.nivel || 3);
      J.pensando = false;
      if (m) {
        var reg = registrar(m);
        hablar(reg.frase);
      }
      pintarJuego();
      guardarActual();
      revisarFin();
      if (despues) despues();
      else { var c1 = consejoApertura(); if (c1) entrenador('info', c1); }
    }, 120);
  }

  function revisarFin() {
    var e = M.estado(J.pos);
    if (e.fin) { terminarPartida(e); return true; }
    return false;
  }

  function terminarPartida(e) {
    J.fin = e;
    detenerReloj();
    var texto = e.texto;
    if (e.ganador) {
      if (J.modo === 'dos') texto += ' — ganan las ' + (e.ganador === 'w' ? 'blancas' : 'negras');
      else texto += e.ganador === J.colorJugador ? ' — ¡GANASTE! 🎉' : ' — ganó la computadora';
    }
    $('jugada-grande').textContent = texto;
    hablar(texto.replace('🎉', ''));
    registrarHistorial();
    D.actual = null;
    if (J.modo === 'reto' && e.ganador === J.colorJugador) aprobarPeldano(J.peldano, 'reto');
    guardar();
    pintarJuego();
    if (J.modo === 'diagnostico') { setTimeout(verDiagnostico, 900); return; }
    var msg = '<h2>' + esc(texto) + '</h2>';
    if (J.evaluar) {
      var r = resumenPrecision();
      if (r.n) msg += '<div class="dato"><span>Tu precisión</span><b>' + r.precision + ' %</b></div><div class="dato"><span>Errores graves</span><b>' + r.graves + '</b></div><div class="dato"><span>Errores</span><b>' + r.errores + '</b></div>';
    }
    if (J.modo === 'reto') {
      msg += e.ganador === J.colorJugador ? '<p>🏆 ¡Reto superado! Subiste al siguiente peldaño.</p>' : '<p>Esta vez no. ¡Inténtalo de nuevo!</p>';
    }
    msg += '<button class="boton principal centro" onclick="App.revancha()">🔁 Otra partida</button><button class="boton centro" onclick="App.cerrarModal()">Ver el tablero</button>' +
      '<button class="boton centro" onclick="App.ir(\'inicio\')">🏠 Inicio</button>';
    setTimeout(function () { modal(msg); }, 700);
  }

  function resumenPrecision() {
    var n = 0, suma = 0, graves = 0, errores = 0, matesPerdidos = 0;
    for (var k in J.analisis) {
      var a = J.analisis[k];
      n++; suma += a.perdida;
      if (a.calidad === 'grave') graves++;
      if (a.calidad === 'error') errores++;
      if (a.vMejor > MATE - 100 && a.calidad !== 'mejor' && a.calidad !== 'buena') matesPerdidos++;
    }
    var acpl = n ? suma / n : 0;
    return { n: n, acpl: Math.round(acpl), precision: n ? precisionDe(acpl) : 0, graves: graves, errores: errores, matesPerdidos: matesPerdidos };
  }

  function registrarHistorial() {
    if (!J || J.modo === 'ejercicio' || J.modo === 'diario' || J.modo === 'apertura') return;
    var e = J.fin || {};
    var res = 'tablas';
    if (e.ganador) res = J.modo === 'dos' ? (e.ganador === 'w' ? 'blancas' : 'negras') : (e.ganador === J.colorJugador ? 'gana' : 'pierde');
    if (e.tipo === 'abandono') res = 'pierde';
    if (e.tipo === 'evaluacion') res = 'evaluacion';
    var r = J.evaluar ? resumenPrecision() : { n: 0 };
    D.historial.unshift({
      fecha: Date.now(), modo: J.modo, titulo: J.titulo, nivel: J.nivel, color: J.colorJugador, resultado: res, motivo: e.texto || '',
      jugadas: J.jugadas.map(function (j) { return j.san; }).join(' '), precision: r.n ? r.precision : null, graves: r.n ? r.graves : null,
      pistas: J.pistasUsadas, deshechas: J.deshechas
    });
    if (D.historial.length > 300) D.historial.length = 300;
  }

  function revancha() {
    cerrarModal();
    if (!J) return;
    if (J.modo === 'reto') { iniciarReto(J.peldano); return; }
    if (J.modo === 'practica') { iniciarPractica(J.peldano); return; }
    if (J.modo === 'diagnostico') { diagnostico(); return; }
    var color = J.colorJugador ? (J.colorJugador === 'w' ? 'b' : 'w') : null;
    iniciarPartida({ modo: J.modo, nivel: J.nivel, color: color, reloj: J.reloj ? J.reloj.inicial : 0, titulo: J.titulo });
  }

  // ===================== Pista y deshacer =====================
  function pista() {
    if (!puedeMover()) return;
    J.pensando = true; pintarJuego();
    setTimeout(function () {
      var r = M.mejor(J.pos, 4, 1500);
      J.pensando = false;
      if (!r) return;
      J.pistasUsadas++;
      J.pistas = [r.m.de, r.m.a];
      var f = M.frase(J.pos, r.m);
      entrenador('info', '💡 Pista: <b>' + esc(f) + '</b>');
      hablar('Pista: ' + f);
      pintarJuego();
    }, 60);
  }

  function deshacer() {
    if (!J || J.pensando || J.modo === 'diagnostico' || J.modo === 'reto') return;
    var quitar = 0;
    if (J.modo === 'dos') quitar = 1;
    else {
      // volver hasta que sea el turno del jugador, quitando su última jugada
      var n = J.jugadas.length;
      if (n === 0) return;
      quitar = J.jugadas[n - 1].color === J.colorJugador ? 1 : 2;
      if (quitar > n) quitar = n;
      if (J.jugadas[n - quitar].color !== J.colorJugador) return;
    }
    if (J.jugadas.length < quitar || quitar === 0) return;
    var nuevas = J.jugadas.slice(0, J.jugadas.length - quitar).map(function (x) { return x.u; });
    var r = reconstruir(J.fenInicial, nuevas);
    J.pos = r.pos; J.jugadas = r.lista;
    for (var k in J.analisis) if (+k >= J.jugadas.length) delete J.analisis[k];
    J.fin = null; J.selec = -1; J.pistas = []; J.deshechas++;
    $('entrenador').style.display = 'none';
    var an = J._ultimoAnalisis;
    if (an && an.idx === J.jugadas.length && an.a.calidad !== 'mejor' && an.a.calidad !== 'buena') {
      J.pistas = [an.a.mejor.de, an.a.mejor.a];
      setTimeout(function () {
        entrenador('info', '✅ Prueba la mejor jugada (marcada): <b>' + esc(an.a.mejorFrase) + '</b>' +
          (an.a.objetivo && an.a.objetivo.length ? '<br>🎯 ' + an.a.objetivo.map(esc).join(' ') : ''));
      }, 0);
    }
    $('jugada-grande').textContent = '↩ Jugada deshecha';
    iniciarReloj();
    pintarJuego();
    guardarActual();
  }

  // ===================== Reloj =====================
  function iniciarReloj() {
    detenerReloj();
    if (!J || !J.reloj) return;
    var ultimo = Date.now();
    relojTimer = setInterval(function () {
      var ahora = Date.now(), d = ahora - ultimo; ultimo = ahora;
      if (!J || J.fin || !J.reloj || document.hidden || pantallaActual !== 'juego') return;
      if (J.jugadas.length === 0 && J.modo === 'dos') return; // empieza al primer movimiento
      var c = J.pos.turno;
      J.reloj[c] -= d;
      if (J.reloj[c] <= 0) {
        J.reloj[c] = 0;
        terminarPartida({ fin: true, tipo: 'tiempo', ganador: c === 'w' ? 'b' : 'w', texto: 'Se acabó el tiempo de las ' + (c === 'w' ? 'blancas' : 'negras') });
        return;
      }
      $('info-arriba').innerHTML = cajaJugador(abajo() === 'b' !== girado ? 'w' : 'b');
      $('info-abajo').innerHTML = cajaJugador(abajo() === 'b' !== girado ? 'b' : 'w');
    }, 250);
  }
  function detenerReloj() { if (relojTimer) clearInterval(relojTimer); relojTimer = null; }

  // ===================== Menú del juego =====================
  function menuJuego() {
    if (!J) return;
    var h = '<h3>Opciones</h3>';
    if (!J.fin && J.modo !== 'ejercicio' && J.modo !== 'diario') h += '<button class="boton" onclick="App.rendirse()">🏳 Rendirme</button>';
    if (J.modo === 'compu' || J.modo === 'practica') h += '<button class="boton" onclick="App.alternar(\'entrenador\')">🎓 Entrenador: ' + (J.entrenador ? 'ACTIVADO' : 'apagado') + '</button>';
    h += '<button class="boton" onclick="App.alternar(\'voz\')">🔊 Voz: ' + (D.ajustes.voz ? 'ACTIVADA' : 'apagada') + '</button>';
    h += '<button class="boton" onclick="App.girar();App.cerrarModal()">🔄 Girar tablero</button>';
    if (J.modo === 'dos') h += '<button class="boton" onclick="App.alternar(\'girar\')">↕ Girar solo en cada turno: ' + (D.ajustes.girar ? 'SÍ' : 'no') + '</button>';
    h += '<button class="boton centro" onclick="App.cerrarModal()">Cerrar</button>';
    modal(h);
  }
  function alternar(k) {
    if (k === 'entrenador') { J.entrenador = !J.entrenador; D.ajustes.entrenador = J.entrenador; }
    else D.ajustes[k] = !D.ajustes[k];
    guardar(); menuJuego(); pintarJuego();
  }
  function rendirse() {
    cerrarModal();
    if (!J || J.fin) return;
    if (J.modo === 'diagnostico') { terminarDiagnostico(); return; }
    var c = J.modo === 'dos' ? J.pos.turno : J.colorJugador;
    terminarPartida({ fin: true, tipo: 'abandono', ganador: c === 'w' ? 'b' : 'w', texto: (J.modo === 'dos' ? 'Se rindieron las ' + (c === 'w' ? 'blancas' : 'negras') : 'Te rendiste') });
  }
  function salirJuego() {
    detenerReloj();
    if (J && J.ej) { ir(J.modo === 'diario' ? 'inicio' : 'escalera'); J = null; return; }
    if (J && J.ap) { J = null; ir('aperturas'); return; }
    if (J && !J.fin) { guardarActual(); aviso('Partida guardada. Puedes continuarla desde el inicio.'); }
    J = null;
    ir('inicio');
  }

  // ===================== EVALUACIÓN DE NIVEL (diagnóstico) =====================
  function diagnostico() {
    var h = '<h2>🎯 Evaluación de nivel</h2>' +
      '<p>Vas a jugar con <b>blancas</b> contra la computadora en nivel <b>Aficionado</b>.</p>' +
      '<p>Juega con calma y lo mejor que puedas. Yo analizo <b>cada jugada</b>: si regalas piezas, si ves los mates, si aprovechas las capturas…</p>' +
      '<p>Al final te digo tu <b>precisión</b> y en qué <b>peldaño de la escalera</b> empiezas.</p>' +
      '<p class="tenue">Mínimo 10 jugadas. La evaluación termina sola en la jugada 25 o cuando acabe la partida.</p>' +
      '<button class="boton principal centro" onclick="App.empezarDiagnostico()">Empezar evaluación ▶</button>' +
      '<button class="boton centro" onclick="App.cerrarModal()">Ahora no</button>';
    modal(h);
  }
  function empezarDiagnostico() {
    cerrarModal();
    iniciarPartida({ modo: 'diagnostico', nivel: 4, color: 'w', reloj: 0, titulo: 'Evaluación de nivel' });
    guardar();
  }
  function terminarDiagnostico() {
    if (!J || J.modo !== 'diagnostico') return;
    if (!J.fin) {
      J.fin = { fin: true, tipo: 'evaluacion', ganador: null, texto: 'Evaluación terminada' };
      registrarHistorial();
      D.actual = null;
    }
    calcularDiagnostico();
    verDiagnostico();
  }

  function calcularDiagnostico() {
    var r = resumenPrecision();
    var mias = jugadasDelJugador();
    var p;
    var a = r.acpl;
    if (!r.n) p = 1;
    else if (a >= 120) p = 1; else if (a >= 90) p = 2; else if (a >= 70) p = 3; else if (a >= 55) p = 4;
    else if (a >= 45) p = 5; else if (a >= 35) p = 6; else if (a >= 28) p = 7; else if (a >= 22) p = 8; else if (a >= 16) p = 9; else p = 10;
    if (mias < 15) p = Math.min(p, 8);
    var notas = [], fuertes = [];
    if (r.n && r.graves / r.n > 0.25) p = Math.min(p, 3);
    if (r.matesPerdidos > 0) { p = Math.min(p, 4); notas.push('No viste ' + r.matesPerdidos + (r.matesPerdidos === 1 ? ' jaque mate que tenías.' : ' jaques mate que tenías.')); }
    if (r.graves >= 2) { p = Math.min(p, 5); notas.push('Dejaste piezas sin defensa o regalaste material ' + r.graves + ' veces.'); }
    else if (r.graves === 1) notas.push('Tuviste 1 error grave (perdiste material importante).');
    var e = J.fin || {};
    var gano = e.ganador && e.ganador === J.colorJugador;
    var perdioRapido = e.ganador && e.ganador !== J.colorJugador && mias < 12;
    if (perdioRapido) { p = Math.min(p, 2); notas.push('La partida terminó muy rápido con mate en contra.'); }
    if (gano) { p = Math.min(11, p + 1); fuertes.push('¡Le ganaste a la computadora!'); }
    if (r.n && r.graves === 0) fuertes.push('No regalaste piezas importantes.');
    if (r.precision >= 70) fuertes.push('Buena precisión en tus jugadas.');
    if (r.errores >= 3) notas.push('Hiciste ' + r.errores + ' jugadas que perdían algo de ventaja: revisa siempre las amenazas del rival.');
    if (!notas.length) notas.push('Sigue practicando tácticas para afinar aún más.');
    var dg = {
      fecha: Date.now(), acpl: r.acpl, precision: r.precision, graves: r.graves, errores: r.errores, matesPerdidos: r.matesPerdidos,
      jugadas: mias, resultado: gano ? 'gana' : (e.ganador ? 'pierde' : 'sin terminar'), peldano: p, notas: notas, fuertes: fuertes
    };
    D.perfil.diagnostico = dg;
    D.perfil.historialDiag.push({ fecha: dg.fecha, precision: dg.precision, peldano: p });
    if (p > D.perfil.peldano) D.perfil.peldano = p;
    for (var i = 1; i < p; i++) {
      var k = String(i);
      if (!D.escalera[k]) D.escalera[k] = {};
      if (!D.escalera[k].aprobado) { D.escalera[k].aprobado = true; D.escalera[k].porEvaluacion = true; }
    }
    J._diagListo = true;
    guardar();
  }

  function verDiagnostico() {
    if (J && J.modo === 'diagnostico' && !J._diagListo) calcularDiagnostico();
    var dg = D.perfil.diagnostico;
    if (!dg) return;
    var pel = peldanoPorId(Math.min(dg.peldano, E.length));
    var h = '<h2>🎯 Tu resultado</h2>' +
      '<div class="tenue">Empiezas en</div><div class="grande">Peldaño ' + dg.peldano + '</div><h3>' + esc(pel.titulo) + '</h3>' +
      '<div class="dato"><span>Precisión</span><b>' + dg.precision + ' %</b></div>' +
      '<div class="barra-prog"><div style="width:' + dg.precision + '%"></div></div>' +
      '<div class="dato"><span>Jugadas analizadas</span><b>' + dg.jugadas + '</b></div>' +
      '<div class="dato"><span>Errores graves</span><b>' + dg.graves + '</b></div>' +
      '<div class="dato"><span>Errores</span><b>' + dg.errores + '</b></div>' +
      '<div class="dato"><span>Pérdida promedio</span><b>' + (dg.acpl / 100).toFixed(1) + ' peones por jugada</b></div>';
    if (dg.fuertes.length) h += '<h3 style="color:var(--verde)">👍 Lo que haces bien</h3><p>' + dg.fuertes.map(esc).join('<br>') + '</p>';
    h += '<h3 style="color:#FFA36B">📌 Lo que vamos a mejorar</h3><p>' + dg.notas.map(esc).join('<br>') + '</p>';
    if (dg.peldano > 1) h += '<p class="tenue">Los peldaños 1 a ' + (dg.peldano - 1) + ' quedan aprobados, pero puedes repasarlos cuando quieras.</p>';
    h += '<button class="boton principal centro" onclick="App.abrirPeldano(' + Math.min(dg.peldano, E.length) + ')">Ir al peldaño ' + dg.peldano + ' ▶</button>' +
      '<button class="boton centro" onclick="App.ir(\'inicio\')">🏠 Inicio</button>';
    if (J && J.modo === 'diagnostico') { pintarJuego(); }
    hablar('Tu resultado: peldaño ' + dg.peldano + ', ' + pel.titulo + '. Precisión ' + dg.precision + ' por ciento.');
    modal(h);
  }

  // ===================== ESCALERA =====================
  function estadoPeldano(p) {
    var e = D.escalera[String(p.id)] || {};
    if (e.aprobado) return 'hecho';
    if (p.id === D.perfil.peldano) return 'actual';
    if (p.id < D.perfil.peldano) return 'abierto';
    return 'bloq';
  }
  function pintarEscalera() {
    var h = '';
    if (!D.perfil.diagnostico) h += '<button class="boton principal" onclick="App.diagnostico()">🎯 Evaluar mi nivel primero<span class="sub">Para empezar en el peldaño que te corresponde</span></button>';
    var hechos = 0;
    E.forEach(function (p) { if ((D.escalera[String(p.id)] || {}).aprobado) hechos++; });
    h += '<div class="tarjeta"><div class="dato" style="border:none"><span>Avance</span><b>' + hechos + ' de ' + E.length + ' peldaños</b></div>' +
      '<div class="barra-prog"><div style="width:' + Math.round(100 * hechos / E.length) + '%"></div></div></div>';
    for (var i = E.length - 1; i >= 0; i--) {
      var p = E[i], est = estadoPeldano(p), d = D.escalera[String(p.id)] || {};
      var sub = '';
      if (est === 'hecho') sub = d.porEvaluacion && !d.mejor ? '✔ Aprobado por la evaluación' : '✔ Aprobado' + (d.mejor !== undefined ? ' · mejor: ' + d.mejor + ' %' : '');
      else if (est === 'actual') sub = '👉 Aquí estás';
      else if (est === 'abierto') sub = 'Disponible';
      else sub = '🔒 Aprueba el peldaño anterior';
      if (p.reto) sub += ' · Reto: ganar al nivel ' + p.reto;
      else sub += ' · ' + p.ejercicios.length + ' ejercicios';
      h += '<div class="peldano ' + est + '" onclick="App.abrirPeldano(' + p.id + ')"><div class="num">' + (est === 'hecho' ? '✔' : p.id) + '</div><div><div class="nom">' + esc(p.titulo) + '</div><div class="est">' + sub + '</div></div></div>';
    }
    $('escalera-cuerpo').innerHTML = h;
  }

  var L = { p: null, pag: 0 };
  function abrirPeldano(id) {
    var p = peldanoPorId(id);
    if (!p) return;
    if (estadoPeldano(p) === 'bloq') { aviso('🔒 Primero aprueba el peldaño ' + (id - 1)); return; }
    L = { p: p, pag: 0 };
    ir('leccion');
    pintarLeccion();
  }
  function pintarLeccion() {
    var p = L.p, pg = p.leccion[L.pag];
    $('leccion-titulo').textContent = 'Peldaño ' + p.id + ': ' + p.titulo;
    var h = '<div class="tenue">Lección · página ' + (L.pag + 1) + ' de ' + p.leccion.length + '</div><div class="tarjeta" style="font-size:21px;line-height:1.5">' + esc(pg.t) + '</div>';
    if (pg.fen) h += '<div id="caja-leccion" class="marco"><div id="tablero-leccion" class="tabla"></div></div>';
    h += '<div class="fila">';
    if (L.pag > 0) h += '<button class="boton chico" onclick="App.pagina(-1)">◀ Anterior</button>';
    if (L.pag < p.leccion.length - 1) h += '<button class="boton chico principal" onclick="App.pagina(1)">Siguiente ▶</button>';
    h += '</div>';
    if (L.pag === p.leccion.length - 1 || true) {
      if (p.reto) h += '<button class="boton principal" onclick="App.iniciarReto(' + p.id + ')">🏆 Jugar el reto<span class="sub">Gana al nivel ' + nombreNivel(p.reto) + '</span></button>';
      else {
        h += '<button class="boton ' + (L.pag === p.leccion.length - 1 ? 'principal' : '') + '" onclick="App.practicar(' + p.id + ')">✏ Hacer los ejercicios<span class="sub">' + p.ejercicios.length + ' ejercicios · apruebas con 70 %</span></button>';
        h += '<button class="boton" onclick="App.iniciarPractica(' + p.id + ')">🤖 Partida de práctica<span class="sub">Contra nivel ' + nombreNivel(p.nivel) + ', con entrenador</span></button>';
      }
    }
    if (p.id === 9) h += '<button class="boton principal" onclick="App.ir(\'aperturas\')">📖 Aperturas según el rival<span class="sub">Qué jugar contra cada apertura del rival</span></button>';
    var d = D.escalera[String(p.id)];
    if (d && d.ultimo !== undefined) h += '<p class="tenue">Último intento: ' + d.ultimo + ' % · Mejor: ' + d.mejor + ' %</p>';
    $('leccion-cuerpo').innerHTML = h;
    if (pg.fen) {
      var pos = M.desdeFEN(pg.fen);
      var marcas = (pg.marcas || []).map(M.casilla), destinos = [];
      if (pg.mover) {
        var s = M.casilla(pg.mover);
        pos.turno = M.colorDe(pos.b[s]) || 'w';
        M.legales(pos).forEach(function (m) { if (m.de === s) destinos.push(m.a); });
        marcas.push(s);
      }
      pintarTablero($('tablero-leccion'), pos, { flip: false, marcas: marcas, destinos: destinos });
    }
  }
  function pagina(d) { L.pag = Math.max(0, Math.min(L.p.leccion.length - 1, L.pag + d)); pintarLeccion(); window.scrollTo(0, 0); }

  function aprobarPeldano(id, como) {
    var k = String(id);
    if (!D.escalera[k]) D.escalera[k] = {};
    D.escalera[k].aprobado = true;
    D.escalera[k].fecha = Date.now();
    if (como === 'reto') D.escalera[k].mejor = 100;
    if (D.perfil.peldano < id + 1) D.perfil.peldano = id + 1;
    guardar();
  }

  function iniciarReto(id) {
    var p = peldanoPorId(id);
    iniciarPartida({ modo: 'reto', nivel: p.reto, color: 'w', reloj: 0, titulo: 'Reto peldaño ' + id, peldano: id });
  }
  function iniciarPractica(id) {
    var p = peldanoPorId(id);
    iniciarPartida({ modo: 'practica', nivel: p.nivel || 3, color: Math.random() < 0.5 ? 'w' : 'b', reloj: 0, titulo: 'Práctica peldaño ' + id, peldano: id });
  }

  // ===================== EJERCICIOS =====================
  function practicar(id) {
    var p = peldanoPorId(id);
    J = {
      modo: 'ejercicio', titulo: 'Peldaño ' + id + ': ejercicios', fenInicial: '', pos: null, jugadas: [], analisis: {}, colorJugador: 'w', nivel: 0,
      reloj: null, fin: null, selec: -1, pistas: [], marcas: [], pensando: false, entrenador: false, evaluar: false, peldano: id,
      ej: { lista: p.ejercicios, idx: 0, aciertos: 0, pid: id }
    };
    girado = false;
    cargarEjercicio();
    entrarJuego();
    mostrarEnunciado();
  }

  function diario() {
    var pool = [];
    E.forEach(function (p) { (p.ejercicios || []).forEach(function (e) { if (e.tipo === 'mate' || e.tipo === 'gana' || e.tipo === 'jaque') pool.push({ e: e, p: p }); }); });
    // mezcla fija para que no salgan en orden
    var dia = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    var idx = (dia * 7919) % pool.length;
    var it = pool[idx];
    J = {
      modo: 'diario', titulo: 'Problema del día', fenInicial: '', pos: null, jugadas: [], analisis: {}, colorJugador: 'w', nivel: 0,
      reloj: null, fin: null, selec: -1, pistas: [], marcas: [], pensando: false, entrenador: false, evaluar: false, peldano: it.p.id,
      ej: { lista: [it.e], idx: 0, aciertos: 0, pid: 0, origen: it.p.titulo }
    };
    girado = false;
    cargarEjercicio();
    entrarJuego();
    mostrarEnunciado();
  }

  function cargarEjercicio() {
    var ej = J.ej, e = ej.lista[ej.idx];
    J.fenInicial = e.fen;
    J.pos = M.desdeFEN(e.fen);
    J.jugadas = []; J.fin = null; J.selec = -1; J.pistas = []; J.marcas = [];
    J.colorJugador = e.color || (e.tipo === 'secuencia' ? 'w' : J.pos.turno);
    ej.estado = 'jugando'; ej.fallo = false; ej.n = e.n || 0; ej.paso = 0; ej.cache = null; ej.movs = 0; ej.pistaNivel = 0; ej.bloqueado = false;
    $('jugada-grande').textContent = '';
    $('entrenador').style.display = 'none';
    if (e.tipo === 'secuencia' && J.colorJugador !== J.pos.turno) setTimeout(jugarGuion, 500);
  }

  function mostrarEnunciado() {
    var ej = J.ej, e = ej.lista[ej.idx];
    var t = J.modo === 'diario' ? '🧩 ' + e.texto : 'Ejercicio ' + (ej.idx + 1) + ' de ' + ej.lista.length + ': ' + e.texto;
    $('enunciado').textContent = t;
    if (e.tipo === 'secuencia') guiaSecuencia();
    if (e.tipo === 'final') entrenador('info', 'Juegas con ' + (J.colorJugador === 'w' ? 'blancas' : 'negras') + '. La computadora defiende lo mejor que puede. Puedes pedir 💡 Pista.');
    hablar(e.texto);
    pintarJuego();
  }

  function guiaSecuencia() {
    var e = J.ej.lista[J.ej.idx];
    var g = e.guia && e.guia[J.ej.paso];
    if (g) entrenador('info', '👉 ' + esc(g));
  }

  function puntuacion(m) {
    var ej = J.ej;
    if (!ej.cache) ej.cache = M.puntuarTodas(J.pos, 3, 5000);
    var u = M.uci(m), v = null;
    ej.cache.forEach(function (x) { if (M.uci(x.m) === u) v = x.v; });
    return { v: v, mejor: ej.cache[0] };
  }

  function jugadaEjercicio(m) {
    var ej = J.ej, e = ej.lista[ej.idx];
    var antes = M.copiar(J.pos);
    var ok = false, motivo = '';
    if (e.tipo === 'jugada') ok = e.acepta.indexOf(M.uci(m)) >= 0;
    else if (e.tipo === 'mate') { ok = M.jugadaDaMateEn(J.pos, m, ej.n); if (!ok) motivo = ej.n === 1 ? 'Esa jugada no da jaque mate: el rey todavía puede escapar o defenderse.' : 'Con esa jugada el rival puede evitar el mate.'; }
    else if (e.tipo === 'gana') { var pu = puntuacion(m); ok = pu.v !== null && pu.v >= pu.mejor.v - 80; }
    else if (e.tipo === 'jaque') {
      var da = M.san(J.pos, m).match(/[+#]$/);
      if (!da) { ok = false; motivo = 'Esa jugada no da jaque. El jaque es cuando atacas directamente al rey.'; }
      else {
        if (!ej.cache) ej.cache = M.puntuarTodas(J.pos, 3, 5000);
        var mejorJ = null, vm = null, u = M.uci(m);
        ej.cache.forEach(function (x) { var s = M.san(J.pos, x.m); if (/[+#]$/.test(s) && mejorJ === null) mejorJ = x.v; if (M.uci(x.m) === u) vm = x.v; });
        ok = vm !== null && vm >= mejorJ - 150;
        if (!ok) motivo = 'Es jaque, pero tu pieza queda donde el rival la puede capturar.';
      }
    }
    else if (e.tipo === 'secuencia') { ok = M.uci(m) === e.jugadas[ej.paso]; if (!ok) motivo = 'En esta apertura se juega otra cosa. ' + ((e.guia && e.guia[ej.paso]) || ''); }
    else if (e.tipo === 'final') ok = true;

    var reg = registrar(m);
    hablar(reg.frase);
    if (!ok) {
      ej.fallo = true; ej.estado = 'mal'; ej.bloqueado = true;
      pintarJuego();
      setTimeout(function () {
        var txt = motivo;
        if (!txt) { try { var a = M.analizarJugada(antes, m, 3); txt = a.problema || 'Esa no es la mejor jugada.'; } catch (x) { txt = 'Esa no es la mejor jugada.'; } }
        if (e.tipo === 'jugada') txt = 'Esa no es. ' + e.texto;
        entrenador('mal', '❌ ' + esc(txt) + '<br><span class="tenue">Inténtalo otra vez.</span>');
        hablar(txt);
        setTimeout(function () {
          if (!J || J.ej !== ej) return;
          J.pos = antes; J.jugadas.pop(); J.selec = -1; ej.bloqueado = false;
          pintarJuego();
        }, 1300);
      }, 30);
      return;
    }
    // correcto
    if (e.tipo === 'jugada' || e.tipo === 'gana' || e.tipo === 'jaque') { ejercicioBien(); return; }
    if (e.tipo === 'mate') {
      if (M.estado(J.pos).tipo === 'mate') { ejercicioBien(); return; }
      ej.n--;
      ej.bloqueado = true;
      entrenador('bien', '✔ ¡Buena! Ahora mira la respuesta del rival…');
      pintarJuego();
      setTimeout(function () {
        var d = M.mejorDefensa(J.pos);
        if (d) { var r = registrar(d); hablar(r.frase); }
        ej.bloqueado = false;
        entrenador('info', 'Ahora da el mate' + (ej.n === 1 ? ' en 1.' : ' en ' + ej.n + '.'));
        pintarJuego();
      }, 900);
      return;
    }
    if (e.tipo === 'secuencia') {
      ej.paso++;
      if (ej.paso >= e.jugadas.length) { ejercicioBien(); return; }
      ej.bloqueado = true; pintarJuego();
      setTimeout(jugarGuion, 700);
      return;
    }
    if (e.tipo === 'final') {
      ej.movs++;
      var est = M.estado(J.pos);
      if (e.meta === 'coronar' && m.corona) { ejercicioBien('¡Coronaste el peón!'); return; }
      if (est.fin) {
        if (est.tipo === 'mate') { ejercicioBien('¡Jaque mate en ' + ej.movs + ' jugadas!'); return; }
        finalFallido(est.tipo === 'ahogado' ? '¡Ahogado! El rey rival no tenía jugadas y no estaba en jaque: son tablas. Deja siempre una casilla libre.' : est.texto);
        return;
      }
      if (ej.movs >= e.limite) { finalFallido('Se acabaron las ' + e.limite + ' jugadas.'); return; }
      ej.bloqueado = true; pintarJuego();
      setTimeout(function () {
        var d = M.mejor(J.pos, 3, 900);
        if (d) { var r = registrar(d.m); hablar(r.frase); }
        ej.bloqueado = false;
        var est2 = M.estado(J.pos);
        if (est2.fin) { finalFallido(est2.texto); return; }
        if (e.meta === 'coronar') {
          var hayPeon = J.pos.b.indexOf(J.colorJugador === 'w' ? 'P' : 'p') >= 0;
          if (!hayPeon) { finalFallido('Te capturaron el peón.'); return; }
        }
        $('enunciado').textContent = e.texto + ' (jugada ' + ej.movs + ' de ' + e.limite + ')';
        pintarJuego();
      }, 300);
    }
  }

  function jugarGuion() {
    if (!J || !J.ej) return;
    var ej = J.ej, e = ej.lista[ej.idx];
    var m = M.buscarJugada(J.pos, e.jugadas[ej.paso]);
    if (m) { var r = registrar(m); hablar(r.frase); }
    ej.paso++;
    ej.bloqueado = false;
    if (ej.paso >= e.jugadas.length) { ejercicioBien(); return; }
    guiaSecuencia();
    pintarJuego();
  }

  function finalFallido(txt) {
    var ej = J.ej;
    ej.fallo = true; ej.estado = 'mal'; ej.bloqueado = true;
    entrenador('mal', '❌ ' + esc(txt) + '<br><span class="tenue">Toca 🔁 para intentarlo otra vez o Saltar.</span>');
    hablar(txt);
    $('botones-juego').innerHTML = '<div class="fila"><button class="boton chico principal" onclick="App.repetirEjercicio()">🔁 Otra vez</button><button class="boton chico" onclick="App.siguienteEjercicio()">Saltar ▶</button></div>';
    pintarTableroSolo();
  }
  function pintarTableroSolo() {
    var guardaB = $('botones-juego').innerHTML;
    pintarJuego();
    $('botones-juego').innerHTML = guardaB;
  }
  function repetirEjercicio() { var f = J.ej.fallo; cargarEjercicio(); J.ej.fallo = f; mostrarEnunciado(); }

  function ejercicioBien(extra) {
    var ej = J.ej;
    if (!ej.fallo) ej.aciertos++;
    ej.estado = 'bien';
    var t = (ej.fallo ? '✔ Correcto (al segundo intento).' : '✔ ¡Correcto!') + (extra ? ' ' + extra : '');
    entrenador('bien', esc(t));
    hablar(t.replace('✔', ''));
    if (J.modo === 'diario') {
      D.diario[hoy()] = D.diario[hoy()] === true ? true : !ej.fallo;
      guardar();
    }
    pintarJuego();
  }

  function pistaEjercicio() {
    var ej = J.ej, e = ej.lista[ej.idx];
    if (ej.bloqueado) return;
    var sol = solucionEjercicio();
    if (!sol) return;
    ej.pistaNivel++;
    if (e.tipo !== 'final') ej.fallo = true;
    if (ej.pistaNivel === 1) { J.marcas = [sol.de]; entrenador('info', '💡 Mueve la pieza marcada en naranja.'); }
    else { J.marcas = []; J.pistas = [sol.de, sol.a]; entrenador('info', '💡 ' + esc(M.frase(J.pos, sol))); }
    pintarJuego();
  }

  function solucionEjercicio() {
    var ej = J.ej, e = ej.lista[ej.idx], pos = J.pos, ls = M.legales(pos), i;
    if (e.tipo === 'jugada') return M.buscarJugada(pos, e.acepta[0]);
    if (e.tipo === 'secuencia') return M.buscarJugada(pos, e.jugadas[ej.paso]);
    if (e.tipo === 'mate') { for (i = 0; i < ls.length; i++) if (M.jugadaDaMateEn(pos, ls[i], ej.n)) return ls[i]; }
    if (e.tipo === 'jaque') {
      if (!ej.cache) ej.cache = M.puntuarTodas(pos, 3, 5000);
      for (i = 0; i < ej.cache.length; i++) if (/[+#]$/.test(M.san(pos, ej.cache[i].m))) return ej.cache[i].m;
    }
    if (e.tipo === 'gana') { if (!ej.cache) ej.cache = M.puntuarTodas(pos, 3, 5000); return ej.cache[0].m; }
    if (e.tipo === 'final') { var r = M.mejor(pos, 5, 1500); return r ? r.m : null; }
    return null;
  }

  function verSolucion() {
    var ej = J.ej;
    if (ej.bloqueado) return;
    var sol = solucionEjercicio();
    if (!sol) return;
    ej.fallo = true;
    var f = M.frase(J.pos, sol);
    J.pistas = [sol.de, sol.a];
    entrenador('info', '👁 La solución es: <b>' + esc(f) + '</b>. Hazla tú en el tablero.');
    hablar('La solución es: ' + f);
    pintarJuego();
  }

  function siguienteEjercicio() {
    var ej = J.ej;
    if (ej.estado !== 'bien' && ej.estado !== 'resuelto') ej.fallo = true;
    ej.idx++;
    if (ej.idx >= ej.lista.length) { terminarEjercicios(); return; }
    cargarEjercicio();
    mostrarEnunciado();
  }

  function terminarEjercicios() {
    var ej = J.ej;
    if (J.modo === 'diario') {
      var bien = D.diario[hoy()] === true;
      modal('<h2>🧩 Problema del día</h2><p>' + (bien ? '✔ ¡Resuelto! Racha: <b>' + racha() + ' días</b>.' : 'Hoy costó. ¡Mañana hay otro!') + '</p>' +
        '<p class="tenue">Este problema es del peldaño: ' + esc(ej.origen) + '</p><button class="boton principal centro" onclick="App.ir(\'inicio\')">🏠 Inicio</button>');
      return;
    }
    var pct = Math.round(100 * ej.aciertos / ej.lista.length);
    var k = String(ej.pid);
    if (!D.escalera[k]) D.escalera[k] = {};
    var d = D.escalera[k];
    d.ultimo = pct; d.mejor = Math.max(d.mejor || 0, pct);
    var aprobo = pct >= 70;
    var p = peldanoPorId(ej.pid);
    if (aprobo) aprobarPeldano(ej.pid, 'ejercicios'); else guardar();
    var h = '<h2>' + (aprobo ? '🎉 ¡Peldaño aprobado!' : 'Casi…') + '</h2><div class="grande">' + ej.aciertos + ' / ' + ej.lista.length + '</div>' +
      '<p>Acertaste al primer intento el <b>' + pct + ' %</b> de los ejercicios.' + (aprobo ? '' : ' Necesitas 70 % para subir.') + '</p>';
    if (aprobo) {
      var sig = peldanoPorId(ej.pid + 1);
      if (sig) h += '<button class="boton principal" onclick="App.abrirPeldano(' + sig.id + ')">Subir al peldaño ' + sig.id + ' ▶<span class="sub">' + esc(sig.titulo) + '</span></button>';
    } else h += '<button class="boton principal centro" onclick="App.practicar(' + ej.pid + ')">🔁 Repetir ejercicios</button>';
    h += '<button class="boton" onclick="App.iniciarPractica(' + ej.pid + ')">🤖 Partida de práctica<span class="sub">Contra nivel ' + nombreNivel(p.nivel) + '</span></button>' +
      '<button class="boton centro" onclick="App.ir(\'escalera\')">🪜 Volver a la escalera</button>';
    hablar(aprobo ? 'Peldaño aprobado' : 'Necesitas setenta por ciento para subir');
    modal(h);
  }


  // ===================== APERTURAS SEGÚN EL RIVAL =====================
  function lineaPorId(id) { for (var i = 0; i < AP.lineas.length; i++) if (AP.lineas[i].id === id) return AP.lineas[i]; return null; }

  // Texto de la línea en notación, con tus jugadas resaltadas
  function textoLinea(l) {
    var p = M.desdeFEN(M.INICIAL), t = '';
    l.jugadas.forEach(function (j, i) {
      var m = M.buscarJugada(p, j[0]);
      if (!m) return;
      if (i % 2 === 0) t += (i / 2 + 1) + '. ';
      var s = esc(M.san(p, m));
      t += (p.turno === l.color ? '<span class="tu">' + s + '</span>' : s) + ' ';
      M.jugar(p, m);
    });
    return t;
  }

  function pintarAperturas() {
    var h = '<div class="tarjeta"><h3>Principios de toda apertura</h3><p style="margin:4px 0">' +
      AP.principios.map(function (x, i) { return (i + 1) + '. ' + esc(x); }).join('<br>') + '</p></div>' +
      '<div class="tarjeta tenue" style="font-size:17px">Tu plan: con <b style="color:#fff">blancas</b> juegas siempre el <b style="color:#fff">Sistema Londres</b> (se arma casi igual contra todo). ' +
      'Con <b style="color:#fff">negras</b> respondes según lo que juegue el rival. Tus jugadas salen en <b style="color:var(--acento)">amarillo</b>.</div>' +
      '<div class="fila"><button class="boton chico principal" onclick="App.apAzar(\'w\')">🎲 Practicar con blancas</button><button class="boton chico principal" onclick="App.apAzar(\'b\')">🎲 Practicar con negras</button></div>' +
      '<button class="boton chico centro" onclick="App.chuleta()">📋 Ver la chuleta completa</button>';
    var grupo = '';
    AP.lineas.forEach(function (l) {
      if (l.grupo !== grupo) { grupo = l.grupo; h += '<h2>' + esc(grupo) + '</h2>'; }
      var d = D.aperturas[l.id] || {};
      var est = d.perfectas >= 2 ? '✔ Dominada' : d.perfectas === 1 ? '◐ Una vez sin errores' : d.veces ? 'Practicada ' + d.veces + ' veces' : 'Nueva';
      h += '<div class="peldano ' + (d.perfectas >= 2 ? 'hecho' : '') + '" onclick="App.abrirLinea(\'' + l.id + '\')"><div class="num">' + (d.perfectas >= 2 ? '✔' : (l.color === 'w' ? '⚪' : '⚫')) + '</div><div><div class="nom">' + esc(l.nombre) + '</div><div class="est">' + est + '</div></div></div>';
    });
    $('aperturas-cuerpo').innerHTML = h;
  }

  function abrirLinea(id) {
    var l = lineaPorId(id);
    modal('<h3>' + esc(l.nombre) + '</h3><p class="tenue">' + esc(l.grupo) + '</p><p class="linea-ap" style="line-height:1.8">' + textoLinea(l) + '</p>' +
      '<button class="boton principal" onclick="App.iniciarApertura(\'' + id + '\',\'aprender\')">👀 Aprender<span class="sub">Te marco cada jugada y te explico por qué</span></button>' +
      '<button class="boton" onclick="App.iniciarApertura(\'' + id + '\',\'practicar\')">✏ Practicar<span class="sub">La haces tú solo; si te equivocas te corrijo</span></button>' +
      '<button class="boton centro" onclick="App.cerrarModal()">Cerrar</button>');
  }

  function chuleta() {
    var h = '<h2>📋 Chuleta de aperturas</h2><p class="tenue">Tus jugadas en amarillo.</p>', grupo = '';
    AP.lineas.forEach(function (l) {
      if (l.grupo !== grupo) { grupo = l.grupo; h += '<h3 style="color:var(--acento)">' + esc(grupo) + '</h3>'; }
      h += '<div class="tarjeta linea-ap" style="padding:10px"><b>' + esc(l.nombre) + '</b><br>' + textoLinea(l) + '</div>';
    });
    h += '<button class="boton centro" onclick="App.cerrarModal()">Cerrar</button>';
    modal(h);
  }

  function apAzar(color) {
    var ls = AP.lineas.filter(function (l) { return l.color === color; });
    // más probabilidad para las que aún no domina
    var bolsa = [];
    ls.forEach(function (l) { var d = D.aperturas[l.id] || {}; var peso = d.perfectas >= 2 ? 1 : 3; for (var i = 0; i < peso; i++) bolsa.push(l.id); });
    iniciarApertura(bolsa[Math.floor(Math.random() * bolsa.length)], 'practicar', true);
  }

  function iniciarApertura(id, modo, azar) {
    cerrarModal();
    var l = lineaPorId(id);
    J = {
      modo: 'apertura', titulo: modo === 'aprender' ? 'Aprender apertura' : 'Practicar apertura', fenInicial: M.INICIAL, pos: M.desdeFEN(M.INICIAL),
      jugadas: [], analisis: {}, colorJugador: l.color, nivel: 0, reloj: null, fin: null, selec: -1, pistas: [], marcas: [], pensando: false,
      entrenador: false, evaluar: false, peldano: 0, ej: null,
      ap: { linea: l, modo: modo, paso: 0, errores: 0, bloqueado: false, azar: !!azar }
    };
    girado = false;
    entrarJuego();
    $('enunciado').textContent = azar ? 'Juegas con ' + (l.color === 'w' ? 'BLANCAS' : 'NEGRAS') + ': responde a lo que haga el rival' : l.nombre;
    if (l.color === 'w') siguienteApertura('');
    else { J.ap.bloqueado = true; pintarJuego(); setTimeout(function () { jugadaRivalApertura(''); }, 700); }
  }

  // Muestra qué toca ahora (en modo aprender marca la jugada)
  function siguienteApertura(prefijo) {
    var ap = J.ap, l = ap.linea, j = l.jugadas[ap.paso];
    J.pistas = [];
    var h = prefijo;
    if (ap.modo === 'aprender') {
      var m = M.buscarJugada(J.pos, j[0]);
      J.pistas = [m.de, m.a];
      h += '👉 Ahora juega: <b>' + esc(M.frase(J.pos, m)) + '</b> (marcada en el tablero).';
    } else h += '👉 ¿Qué juegas ahora?';
    entrenador('info', h);
    pintarJuego();
  }

  function jugadaRivalApertura(prefijo) {
    if (!J || !J.ap) return;
    var ap = J.ap, l = ap.linea, j = l.jugadas[ap.paso];
    var m = M.buscarJugada(J.pos, j[0]);
    var r = registrar(m);
    hablar(r.frase);
    ap.paso++;
    ap.bloqueado = false;
    var txt = prefijo + '🤖 Rival: <b>' + esc(r.frase) + '</b>. ' + esc(j[1]) + '<br>';
    if (ap.paso >= l.jugadas.length) { pintarJuego(); finApertura(); return; }
    siguienteApertura(txt);
  }

  function jugadaApertura(m) {
    var ap = J.ap, l = ap.linea, j = l.jugadas[ap.paso];
    var antes = M.copiar(J.pos);
    var esperada = M.buscarJugada(J.pos, j[0]);
    var fraseEsperada = M.frase(J.pos, esperada);
    var r = registrar(m);
    hablar(r.frase);
    if (M.uci(m) !== j[0]) {
      ap.errores++; ap.bloqueado = true; J.pistas = [];
      entrenador('mal', '❌ En tu repertorio aquí se juega <b>' + esc(fraseEsperada) + '</b>. ' + esc(j[1]));
      hablar('Aquí se juega ' + fraseEsperada);
      pintarJuego();
      setTimeout(function () {
        if (!J || J.ap !== ap) return;
        J.pos = antes; J.jugadas.pop(); ap.bloqueado = false;
        J.pistas = [esperada.de, esperada.a];
        pintarJuego();
      }, 1500);
      return;
    }
    ap.paso++;
    var bien = '✔ <b>' + esc(r.frase) + '</b>: ' + esc(j[1]) + '<br>';
    if (ap.paso >= l.jugadas.length) { entrenador('bien', bien); pintarJuego(); finApertura(); return; }
    ap.bloqueado = true; J.pistas = [];
    entrenador('bien', bien);
    pintarJuego();
    setTimeout(function () { jugadaRivalApertura(bien); }, 900);
  }

  function verJugadaApertura() {
    if (!J || !J.ap || J.ap.bloqueado) return;
    var ap = J.ap, j = ap.linea.jugadas[ap.paso];
    var m = M.buscarJugada(J.pos, j[0]);
    ap.errores++;
    J.pistas = [m.de, m.a];
    entrenador('info', '💡 Juega <b>' + esc(M.frase(J.pos, m)) + '</b>. ' + esc(j[1]));
    pintarJuego();
  }

  function finApertura() {
    var ap = J.ap, l = ap.linea;
    var d = D.aperturas[l.id] || { veces: 0, perfectas: 0 };
    d.veces++;
    if (ap.modo === 'practicar' && ap.errores === 0) d.perfectas = (d.perfectas || 0) + 1;
    d.ultima = Date.now();
    D.aperturas[l.id] = d;
    guardar();
    J._finFen = M.aFEN(J.pos);
    var h = '<h2>' + (ap.errores === 0 ? '🎉 ¡Apertura completa sin errores!' : '✔ Apertura completa') + '</h2>' +
      '<p><b>' + esc(l.nombre) + '</b></p>' + (ap.errores ? '<p>Errores: ' + ap.errores + '. Repítela hasta hacerla sin errores.</p>' : '') +
      (d.perfectas >= 2 ? '<p style="color:var(--verde)">✔ Ya la dominas.</p>' : '') +
      '<button class="boton principal" onclick="App.seguirDesdeApertura()">▶ Seguir jugando desde aquí<span class="sub">Contra nivel ' + nombreNivel(nivelRecomendado()) + ', con entrenador</span></button>' +
      '<button class="boton" onclick="App.iniciarApertura(\'' + l.id + '\',\'practicar\')">🔁 Practicar otra vez</button>' +
      (ap.azar ? '<button class="boton" onclick="App.apAzar(\'' + l.color + '\')">🎲 Otra al azar</button>' : '') +
      '<button class="boton centro" onclick="App.ir(\'aperturas\')">📖 Volver a las aperturas</button>';
    hablar(ap.errores === 0 ? 'Apertura completa sin errores' : 'Apertura completa');
    setTimeout(function () { modal(h); }, 900);
  }

  function seguirDesdeApertura() {
    if (!J || !J._finFen) return;
    var color = J.colorJugador, fen = J._finFen;
    cerrarModal();
    iniciarPartida({ modo: 'compu', nivel: nivelRecomendado(), color: color, reloj: 0, fen: fen, titulo: 'Desde la apertura · nivel ' + nombreNivel(nivelRecomendado()) });
  }

  // Consejo de apertura durante una partida normal (si el entrenador está activado)
  function consejoApertura() {
    if (!J || !J.entrenador || J.fin || J.fenInicial !== M.INICIAL || !J.colorJugador) return '';
    if (J.pos.turno !== J.colorJugador || J.jugadas.length > 24) return '';
    var hist = J.jugadas.map(function (x) { return x.u; });
    for (var i = 0; i < AP.lineas.length; i++) {
      var l = AP.lineas[i];
      if (l.color !== J.colorJugador || l.jugadas.length <= hist.length) continue;
      var coincide = true;
      for (var k = 0; k < hist.length; k++) if (l.jugadas[k][0] !== hist[k]) { coincide = false; break; }
      if (!coincide) continue;
      var j = l.jugadas[hist.length];
      var m = M.buscarJugada(J.pos, j[0]);
      if (!m) continue;
      J._enLibro = true;
      return '📖 <b>Tu apertura</b> (' + esc(l.nombre) + '): juega <b>' + esc(M.frase(J.pos, m)) + '</b>. ' + esc(j[1]);
    }
    if (J._enLibro) {
      J._enLibro = false;
      return '📖 El rival salió de tu repertorio. Sigue los principios: <b>centro, desarrolla caballos y alfiles, enroca</b>.';
    }
    return '';
  }

  // ===================== HISTORIAL Y ESTADÍSTICAS =====================
  function pintarHistorial() {
    var hs = D.historial, g = 0, p = 0, t = 0, porNivel = {};
    hs.forEach(function (x) {
      if (x.modo === 'dos' || x.resultado === 'evaluacion') return;
      if (x.resultado === 'gana') g++; else if (x.resultado === 'pierde') p++; else t++;
      if (x.nivel) {
        if (!porNivel[x.nivel]) porNivel[x.nivel] = { g: 0, p: 0, t: 0 };
        porNivel[x.nivel][x.resultado === 'gana' ? 'g' : x.resultado === 'pierde' ? 'p' : 't']++;
      }
    });
    var h = '<div class="tarjeta"><h3>Contra la computadora</h3>' +
      '<div class="dato"><span>Partidas</span><b>' + (g + p + t) + '</b></div>' +
      '<div class="dato"><span class="gana">Ganadas</span><b>' + g + '</b></div>' +
      '<div class="dato"><span class="pierde">Perdidas</span><b>' + p + '</b></div>' +
      '<div class="dato"><span class="tablas">Tablas</span><b>' + t + '</b></div>';
    for (var n = 1; n <= 8; n++) if (porNivel[n]) h += '<div class="dato"><span>Nivel ' + nombreNivel(n) + '</span><b>' + porNivel[n].g + 'G · ' + porNivel[n].p + 'P · ' + porNivel[n].t + 'T</b></div>';
    h += '</div>';
    var precs = hs.filter(function (x) { return x.precision !== null && x.precision !== undefined; }).slice(0, 10).reverse();
    if (precs.length) {
      h += '<div class="tarjeta"><h3>Tu precisión (últimas partidas)</h3>';
      precs.forEach(function (x) { h += '<div style="font-size:16px">' + fechaCorta(x.fecha).slice(0, 5) + ' · ' + x.precision + ' %</div><div class="barra-prog"><div style="width:' + x.precision + '%"></div></div>'; });
      h += '</div>';
    }
    var dg = D.perfil.diagnostico;
    if (dg) h += '<div class="tarjeta"><h3>Última evaluación de nivel</h3><div class="dato"><span>Fecha</span><b>' + fechaCorta(dg.fecha) + '</b></div><div class="dato"><span>Precisión</span><b>' + dg.precision + ' %</b></div><div class="dato"><span>Peldaño asignado</span><b>' + dg.peldano + '</b></div>' +
      '<button class="boton chico centro" onclick="App.verDiagnostico()">Ver detalle</button></div>';
    h += '<div class="tarjeta"><h3>Escalera</h3><div class="dato"><span>Peldaño actual</span><b>' + Math.min(D.perfil.peldano, E.length) + '</b></div><div class="dato"><span>Problemas del día resueltos</span><b>' +
      Object.keys(D.diario).filter(function (k) { return D.diario[k] === true; }).length + '</b></div><div class="dato"><span>Racha actual</span><b>' + racha() + ' días</b></div></div>';
    h += '<h3>Historial de partidas</h3>';
    if (!hs.length) h += '<p class="tenue">Todavía no hay partidas.</p>';
    hs.slice(0, 60).forEach(function (x, i) {
      var res = { gana: '✔ Ganaste', pierde: '✖ Perdiste', tablas: '½ Tablas', blancas: 'Ganan blancas', negras: 'Ganan negras', evaluacion: '🎯 Evaluación' }[x.resultado] || x.resultado;
      var cls = x.resultado === 'gana' ? 'gana' : x.resultado === 'pierde' ? 'pierde' : 'tablas';
      h += '<div class="partida-hist" onclick="App.verPartida(' + i + ')"><div class="res ' + cls + '">' + res + '</div><div>' + esc(x.titulo || '') + '</div><div class="tenue">' + fechaCorta(x.fecha) + ' · ' +
        (x.jugadas ? x.jugadas.split(' ').length : 0) + ' jugadas' + (x.precision !== null && x.precision !== undefined ? ' · precisión ' + x.precision + ' %' : '') + '</div></div>';
    });
    $('historial-cuerpo').innerHTML = h;
  }
  function verPartida(i) {
    var x = D.historial[i];
    if (!x) return;
    var js = (x.jugadas || '').split(' ').filter(Boolean), t = '';
    js.forEach(function (s, k) { if (k % 2 === 0) t += '<b>' + (k / 2 + 1) + '.</b> '; t += esc(s) + ' '; });
    modal('<h3>' + esc(x.titulo || 'Partida') + '</h3><p class="tenue">' + fechaCorta(x.fecha) + ' · ' + esc(x.motivo || '') + '</p><p style="line-height:1.7">' + (t || '—') + '</p>' +
      (x.pistas ? '<p class="tenue">Pistas usadas: ' + x.pistas + ' · Jugadas deshechas: ' + (x.deshechas || 0) + '</p>' : '') +
      '<button class="boton centro" onclick="App.cerrarModal()">Cerrar</button>');
  }

  // ===================== AJUSTES Y RESPALDO =====================
  function pintarAjustes() {
    var a = D.ajustes;
    var ruta = '';
    try { if (window.Android && Android.rutaRespaldo) ruta = Android.rutaRespaldo(); } catch (e) { }
    var h = '<button class="boton" onclick="App.ajuste(\'voz\')">🔊 Decir las jugadas en voz alta: <b>' + (a.voz ? 'SÍ' : 'NO') + '</b></button>' +
      '<button class="boton" onclick="App.elegirVoz()">🗣 Voz del maestro<span class="sub">Elige entre las voces de tu celular, el tono y la velocidad</span></button>' +
      '<button class="boton" onclick="App.ajuste(\'entrenador\')">🎓 Entrenador (explica tus errores): <b>' + (a.entrenador ? 'SÍ' : 'NO') + '</b></button>' +
      '<button class="boton" onclick="App.ajuste(\'girar\')">↕ Dos jugadores: girar el tablero en cada turno: <b>' + (a.girar ? 'SÍ' : 'NO') + '</b></button>' +
      '<button class="boton" onclick="App.ajuste(\'coords\')">🔤 Mostrar letras y números del tablero: <b>' + (a.coords ? 'SÍ' : 'NO') + '</b></button>' +
      '<h2>💾 Respaldo</h2><div class="tarjeta"><p>Todo se guarda solo, también en un archivo que <b>sobrevive si desinstalas la app</b>:</p><p class="tenue" style="word-break:break-all">' + esc(ruta || 'Descargas/AjedrezJAT/respaldo_ajedrez_jat.json') + '</p>' +
      '<p class="tenue">Último guardado: ' + (D.guardado ? fechaCorta(D.guardado) : '—') + '</p></div>' +
      '<h2>🔄 Actualización</h2><button class="boton" onclick="App.buscarActualizacion(true)">🔄 Buscar actualización<span class="sub">Descarga e instala la versión nueva desde la app</span></button>' +
      '<button class="boton" onclick="App.respaldarAhora()">💾 Guardar respaldo ahora</button>' +
      '<button class="boton" onclick="App.recuperar()">📂 Recuperar respaldo<span class="sub">Elige el archivo respaldo_ajedrez_jat.json</span></button>' +
      '<button class="boton" style="background:#5a2230" onclick="App.borrarTodo()">🗑 Empezar de cero</button>' +
      '<p class="tenue" style="text-align:center">Ajedrez JAT ' + esc(version()) + '</p>';
    $('ajustes-cuerpo').innerHTML = h;
  }
  function version() { try { if (window.Android && Android.version) return 'v' + Android.version(); } catch (e) { } return ''; }
  function ajuste(k) { D.ajustes[k] = !D.ajustes[k]; guardar(); pintarAjustes(); }
  function respaldarAhora() {
    guardar();
    var ok = true;
    try { if (window.Android && Android.respaldoOk) ok = Android.respaldoOk(); } catch (e) { }
    aviso(ok ? '✔ Respaldo guardado' : '⚠ No se pudo escribir el archivo de respaldo (revisa permisos)');
    pintarAjustes();
  }
  function recuperar() {
    if (window.Android && Android.elegirRespaldo) Android.elegirRespaldo();
    else aviso('Solo disponible en la app del celular');
  }
  function respaldoElegido(txt) {
    try {
      var d = JSON.parse(txt);
      if (d.app !== 'Ajedrez JAT') throw new Error('no');
      D = completar(d); guardar();
      aviso('✔ Respaldo recuperado');
      ir('inicio');
    } catch (e) { aviso('Ese archivo no es un respaldo de Ajedrez JAT'); }
  }
  function borrarTodo() {
    modal('<h3>¿Empezar de cero?</h3><p>Se borra tu avance en la escalera, la evaluación y el historial. El archivo de respaldo también se reemplaza.</p>' +
      '<div class="fila"><button class="boton chico" style="background:#8a2a3a" onclick="App.confirmarBorrar()">Sí, borrar</button><button class="boton chico" onclick="App.cerrarModal()">Cancelar</button></div>');
  }
  function confirmarBorrar() { D = datosIniciales(); guardar(); ir('inicio'); aviso('Listo: empezaste de cero'); }



  // ===================== VOZ DEL MAESTRO =====================
  var FRASE_PRUEBA = 'Hola Jorge. Buena jugada: el caballo controla el centro.';
  function elegirVoz() {
    if (!(window.Android && Android.vocesDisponibles)) { aviso('Solo disponible en la app del celular'); return; }
    var lista = [];
    try { lista = JSON.parse(Android.vocesDisponibles()); } catch (e) { }
    var a = D.ajustes;
    if (a.tono === undefined) a.tono = 0.85;
    if (a.velocidad === undefined) a.velocidad = 0.95;
    var h = '<h2>🗣 Voz del maestro</h2>';
    h += '<div class="tarjeta"><div class="dato" style="border:none"><span>Tono</span><b id="v-tono">' + tonoTxt(a.tono) + '</b></div>' +
      '<input type="range" min="0.5" max="1.4" step="0.05" value="' + a.tono + '" style="width:100%" oninput="App.vozDeslizar(\'tono\', this.value)" onchange="App.vozProbar()">' +
      '<div class="dato" style="border:none"><span>Velocidad</span><b id="v-vel">' + velTxt(a.velocidad) + '</b></div>' +
      '<input type="range" min="0.6" max="1.4" step="0.05" value="' + a.velocidad + '" style="width:100%" oninput="App.vozDeslizar(\'velocidad\', this.value)" onchange="App.vozProbar()"></div>';
    if (!lista.length) h += '<p>No encontré voces en español todavía. Toca el botón de abajo para instalar voces, o espera unos segundos y vuelve a abrir.</p>';
    else {
      h += '<p class="tenue">Toca ▶ para escuchar cada voz y "Elegir" para quedarte con ella. Las de <b>alta calidad</b> suenan menos robóticas.</p>';
      lista.forEach(function (v, i) {
        var cal = v.calidad >= 400 ? 'alta calidad' : v.calidad >= 300 ? 'buena' : 'normal';
        var extra = v.noInstalada ? ' · hay que descargarla' : v.internet ? ' · usa internet' : '';
        h += '<div class="tarjeta" style="padding:10px;' + (v.actual ? 'outline:3px solid var(--acento)' : '') + '"><div style="font-weight:bold">' + (v.actual ? '✔ ' : '') + 'Voz ' + (i + 1) + ' · ' + esc(v.idioma) + '</div>' +
          '<div class="tenue" style="font-size:15px">' + cal + extra + ' · ' + esc(v.nombre) + '</div>' +
          '<div class="fila"><button class="boton chico" onclick="App.vozProbar(\'' + esc(v.nombre) + '\', false)">▶ Probar</button>' +
          '<button class="boton chico principal" onclick="App.vozProbar(\'' + esc(v.nombre) + '\', true)">Elegir</button></div></div>';
      });
    }
    h += '<button class="boton" onclick="Android.abrirAjustesVoz()">⬇ Descargar voces mejores<span class="sub">Abre los ajustes de voz de Android. Elige "Servicios de voz de Google" → Instalar datos de voz → Español</span></button>' +
      '<button class="boton centro" onclick="App.cerrarModal()">Listo</button>';
    modal(h);
  }
  function tonoTxt(v) { v = +v; return v < 0.8 ? 'grave' : v < 0.95 ? 'algo grave' : v <= 1.05 ? 'normal' : 'agudo'; }
  function velTxt(v) { v = +v; return v < 0.85 ? 'lenta' : v <= 1.05 ? 'normal' : 'rápida'; }
  function vozDeslizar(k, v) {
    D.ajustes[k] = +v;
    var e = $(k === 'tono' ? 'v-tono' : 'v-vel');
    if (e) e.textContent = k === 'tono' ? tonoTxt(v) : velTxt(v);
  }
  var vozProbando = '';
  function vozProbar(nombre, elegir) {
    var a = D.ajustes;
    if (nombre === undefined) nombre = '';
    if (elegir) { a.vozNombre = nombre; }
    guardar();
    // Probar una voz sin elegirla: se escucha, pero luego se vuelve a la elegida
    try { Android.ponerVoz(nombre || a.vozNombre || '', a.tono, a.velocidad, FRASE_PRUEBA); } catch (e) { }
    if (nombre && !elegir) {
      clearTimeout(vozProbando);
      vozProbando = setTimeout(function () { try { Android.ponerVoz(a.vozNombre || '', a.tono, a.velocidad, ''); } catch (e) { } }, 6000);
    }
    if (elegir) { aviso('✔ Voz elegida'); setTimeout(elegirVoz, 300); }
  }

  // ===================== ACTUALIZADOR =====================
  var actManual = false;
  function buscarActualizacion(manual) {
    actManual = !!manual;
    if (!(window.Android && Android.buscarActualizacion)) { if (manual) aviso('Solo disponible en la app del celular'); return; }
    if (manual) aviso('Buscando actualización…');
    D.revisionActualizacion = hoy(); guardar();
    try { Android.buscarActualizacion(); } catch (e) { }
  }
  function resultadoActualizacion(r) {
    if (r.error) { if (actManual) aviso('No se pudo revisar: ' + r.error); return; }
    if (r.ultimo > r.actual) {
      modal('<h2>🔄 Hay una versión nueva</h2><p>Tienes la <b>v1.0.' + r.actual + '</b> y ya salió la <b>v1.0.' + r.ultimo + '</b>.</p>' +
        '<p class="tenue">Tu avance no se pierde: queda guardado y también en el respaldo.</p>' +
        '<button class="boton principal centro" onclick="App.actualizar()">Actualizar ahora</button><button class="boton centro" onclick="App.cerrarModal()">Más tarde</button>');
    } else if (actManual) aviso('✔ Ya tienes la última versión (v1.0.' + r.actual + ')');
  }
  function actualizar() {
    guardar();
    modal('<h2>🔄 Descargando…</h2><div class="barra-prog" style="height:22px"><div id="act-barra" style="width:0%"></div></div><p id="act-texto" style="text-align:center;font-size:22px;font-weight:bold">0 %</p>');
    try { Android.descargarActualizacion(); } catch (e) { errorActualizacion('no disponible'); }
  }
  function progresoActualizacion(p) {
    var b = $('act-barra'), t = $('act-texto');
    if (b) b.style.width = p + '%';
    if (t) t.innerHTML = p >= 100 ? 'Descargado ✔<br><span class="tenue" style="font-size:18px">Ahora toca <b>Actualizar</b> o <b>Instalar</b> en la ventana de Android.</span>' : p + ' %';
  }
  function permisoInstalar() {
    modal('<h2>Falta un permiso (solo la primera vez)</h2><p>En la pantalla que se abre, activa <b>"Permitir desde esta fuente"</b> para Ajedrez JAT y regresa con la flecha <b>←</b>. La instalación sigue sola.</p>' +
      '<button class="boton centro" onclick="App.cerrarModal()">Entendido</button>');
  }
  function errorActualizacion(msg) {
    modal('<h2>No se pudo actualizar</h2><p>' + esc(msg) + '</p><button class="boton principal centro" onclick="App.actualizar()">Intentar otra vez</button><button class="boton centro" onclick="App.cerrarModal()">Cerrar</button>');
  }

  // Botón "atrás" de Android
  function atras() {
    if ($('modal').classList.contains('activa')) { cerrarModal(); return 'true'; }
    if (pantallaActual === 'juego') { salirJuego(); return 'true'; }
    if (pantallaActual === 'leccion') { ir('escalera'); return 'true'; }
    if (pantallaActual !== 'inicio') { ir('inicio'); return 'true'; }
    return 'false';
  }

  window.addEventListener('resize', function () { if (pantallaActual === 'juego' && J) pintarJuego(); });
  $('modal').addEventListener('click', function (ev) { if (ev.target === $('modal')) cerrarModal(); });

  window.App = {
    ir: ir, pantallaNueva: pantallaNueva, opc: opc, empezarNueva: empezarNueva, continuar: continuar, tocar: tocar, coronar: coronar,
    cerrarModal: cerrarModal, pista: pista, deshacer: deshacer, girar: girar, menuJuego: menuJuego, alternar: alternar, rendirse: rendirse,
    salirJuego: salirJuego, revancha: revancha, diagnostico: diagnostico, empezarDiagnostico: empezarDiagnostico, terminarDiagnostico: terminarDiagnostico,
    verDiagnostico: verDiagnostico, abrirPeldano: abrirPeldano, pagina: pagina, practicar: practicar, iniciarReto: iniciarReto, iniciarPractica: iniciarPractica,
    siguienteEjercicio: siguienteEjercicio, pistaEjercicio: pistaEjercicio, verSolucion: verSolucion, repetirEjercicio: repetirEjercicio, diario: diario,
    verPartida: verPartida, ajuste: ajuste, respaldarAhora: respaldarAhora, recuperar: recuperar, respaldoElegido: respaldoElegido,
    buscarActualizacion: buscarActualizacion, resultadoActualizacion: resultadoActualizacion, actualizar: actualizar,
    progresoActualizacion: progresoActualizacion, permisoInstalar: permisoInstalar, errorActualizacion: errorActualizacion,
    hablando: hablando, pestana: pestana, elegirVoz: elegirVoz, vozDeslizar: vozDeslizar, vozProbar: vozProbar,
    borrarTodo: borrarTodo, abrirLinea: abrirLinea, chuleta: chuleta, apAzar: apAzar, iniciarApertura: iniciarApertura,
    verJugadaApertura: verJugadaApertura, seguirDesdeApertura: seguirDesdeApertura, confirmarBorrar: confirmarBorrar, atras: atras,
    _estado: function () { return { J: J, D: D }; }
  };

  cargar();
  ir('inicio');
  setTimeout(function () { try { if (window.Android && Android.ponerVoz && D.ajustes.vozNombre) Android.ponerVoz(D.ajustes.vozNombre, D.ajustes.tono || 0.85, D.ajustes.velocidad || 0.95, ''); } catch (e) { } }, 2500);
  // Revisar actualización una vez al día, sin molestar si no hay
  if (D.revisionActualizacion !== hoy()) setTimeout(function () { buscarActualizacion(false); }, 1500);
})();

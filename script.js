// script.js: interactividad del portafolio
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var raiz = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(pointer: fine)').matches;
  var CORREO = 'juan.sena.0164@gmail.com';

  // 1. Tema claro / oscuro, recordado
  var guardado = localStorage.getItem('tema');
  if (guardado) raiz.setAttribute('data-theme', guardado);
  var btnTema = $('#tema');
  btnTema.textContent = raiz.getAttribute('data-theme') === 'light' ? '☀' : '☾';
  btnTema.addEventListener('click', function () {
    var claro = raiz.getAttribute('data-theme') !== 'light';
    raiz.setAttribute('data-theme', claro ? 'light' : 'dark');
    localStorage.setItem('tema', claro ? 'light' : 'dark');
    btnTema.textContent = claro ? '☀' : '☾';
  });

  // 2. Menú del celular
  var menu = $('#menu');
  var links = $('#links');
  menu.addEventListener('click', function () {
    var abierto = links.classList.toggle('abierto');
    menu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });
  $$('.links a').forEach(function (a) {
    a.addEventListener('click', function () { links.classList.remove('abierto'); });
  });

  // 3. Texto que se escribe y se borra
  var frases = ['desarrollador frontend', 'estudiante de ADSO', 'creador de interfaces'];
  var el = $('#escribe');
  var f = 0, c = 0, borrando = false;
  if (reduce) {
    el.textContent = frases[0];
  } else {
    (function escribir() {
      var t = frases[f];
      el.textContent = t.slice(0, c);
      if (!borrando && c < t.length) { c++; return setTimeout(escribir, 80); }
      if (!borrando) { borrando = true; return setTimeout(escribir, 1400); }
      if (c > 0) { c--; return setTimeout(escribir, 40); }
      borrando = false;
      f = (f + 1) % frases.length;
      setTimeout(escribir, 300);
    })();
  }

  // 4. Animaciones al entrar en pantalla
  function contar(el) {
    var meta = +el.getAttribute('data-contar');
    var n = 0;
    var t = setInterval(function () {
      el.textContent = ++n;
      if (n >= meta) clearInterval(t);
    }, 180);
  }
  var aparecer = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target;
      t.classList.add('visible');
      if (t.classList.contains('stats')) $$('[data-contar]').forEach(contar);
      if (t.id === 'habilidades') $$('.nivel i').forEach(function (b) {
        b.style.width = b.getAttribute('data-n') + '%';
      });
      aparecer.unobserve(t);
    });
  }, { threshold: .2 });
  $$('.bloque, .stats').forEach(function (s) { aparecer.observe(s); });

  // 5. Filtros de proyectos
  $$('.filtros button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filtros button').forEach(function (x) { x.classList.remove('activo'); });
      b.classList.add('activo');
      var cat = b.getAttribute('data-filtro');
      $$('.proy').forEach(function (p) {
        p.classList.toggle('oculto', cat !== 'todos' && p.getAttribute('data-cat') !== cat);
      });
    });
  });

  // 6. Tarjetas que se inclinan con el mouse
  if (fino && !reduce) {
    $$('.proy').forEach(function (p) {
      p.addEventListener('pointermove', function (e) {
        var r = p.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5;
        var y = (e.clientY - r.top) / r.height - .5;
        p.style.setProperty('--ty', (x * 10).toFixed(2) + 'deg');
        p.style.setProperty('--tx', (-y * 10).toFixed(2) + 'deg');
      });
      p.addEventListener('pointerleave', function () {
        p.style.setProperty('--tx', '0deg');
        p.style.setProperty('--ty', '0deg');
      });
    });
  }

  // 7. Brillo que sigue el cursor
  if (fino && !reduce) {
    var halo = $('#halo');
    window.addEventListener('pointermove', function (e) {
      document.body.style.setProperty('--mx', e.clientX + 'px');
      document.body.style.setProperty('--my', e.clientY + 'px');
      halo.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    });
  }

  // 8. Copiar correo
  var copiar = $('#copiar');
  copiar.addEventListener('click', function () {
    navigator.clipboard.writeText(CORREO).then(function () {
      copiar.textContent = '¡Copiado!';
      setTimeout(function () { copiar.textContent = 'Copiar correo'; }, 1800);
    }).catch(function () {
      copiar.textContent = CORREO;
    });
  });

  // 9. Resaltar en el menú la sección que estás viendo
  var navObs = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      $$('.links a').forEach(function (a) {
        a.classList.toggle('act', a.getAttribute('href') === '#' + e.target.id);
      });
    });
  }, { rootMargin: '-50% 0px -45% 0px' });
  $$('section[id]').forEach(function (s) { navObs.observe(s); });

  // 10. Lluvia de código (canvas)
  var canvas = $('#lluvia');
  var ctx = canvas.getContext('2d');
  var btnLluvia = $('#lluvia-btn');
  var simbolos = '01{}<>;=()/+*#&$:[]abcdefhkmnpqrstuvwxyz'.split('');
  var tam = 16;
  var columnas = [];
  var lluviaOn = !reduce;
  var ultimo = 0;

  function ajustarLluvia() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    columnas = [];
    var n = Math.floor(window.innerWidth / tam);
    for (var i = 0; i < n; i++) {
      columnas.push({ y: Math.random() * -window.innerHeight / tam, vel: .4 + Math.random() * .9 });
    }
  }

  function dibujarLluvia(t) {
    requestAnimationFrame(dibujarLluvia);
    if (!lluviaOn || document.hidden) return;
    if (t - ultimo < 60) return;
    ultimo = t;
    var claro = raiz.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.font = '600 ' + tam + 'px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillStyle = claro ? '#1E7A57' : '#5CFFB1';
    var alto = window.innerHeight;
    for (var i = 0; i < columnas.length; i++) {
      var col = columnas[i];
      var x = i * tam;
      var y = col.y * tam;
      ctx.globalAlpha = .9;
      ctx.fillText(simbolos[Math.floor(Math.random() * simbolos.length)], x, y);
      ctx.globalAlpha = .35;
      ctx.fillText(simbolos[Math.floor(Math.random() * simbolos.length)], x, y - tam);
      col.y += col.vel;
      if (y > alto && Math.random() > .975) {
        col.y = Math.random() * -20;
        col.vel = .4 + Math.random() * .9;
      }
    }
    ctx.globalAlpha = 1;
  }

  ajustarLluvia();
  window.addEventListener('resize', ajustarLluvia);
  if (!lluviaOn) canvas.classList.add('apagada');
  btnLluvia.setAttribute('aria-pressed', lluviaOn ? 'true' : 'false');
  btnLluvia.addEventListener('click', function () {
    lluviaOn = !lluviaOn;
    canvas.classList.toggle('apagada', !lluviaOn);
    btnLluvia.setAttribute('aria-pressed', lluviaOn ? 'true' : 'false');
    if (!lluviaOn) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  });
  requestAnimationFrame(dibujarLluvia);

  // 11. Música de piano generada en el navegador
  var btnMusica = $('#musica');
  var audio = null, master = null, timers = [], paso = 0;
  var acordes = [
    [261.63, 329.63, 392.00, 493.88],
    [220.00, 261.63, 329.63, 392.00],
    [174.61, 220.00, 261.63, 329.63],
    [196.00, 246.94, 293.66, 392.00]
  ];
  var escala = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  function nota(f, st, dur, vol) {
    var o = audio.createOscillator();
    var g = audio.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(vol, st + .01);
    g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
    o.connect(g).connect(master);
    o.start(st);
    o.stop(st + dur + .05);
  }

  function tocarAcorde() {
    var t = audio.currentTime;
    acordes[paso % acordes.length].forEach(function (f, i) {
      nota(f, t + i * .5, 3.4, .08);
      nota(f * 2, t + i * .5, 1.8, .015);
    });
    paso++;
  }

  function tocarNota() {
    if (Math.random() > .55) return;
    nota(escala[Math.floor(Math.random() * escala.length)], audio.currentTime, 1.1, .05);
  }

  function encenderMusica() {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      var filtro = audio.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 1500;
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(filtro).connect(audio.destination);
    }
    audio.resume();
    master.gain.cancelScheduledValues(audio.currentTime);
    master.gain.linearRampToValueAtTime(.7, audio.currentTime + 2);
    paso = 0;
    tocarAcorde();
    timers.push(setInterval(tocarAcorde, 4000));
    timers.push(setInterval(tocarNota, 1500));
  }

  function apagarMusica() {
    timers.forEach(clearInterval);
    timers = [];
    if (!audio) return;
    master.gain.cancelScheduledValues(audio.currentTime);
    master.gain.linearRampToValueAtTime(0, audio.currentTime + .6);
    setTimeout(function () { audio.suspend(); }, 700);
  }

  btnMusica.addEventListener('click', function () {
    var encendida = btnMusica.getAttribute('aria-pressed') === 'true';
    if (encendida) {
      apagarMusica();
      btnMusica.setAttribute('aria-pressed', 'false');
    } else {
      encenderMusica();
      btnMusica.setAttribute('aria-pressed', 'true');
    }
  });
})();
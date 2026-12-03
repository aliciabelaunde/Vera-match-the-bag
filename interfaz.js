/* Interfaz: dibuja el estado de la Partida y traduce clics, toques y arrastres en jugadas. */
(() => {
  'use strict';
  const { Cartera, Look, Evaluador, Partida, Almacen, DIMENSIONES } = window.VeraModelo;
  const { bags, looks } = window.VERA_DATOS;
  Look.conExpresiones = Boolean(window.VERA_DATOS.expresiones);

  const CLAVE_PARTIDA = 'vera-partida';
  const CLAVE_PARTICIPANTES = 'vera-participantes';
  const PUNTOS_LLAVERO = Number(window.VERA_DATOS.puntosParaLlavero) || 0;
  const SEGUNDOS_FINAL = 60;          // en el stand, la pantalla final vuelve sola al inicio
  const SEGUNDOS_INACTIVA = 180;      // una partida abandonada se reinicia para la siguiente persona
  const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = id => document.getElementById(id);
  const dosDigitos = n => String(n).padStart(2, '0');

  const partida = new Partida(looks.map(d => new Look(d)), bags.map(d => new Cartera(d)), new Evaluador(DIMENSIONES));
  const reglasMal = partida.verificar();
  if (reglasMal.length) console.warn('Las reglas no coinciden con la cartera sugerida en:', reglasMal.join(', '));

  /* ---------- Dibujo ---------- */
  /* Cambia la expresión de la modelo con un fundido suave entre las tres fotos. */
  function expresion(look, cual) {
    for (const img of $('model').children) {
      const src = look.foto(img.dataset.exp);
      if (!img.src.endsWith(src)) img.src = src;
      img.classList.toggle('on', img.dataset.exp === cual);
    }
  }

  /* Cuelga la cartera en la mano de la modelo usando la posición guardada en los datos. */
  function colgar(img, cartera, look) {
    const ancho = cartera.escala * look.mano.alto * 1.5;   // la foto es 2:3, por eso ×1.5
    img.src = cartera.imagenPuesta;
    img.style.width = `${ancho}%`;
    img.style.left = `${look.mano.x - 1.5 - ancho / 2}%`;
    img.style.top = `${look.mano.y - 1}%`;
    img.hidden = false;
  }

  function miniatura(look, cual) {
    const img = document.createElement('img');
    img.className = 'mini-model'; img.alt = ''; img.src = look.foto(cual); img.loading = 'lazy';
    return img;
  }

  /* Vista previa: al pasar el mouse o arrastrar, la cartera aparece tenue en la mano. */
  function probar(cartera) {
    if (partida.resuelto || partida.terminada || !cartera || partida.yaProbada(cartera.id)) return quitarPrueba();
    colgar($('preview-bag'), cartera, partida.look);
    $('worn-bag').classList.add('dim');
  }
  function quitarPrueba() {
    $('preview-bag').hidden = true;
    $('worn-bag').classList.remove('dim');
  }

  function crearCarteras() {
    $('bags').replaceChildren(...partida.carteras.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'bag-card'; b.dataset.bag = c.id;
      b.setAttribute('aria-label', `Probar ${c.nombre}, ${c.detalle}`);
      b.innerHTML = `<span class="bag-index" aria-hidden="true">${dosDigitos(i + 1)}</span><span class="bag-check" aria-hidden="true"></span>`
        + `<img src="${c.imagen}" alt="" draggable="false"><span class="bag-name"></span><span class="bag-detail"></span>`;
      b.querySelector('.bag-name').textContent = c.nombre;
      b.querySelector('.bag-detail').textContent = c.detalle;
      b.addEventListener('click', () => { if (!arrastre.recienSoltado()) jugar(c.id); });
      b.addEventListener('pointerdown', e => arrastre.iniciar(e, c));
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') probar(c); });
      b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') quitarPrueba(); });
      b.addEventListener('focus', () => { if (matchMedia('(hover: hover)').matches) probar(c); });
      b.addEventListener('blur', quitarPrueba);
      return b;
    }));
  }

  function mensaje(tipo, titulo, texto, detalle = null) {
    $('feedback').className = `feedback ${tipo}`;
    $('feedback-icon').textContent = tipo === 'success' ? '✓' : tipo === 'error' ? '↺' : '✧';
    $('feedback-title').textContent = titulo;
    $('feedback-description').textContent = texto;
    const chips = $('chips');
    chips.hidden = !detalle;
    if (!detalle) return;
    chips.replaceChildren(...detalle.detalle.map(d => {
      const li = document.createElement('li');
      li.className = d.ok ? 'ok' : 'no';
      li.textContent = `${d.ok ? '✓' : '×'} ${d.etiqueta}`;
      return li;
    }));
    const total = document.createElement('li');
    total.className = 'total'; total.textContent = `Coincide ${Math.round(detalle.afinidad * 100)}%`;
    chips.append(total);
  }

  function dibujarColeccion() {
    $('outfit-strip').replaceChildren(...partida.looks.map((look, i) => {
      const hecho = i < partida.indice || (i === partida.indice && partida.resuelto);
      const actual = i === partida.indice;
      const t = document.createElement('div');
      t.className = `look-tile${actual ? ' active' : ''}${hecho ? ' done' : ''}`;
      t.setAttribute('aria-label', `Look ${i + 1}: ${look.outfit}, ${hecho ? 'completado' : actual ? 'actual' : 'pendiente'}`);
      if (actual) t.setAttribute('aria-current', 'step');
      const mini = miniatura(look, hecho ? 'happy' : 'neutral');
      const n = document.createElement('span'); n.textContent = dosDigitos(i + 1);
      t.append(mini, n); return t;
    }));
    $('completed-count').textContent = `${partida.completados} de ${partida.looks.length} completados`;
    const pasos = $('steps');
    if (pasos) pasos.replaceChildren(...partida.looks.map((_, i) => {
      const s = document.createElement('i');
      s.className = i < partida.completados ? 'hecho' : i === partida.indice ? 'actual' : '';
      return s;
    }));
  }

  function dibujarLook() {
    const look = partida.look, i = partida.indice;
    $('look-number').textContent = `Look ${i + 1} de ${partida.looks.length}`;
    $('category').textContent = look.categoria.charAt(0) + look.categoria.slice(1).toLowerCase();
    $('model-label').textContent = `MODELO ${dosDigitos(look.modelo)}`;
    $('outfit-name').textContent = look.nombre;
    $('style-brief').textContent = look.pista;
    $('score').textContent = partida.puntaje;
    $('model').setAttribute('aria-label', `${look.outfit}, expresión neutral`);
    expresion(look, 'neutral'); quitarPrueba();
    $('drop-zone').className = 'stage';
    $('worn-bag').hidden = true; $('reaction-badge').hidden = true; $('reaction-portrait').hidden = true;
    $('drag-hint').hidden = false; $('feedback-icon').hidden = false;
    $('next').disabled = true;
    $('next').innerHTML = `${partida.esUltimo ? 'Ver mi resultado' : 'Siguiente look'} <span aria-hidden="true">→</span>`;
    for (const b of $('bags').children) {
      const probada = partida.yaProbada(b.dataset.bag);
      b.disabled = probada; b.className = 'bag-card' + (probada ? ' incorrect' : '');
      b.setAttribute('aria-pressed', String(probada));
      b.querySelector('.bag-check').textContent = probada ? '×' : '';
    }
    mensaje('', '¿Cuál combina mejor?', 'Toca una cartera o arrástrala hasta la modelo.');
    dibujarColeccion();
  }

  function mostrarReaccion(resultado) {
    const { cartera, acierto } = resultado;
    const worn = $('worn-bag');
    quitarPrueba();
    worn.className = 'worn-bag'; void worn.offsetWidth;
    colgar(worn, cartera, partida.look); worn.alt = `${cartera.nombre} en la mano de la modelo`;
    expresion(partida.look, acierto ? 'happy' : 'sad');
    $('model').setAttribute('aria-label', `${partida.look.outfit}, ${acierto ? 'sonriendo' : 'triste'}`);
    const p = $('reaction-portrait');
    p.hidden = false; $('feedback-icon').hidden = true;
    p.style.backgroundImage = `url('${partida.look.foto(acierto ? 'happy' : 'sad')}')`;
    $('drop-zone').className = `stage ${acierto ? 'success' : 'error'}`;
    $('drag-hint').hidden = true;
    const badge = $('reaction-badge');
    badge.hidden = false; badge.textContent = acierto ? `¡Me encanta! +${resultado.puntos}` : 'Probemos otra…';
  }

  /* ---------- Jugadas ---------- */
  function jugar(id) {
    const r = partida.elegir(id);
    if (!r) return;
    actividad();
    const b = $('bags').querySelector(`[data-bag="${id}"]`);
    b.classList.add(r.acierto ? 'correct' : 'incorrect');
    b.querySelector('.bag-check').textContent = r.acierto ? '✓' : '×';
    b.setAttribute('aria-pressed', 'true');
    mostrarReaccion(r);
    if (r.acierto) {
      const marcador = $('score');
      marcador.textContent = partida.puntaje;
      marcador.classList.remove('bump'); void marcador.offsetWidth; marcador.classList.add('bump');
      const primero = partida.intentos.length === 1;
      mensaje('success', primero ? '¡Es un match perfecto!' : `¡Es un match! +${r.puntos}`, r.explicacion, r);
      for (const x of $('bags').children) x.disabled = true;
      $('next').disabled = false;
      dibujarColeccion(); confeti();
    } else {
      b.disabled = true;
      mensaje('error', 'Este look pide algo diferente.', `${r.explicacion} Prueba otra cartera.`, r);
    }
    guardar();
  }

  function siguiente() {
    if (!partida.siguiente()) return;
    actividad();
    if (partida.terminada) { guardar(); return mostrarResultado(); }
    guardar(); dibujarLook();
    if (innerWidth <= 760) $('drop-zone').scrollIntoView({ behavior: reducirMovimiento.matches ? 'instant' : 'smooth', block: 'start' });
  }

  function confeti() {
    if (reducirMovimiento.matches) return;
    const box = $('drop-zone').getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const c = document.createElement('i');
      c.className = 'confetti-piece';
      c.style.left = `${box.left + box.width / 2}px`;
      c.style.top = `${Math.max(80, box.top + box.height * .4)}px`;
      c.style.setProperty('--x', `${(Math.random() - .5) * 310}px`);
      c.style.setProperty('--y', `${Math.random() * 170 + 30}px`);
      c.style.setProperty('--r', `${Math.random() * 500}deg`);
      c.style.background = ['#b8975f', '#7a5a46', '#e9dcc8'][i % 3];
      $('confetti').append(c); setTimeout(() => c.remove(), 1300);
    }
  }

  /* ---------- Resultado y premio ---------- */
  function nivel(puntaje) {
    const max = partida.maximo;
    if (puntaje >= max) return 'Perfecto: acertaste todos los looks al primer intento.';
    if (puntaje >= max * 0.85) return 'Tienes ojo de estilista: casi todo al primer intento.';
    if (puntaje >= max * 0.65) return 'Gran intuición. La cartera correcta te encuentra rápido.';
    return 'Cada look te enseñó algo nuevo sobre cómo combinar.';
  }

  function mostrarResultado() {
    $('game').hidden = true; $('results').hidden = false;
    $('final-score').textContent = partida.puntaje;
    $('perfect').textContent = `${partida.alPrimero} / ${partida.looks.length}`;
    $('attempts').textContent = partida.totalIntentos;
    const gano = partida.puntaje >= PUNTOS_LLAVERO;
    $('results').classList.toggle('sin-premio', !gano);
    if (!gano) {
      $('results-kicker').textContent = `Completaste los ${partida.looks.length} looks`;
      $('results-title').textContent = '¡Casi! Inténtalo de nuevo';
      $('result-level').textContent = `Hiciste ${partida.puntaje} puntos. El llavero se gana desde ${PUNTOS_LLAVERO}: te faltaron ${PUNTOS_LLAVERO - partida.puntaje}.`;
      $('play-again').innerHTML = 'Intentar de nuevo <span aria-hidden="true">→</span>';
    } else {
      $('results-kicker').textContent = `Completaste los ${partida.looks.length} looks`;
      $('results-title').textContent = 'Te ganaste un llavero VERA';
      $('result-level').textContent = nivel(partida.puntaje);
      $('play-again').innerHTML = 'Nueva participante <span aria-hidden="true">→</span>';
    }
    const datos = Almacen.leer(CLAVE_PARTICIPANTES, { total: 0 });
    if (gano && !partida.codigo) {
      datos.total++; Almacen.guardar(CLAVE_PARTICIPANTES, datos);
      const letras = 'ABCDEFGHJKLMNPRSTUVWXYZ';
      partida.codigo = `VERA-${String(datos.total).padStart(3, '0')}${letras[Math.floor(Math.random() * letras.length)]}`;
      partida.participante = datos.total; guardar();
    }
    $('prize-code').textContent = partida.codigo || '';
    $('participant').textContent = partida.participante ? `Participante N° ${partida.participante}` : '';
    $('final-looks').replaceChildren(...partida.looks.map(look => {
      const cartera = partida.cartera(look.sugerida);
      const el = document.createElement('div'); el.className = 'final-look';
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${look.outfit} con ${cartera.nombre}`);
      const foto = miniatura(look, 'happy'); foto.className = 'fl-model';
      const bolso = document.createElement('img'); bolso.alt = ''; colgar(bolso, cartera, look);
      el.append(foto, bolso); return el;
    }));
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('play-again').focus({ preventScroll: true });
    reloj.cuentaFinal();
  }

  function reiniciar() {
    arrastre.cancelar(); reloj.detener();
    partida.reiniciar(); delete partida.codigo; delete partida.participante;
    Almacen.borrar(CLAVE_PARTIDA);
    $('game').hidden = false; $('results').hidden = true; $('auto-reset').textContent = '';
    dibujarLook(); window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function nuevaParticipante() { reiniciar(); abrir($('help-dialog')); }

  function pedirReinicio() {
    if (partida.totalIntentos === 0) return reiniciar();
    if (partida.terminada) return nuevaParticipante();
    abrir($('reset-dialog'));
  }

  /* ---------- Guardado ---------- */
  function guardar() { Almacen.guardar(CLAVE_PARTIDA, { ...partida.aJSON(), codigo: partida.codigo, participante: partida.participante }); }
  function cargar() {
    const d = Almacen.leer(CLAVE_PARTIDA, null);
    if (!d || !partida.restaurar(d)) return false;
    partida.codigo = d.codigo; partida.participante = d.participante;
    return partida.totalIntentos > 0;
  }

  /* ---------- Arrastrar con mouse o dedo ---------- */
  const arrastre = (() => {
    let d = null, bloqueoClick = 0;
    const sobreEscenario = (x, y) => { const r = $('drop-zone').getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
    function iniciar(e, cartera) {
      if (e.button !== 0 || partida.resuelto || e.currentTarget.disabled) return;
      d = { id: cartera.id, img: cartera.imagen, x0: e.clientX, y0: e.clientY, activo: false, boton: e.currentTarget, puntero: e.pointerId };
      d.boton.setPointerCapture(e.pointerId);
    }
    function mover(e) {
      if (!d || e.pointerId !== d.puntero) return;
      if (!d.activo && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 7) {
        d.activo = true;
        const g = document.createElement('img'); g.src = d.img; g.alt = ''; g.className = 'drag-ghost';
        document.body.append(g); d.fantasma = g; d.boton.classList.add('dragging');
      }
      if (!d.activo) return;
      e.preventDefault();
      d.fantasma.style.left = `${e.clientX}px`; d.fantasma.style.top = `${e.clientY}px`;
      const encima = sobreEscenario(e.clientX, e.clientY);
      $('drop-zone').classList.toggle('drag-over', encima);
      if (encima !== d.encima) { d.encima = encima; encima ? probar(partida.cartera(d.id)) : quitarPrueba(); }
    }
    function soltar(e) {
      if (!d || e.pointerId !== d.puntero) return;
      const { id, activo } = d, dentro = sobreEscenario(e.clientX, e.clientY);
      cancelar();
      if (activo) { bloqueoClick = Date.now() + 300; if (dentro) jugar(id); }
    }
    function cancelar() {
      if (!d) return;
      d.fantasma?.remove(); d.boton.classList.remove('dragging'); quitarPrueba();
      $('drop-zone').classList.remove('drag-over');
      try { d.boton.releasePointerCapture(d.puntero); } catch {}
      d = null;
    }
    document.addEventListener('pointermove', mover, { passive: false });
    document.addEventListener('pointerup', soltar);
    document.addEventListener('pointercancel', cancelar);
    window.addEventListener('blur', cancelar);
    return { iniciar, cancelar, recienSoltado: () => Date.now() < bloqueoClick };
  })();

  /* ---------- Modo stand: vuelve solo al inicio ---------- */
  const reloj = (() => {
    let inactiva = null, final = null;
    function detener() { clearTimeout(inactiva); clearInterval(final); }
    function vigilar() {
      clearTimeout(inactiva);
      if (partida.terminada || partida.totalIntentos === 0) return;
      inactiva = setTimeout(nuevaParticipante, SEGUNDOS_INACTIVA * 1000);
    }
    function cuentaFinal() {
      detener();
      let s = SEGUNDOS_FINAL;
      const pintar = () => { $('auto-reset').textContent = `La pantalla volverá al inicio en ${s} s para la siguiente participante.`; };
      pintar();
      final = setInterval(() => { s--; if (s <= 0) { nuevaParticipante(); } else pintar(); }, 1000);
    }
    return { detener, vigilar, cuentaFinal };
  })();
  function actividad() { if (!partida.terminada) reloj.vigilar(); }
  ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, actividad, { passive: true }));

  /* ---------- Diálogos ---------- */
  function abrir(dialogo) { if (!dialogo.open) dialogo.showModal(); }
  for (const dialogo of document.querySelectorAll('dialog')) {
    dialogo.addEventListener('click', e => {
      if (e.target !== dialogo) return;
      const r = dialogo.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialogo.close();
    });
  }

  $('next').addEventListener('click', siguiente);
  $('play-again').addEventListener('click', nuevaParticipante);
  $('help').addEventListener('click', () => abrir($('help-dialog')));
  $('close-help').addEventListener('click', () => $('help-dialog').close());
  $('start').addEventListener('click', () => $('help-dialog').close());
  $('restart').addEventListener('click', pedirReinicio);
  $('brand-home').addEventListener('click', e => { e.preventDefault(); pedirReinicio(); });
  $('cancel-reset').addEventListener('click', () => $('reset-dialog').close());
  $('confirm-reset').addEventListener('click', () => { $('reset-dialog').close(); reiniciar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') arrastre.cancelar(); });

  /* ---------- Inicio ---------- */
  /* Textos y grillas que dependen de cuántos looks hay en datos.js. */
  const totalLooks = partida.looks.length;
  for (const el of document.querySelectorAll('[data-total-looks]')) el.textContent = totalLooks;
  for (const el of document.querySelectorAll('[data-puntos-max]')) el.textContent = partida.maximo;
  for (const el of document.querySelectorAll('[data-puntos-llavero]')) el.textContent = PUNTOS_LLAVERO;
  document.documentElement.style.setProperty('--looks', totalLooks);
  crearCarteras();
  const habiaPartida = cargar();
  if (partida.terminada) mostrarResultado();
  else {
    dibujarLook();
    if (partida.resuelto) {
      const ultima = partida.intentos[partida.intentos.length - 1];
      for (const b of $('bags').children) b.disabled = true;
      const b = $('bags').querySelector(`[data-bag="${ultima}"]`);
      b.className = 'bag-card correct'; b.querySelector('.bag-check').textContent = '✓';
      mostrarReaccion({ cartera: partida.cartera(ultima), acierto: true, puntos: 0 });
      $('reaction-badge').textContent = '¡Me encanta!';
      mensaje('success', '¡Es un match!', partida.look.razon);
      $('next').disabled = false;
    }
    if (habiaPartida) reloj.vigilar(); else abrir($('help-dialog'));
  }
  /* Precarga las fotos del look siguiente para que el cambio sea instantáneo. */
  partida.looks.forEach(l => ['happy', 'sad'].forEach(e => { const i = new Image(); i.src = l.foto(e); }));
})();

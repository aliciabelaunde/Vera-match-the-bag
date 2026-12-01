/* Lógica del juego, separada de la interfaz.
   Cartera y Look son entidades; Evaluador decide el match con reglas;
   Partida guarda el estado y los puntos; Almacen persiste en el navegador. */
(() => {
  'use strict';

  /* Rasgos que se comparan y cómo se dicen en español. */
  const DIMENSIONES = [
    { clave: 'tamano',  etiqueta: 'Tamaño',  texto: { pequena: 'pequeña', mediana: 'compacta', grande: 'amplia' } },
    { clave: 'tono',    etiqueta: 'Tono',    texto: { claro: 'de tono claro', oscuro: 'de tono profundo', calido: 'de tono cálido', neutro: 'de tono neutro' } },
    { clave: 'textura', etiqueta: 'Textura', texto: { floral: 'con flores', geometrica: 'con trama geométrica', tejida: 'tejida', lisa: 'lisa' } },
    { clave: 'uso',     etiqueta: 'Ocasión', texto: { diario: 'para el día a día', noche: 'para la noche', finde: 'de fin de semana', romantico: 'romántica' } }
  ];

  /* Puntos según el intento en que se acierta. */
  const PUNTOS_POR_INTENTO = [100, 60, 30];

  class Cartera {
    #rasgos;
    constructor({ id, name, detail, kind, rasgos }) {
      this.id = id; this.nombre = name; this.detalle = detail; this.tipo = kind;
      this.#rasgos = Object.freeze({ ...rasgos });
    }
    get imagen() { return `${this.id}.webp`; }
    get imagenPuesta() { return `${this.id}-worn.webp`; }
    get esGrande() { return this.tipo === 'tote'; }
    /* Ancho de la cartera en la mano, como fracción de la altura de la modelo. */
    get escala() { return this.esGrande ? 0.26 : 0.19; }
    rasgo(clave) { return this.#rasgos[clave]; }
  }

  class Look {
    static conExpresiones = false;
    #pide;
    constructor({ id, mano, model, name, category, outfit, correct, pide, hint, reason }) {
      this.id = id; this.mano = Object.freeze({ ...mano }); this.modelo = model; this.nombre = name; this.categoria = category;
      this.outfit = outfit; this.sugerida = correct; this.pista = hint; this.razon = reason;
      this.#pide = Object.freeze({ ...pide });
    }
    pide(clave) { return this.#pide[clave]; }
    /* Si todavía no hay fotos feliz y triste, se usa la neutral para todo. */
    foto(expresion = 'neutral') {
      const cual = Look.conExpresiones ? expresion : 'neutral';
      return `look-${this.id}-${cual}.webp`;
    }
  }

  class Evaluador {
    constructor(dimensiones) { this.dimensiones = dimensiones; }

    /* Devuelve la afinidad (0 a 1) y el detalle de cada rasgo. */
    evaluar(cartera, look) {
      const detalle = this.dimensiones.map(d => ({
        etiqueta: d.etiqueta,
        ok: cartera.rasgo(d.clave) === look.pide(d.clave),
        tiene: d.texto[cartera.rasgo(d.clave)],
        pide: d.texto[look.pide(d.clave)]
      }));
      const aciertos = detalle.filter(x => x.ok).length;
      return { afinidad: aciertos / detalle.length, detalle };
    }

    mejor(carteras, look) {
      return carteras.reduce((a, b) => this.evaluar(b, look).afinidad > this.evaluar(a, look).afinidad ? b : a);
    }

    /* Explica en una frase por qué la cartera no es el match. */
    explicar(cartera, look) {
      const fallos = this.evaluar(cartera, look).detalle.filter(x => !x.ok).slice(0, 2);
      if (!fallos.length) return 'Buena opción, pero hay otra que combina todavía mejor.';
      const unir = lista => lista.join(' y ');
      return `La ${cartera.nombre} es ${unir(fallos.map(f => f.tiene))}. Este look pide una cartera ${unir(fallos.map(f => f.pide))}.`;
    }
  }

  class Partida {
    constructor(looks, carteras, evaluador) {
      this.looks = looks; this.carteras = carteras; this.evaluador = evaluador;
      this.reiniciar();
    }
    reiniciar() {
      this.indice = 0; this.puntaje = 0; this.resuelto = false; this.intentos = [];
      this.alPrimero = 0; this.totalIntentos = 0; this.terminada = false;
    }
    get look() { return this.looks[this.indice]; }
    get esUltimo() { return this.indice === this.looks.length - 1; }
    get completados() { return this.indice + Number(this.resuelto); }
    get maximo() { return this.looks.length * PUNTOS_POR_INTENTO[0]; }
    cartera(id) { return this.carteras.find(c => c.id === id); }
    yaProbada(id) { return this.intentos.includes(id); }

    elegir(id) {
      const cartera = this.cartera(id);
      if (!cartera || this.resuelto || this.terminada || this.yaProbada(id)) return null;
      this.intentos.push(id); this.totalIntentos++;
      const evaluacion = this.evaluador.evaluar(cartera, this.look);
      const acierto = this.evaluador.mejor(this.carteras, this.look).id === id;
      let puntos = 0;
      if (acierto) {
        puntos = PUNTOS_POR_INTENTO[Math.min(this.intentos.length, PUNTOS_POR_INTENTO.length) - 1];
        this.puntaje += puntos; this.resuelto = true;
        if (this.intentos.length === 1) this.alPrimero++;
      }
      return { cartera, acierto, puntos, ...evaluacion,
               explicacion: acierto ? this.look.razon : this.evaluador.explicar(cartera, this.look) };
    }

    siguiente() {
      if (!this.resuelto) return false;
      if (this.esUltimo) { this.terminada = true; return true; }
      this.indice++; this.resuelto = false; this.intentos = [];
      return true;
    }

    aJSON() {
      const { indice, puntaje, resuelto, intentos, alPrimero, totalIntentos, terminada } = this;
      return { indice, puntaje, resuelto, intentos, alPrimero, totalIntentos, terminada };
    }
    restaurar(datos) {
      if (!datos || typeof datos.indice !== 'number' || datos.indice >= this.looks.length) return false;
      Object.assign(this, datos);
      return true;
    }

    /* Comprueba que las reglas lleguen a la respuesta sugerida de cada look. */
    verificar() {
      return this.looks.filter(l => this.evaluador.mejor(this.carteras, l).id !== l.sugerida).map(l => l.nombre);
    }
  }

  /* localStorage puede no existir o fallar: el juego funciona igual sin él. */
  const Almacen = {
    leer(clave, defecto) { try { const v = localStorage.getItem(clave); return v === null ? defecto : JSON.parse(v); } catch { return defecto; } },
    guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch {} },
    borrar(clave) { try { localStorage.removeItem(clave); } catch {} }
  };

  window.VeraModelo = { Cartera, Look, Evaluador, Partida, Almacen, DIMENSIONES, PUNTOS_POR_INTENTO };
})();

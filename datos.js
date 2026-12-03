/* Datos del juego "Completa el outfit con VERA".
   Para cambiar el juego basta con editar este archivo:
   - rasgos: describen cada cartera (tamaño, tono, textura y uso).
   - pide: lo que necesita cada look. La cartera que coincide en más rasgos es el match.
   - correct: la respuesta esperada; al cargar se verifica que las reglas lleguen a la misma.
   - mano: dónde está la mano de la modelo (en % de la foto) para colgarle la cartera. */
window.VERA_DATOS = {
  /* true cuando existan las fotos feliz y triste (look-N-happy.webp y look-N-sad.webp). */
  expresiones: true,
  /* Puntos mínimos para ganar el llavero (máximo posible: 100 por look). */
  puntosParaLlavero: 400,
  bags: [
    { id: 'bag-1', name: 'Tote Botánica',     detail: 'Lino natural · flores',     kind: 'tote',      rasgos: { tamano: 'grande',  tono: 'claro',  textura: 'floral',     uso: 'diario' } },
    { id: 'bag-2', name: 'Tote Oliva',        detail: 'Oliva · trama geométrica',  kind: 'tote',      rasgos: { tamano: 'grande',  tono: 'oscuro', textura: 'geometrica', uso: 'diario' } },
    { id: 'bag-3', name: 'Hobo Jardín',       detail: 'Bordado · silueta curva',   kind: 'hobo',      rasgos: { tamano: 'mediana', tono: 'claro',  textura: 'floral',     uso: 'romantico' } },
    { id: 'bag-4', name: 'Baguette Arena',    detail: 'Taupe · líneas elegantes',  kind: 'shoulder',  rasgos: { tamano: 'pequena', tono: 'neutro', textura: 'lisa',       uso: 'noche' } },
    { id: 'bag-5', name: 'Bandolera Miel',    detail: 'Cognac · tejido natural',   kind: 'crossbody', rasgos: { tamano: 'mediana', tono: 'calido', textura: 'tejida',     uso: 'diario' } },
    { id: 'bag-6', name: 'Bandolera Crochet', detail: 'Marfil · flores tejidas',   kind: 'crossbody', rasgos: { tamano: 'mediana', tono: 'claro',  textura: 'tejida',     uso: 'finde' } }
  ],
  looks: [
    { id: 1, mano: { x: 77.7, y: 56.2, alto: 90.1 }, model: 1, name: 'Natural, sin esfuerzo', category: 'NEUTROS CÁLIDOS',        outfit: 'Conjunto beige de chaleco y pantalón', correct: 'bag-1',
      pide: { tamano: 'grande', tono: 'claro', textura: 'floral', uso: 'diario' },
      hint: 'Un conjunto de lino beige pide un toque botánico: busca flores delicadas y una silueta amplia.',
      reason: 'El Tote Botánica suma textura y un detalle floral a la sencillez del lino beige.' },
    { id: 2, mano: { x: 69.2, y: 56.7, alto: 90.0 }, model: 1, name: 'Un café en la ciudad',  category: 'CASUAL COTIDIANO',       outfit: 'Camisa blanca y jeans', correct: 'bag-6',
      pide: { tamano: 'mediana', tono: 'claro', textura: 'tejida', uso: 'finde' },
      hint: 'Camisa blanca y denim para un día libre: busca una bandolera ligera de crochet marfil con flores tejidas.',
      reason: 'La Bandolera Crochet acompaña la frescura de la camisa blanca y le da al denim un toque artesanal.' },
    { id: 3, mano: { x: 67.5, y: 56.0, alto: 90.1 }, model: 1, name: 'La noche es tuya',      category: 'ELEGANCIA SERENA',       outfit: 'Vestido negro', correct: 'bag-4',
      pide: { tamano: 'pequena', tono: 'neutro', textura: 'lisa', uso: 'noche' },
      hint: 'El vestido negro tiene el protagonismo. Una cartera pequeña, de líneas limpias y tono taupe, lo acompaña.',
      reason: 'La Baguette Arena mantiene la silueta elegante y crea un contraste suave con el negro.' },
    { id: 5, mano: { x: 72.0, y: 59.1, alto: 90.7 }, model: 2, name: 'Una nueva rutina',      category: 'SASTRERÍA RELAJADA',     outfit: 'Traje verde oliva', correct: 'bag-2',
      pide: { tamano: 'grande', tono: 'oscuro', textura: 'geometrica', uso: 'diario' },
      hint: 'Un traje oliva para la rutina diaria pide un tote amplio en el mismo verde profundo, con trama geométrica.',
      reason: 'El Tote Oliva repite el verde del traje y su trama geométrica le suma textura a la sastrería.' },
    { id: 8, mano: { x: 71.8, y: 60.2, alto: 90.1 }, model: 3, name: 'Aire de fin de semana', category: 'FRESCURA & TEXTURA',     outfit: 'Camisa celeste y pantalón blanco', correct: 'bag-5',
      pide: { tamano: 'mediana', tono: 'calido', textura: 'tejida', uso: 'diario' },
      hint: 'Celeste y blanco piden un acento cálido: una bandolera compacta color cognac, a juego con el cinturón.',
      reason: 'La Bandolera Miel conecta con el cinturón café y le da calidez a la paleta celeste y blanca.' },
    { id: 9, mano: { x: 74.7, y: 59.7, alto: 90.4 }, model: 3, name: 'Un paseo entre flores', category: 'ROMANCE COTIDIANO',      outfit: 'Vestido floral', correct: 'bag-3',
      pide: { tamano: 'mediana', tono: 'claro', textura: 'floral', uso: 'romantico' },
      hint: 'Para este vestido floral, busca el eco de sus flores en una cartera curva con un asa corta.',
      reason: 'La Hobo Jardín retoma los tonos botánicos del vestido y su forma curva suaviza el conjunto.' }
  ]
};

/* Datos del juego "Completa el outfit con VERA".
   Para cambiar el juego basta con editar este archivo:
   - rasgos: describen cada cartera (tamaño, tono, textura y uso).
   - pide: lo que necesita cada look. La cartera que coincide en más rasgos es el match.
   - correct: la respuesta esperada; al cargar se verifica que las reglas lleguen a la misma.
   - mano: dónde está la mano de la modelo (en % de la foto) para colgarle la cartera. */
window.VERA_DATOS = {
  /* true cuando existan las fotos feliz y triste (look-N-happy.webp y look-N-sad.webp). */
  expresiones: true,
  /* Puntos mínimos para ganar el llavero (máximo posible: 900). */
  puntosParaLlavero: 600,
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
    { id: 2, mano: { x: 69.2, y: 56.7, alto: 90.0 }, model: 1, name: 'Un café en la ciudad',  category: 'CASUAL COTIDIANO',       outfit: 'Camisa blanca y jeans', correct: 'bag-5',
      pide: { tamano: 'mediana', tono: 'calido', textura: 'tejida', uso: 'diario' },
      hint: 'Camisa blanca, denim y un día en movimiento. Busca una bandolera práctica con detalles cognac.',
      reason: 'La Bandolera Miel conecta con el cinturón y aporta calidez al denim.' },
    { id: 3, mano: { x: 67.5, y: 56.0, alto: 90.1 }, model: 1, name: 'La noche es tuya',      category: 'ELEGANCIA SERENA',       outfit: 'Vestido negro', correct: 'bag-4',
      pide: { tamano: 'pequena', tono: 'neutro', textura: 'lisa', uso: 'noche' },
      hint: 'El vestido negro tiene el protagonismo. Una cartera pequeña, de líneas limpias y tono taupe, lo acompaña.',
      reason: 'La Baguette Arena mantiene la silueta elegante y crea un contraste suave con el negro.' },
    { id: 4, mano: { x: 73.7, y: 58.9, alto: 91.1 }, model: 2, name: 'Entre tierra y seda',   category: 'TEXTURAS EN ARMONÍA',    outfit: 'Blusa champagne y pantalón café', correct: 'bag-2',
      pide: { tamano: 'grande', tono: 'oscuro', textura: 'geometrica', uso: 'diario' },
      hint: 'Champagne y café: completa esta paleta de tierra con un tote verde y trama geométrica.',
      reason: 'El Tote Oliva une el café y el champagne con una textura natural y un verde profundo.' },
    { id: 5, mano: { x: 72.0, y: 59.1, alto: 90.7 }, model: 2, name: 'Una nueva rutina',      category: 'SASTRERÍA RELAJADA',     outfit: 'Traje verde oliva', correct: 'bag-2',
      pide: { tamano: 'grande', tono: 'oscuro', textura: 'geometrica', uso: 'diario' },
      hint: 'Un traje oliva para la rutina diaria pide un tote amplio en el mismo verde profundo, con trama geométrica.',
      reason: 'El Tote Oliva repite el verde del traje y su trama geométrica le suma textura a la sastrería.' },
    { id: 6, mano: { x: 70.7, y: 58.6, alto: 91.1 }, model: 2, name: 'Una cita especial',     category: 'ACENTO BURDEOS',         outfit: 'Vestido burdeos', correct: 'bag-4',
      pide: { tamano: 'pequena', tono: 'neutro', textura: 'lisa', uso: 'noche' },
      hint: 'Deja brillar el satén burdeos: elige una silueta rectangular pequeña con solapa lisa.',
      reason: 'La Baguette Arena equilibra el tono intenso del vestido sin competir con su caída.' },
    { id: 7, mano: { x: 75.0, y: 57.9, alto: 90.7 }, model: 3, name: 'Con acento natural',    category: 'CLÁSICO CONTEMPORÁNEO',  outfit: 'Blazer beige y pantalón café', correct: 'bag-2',
      pide: { tamano: 'grande', tono: 'oscuro', textura: 'geometrica', uso: 'diario' },
      hint: 'Blazer beige y pantalón café. Un tote oliva con asas oscuras completa una paleta de tierra.',
      reason: 'El Tote Oliva aporta profundidad al blazer beige y sus detalles de cuero acompañan el pantalón café.' },
    { id: 8, mano: { x: 71.8, y: 60.2, alto: 90.1 }, model: 3, name: 'Aire de fin de semana', category: 'FRESCURA & TEXTURA',     outfit: 'Camisa celeste y pantalón blanco', correct: 'bag-6',
      pide: { tamano: 'mediana', tono: 'claro', textura: 'tejida', uso: 'finde' },
      hint: 'Celeste y blanco, ligeros como la mañana. Busca una bandolera de crochet marfil y flores en relieve.',
      reason: 'La Bandolera Crochet mantiene la paleta luminosa y añade una textura artesanal delicada.' },
    { id: 9, mano: { x: 74.7, y: 59.7, alto: 90.4 }, model: 3, name: 'Un paseo entre flores', category: 'ROMANCE COTIDIANO',      outfit: 'Vestido floral', correct: 'bag-3',
      pide: { tamano: 'mediana', tono: 'claro', textura: 'floral', uso: 'romantico' },
      hint: 'Para este vestido floral, busca el eco de sus flores en una cartera curva con un asa corta.',
      reason: 'La Hobo Jardín retoma los tonos botánicos del vestido y su forma curva suaviza el conjunto.' }
  ]
};

// La prueba de nivel que hace el entrenador la primera vez: preguntas cortas con tres opciones.
// Van de dos en dos, un par por bloque y cada vez más difíciles. Si fallas una, se termina
// al acabar ese par y empiezas en la etapa de la pregunta fallada; si fallas las dos, al principio del bloque.
//
// Cada pregunta lleva la clave de su etapa, y su texto está en textos-aprender.js.
// La primera opción es siempre la correcta (en pantalla se barajan). Las opciones son:
//   - textos, si la pregunta no lleva `jugadas`;
//   - jugadas de las blancas, si las lleva. `mate` y `gana` dicen qué consigue la buena: lo comprueba npm test.
export const PREGUNTAS = [
  [
    { etapa: 'torre', fen: '8/8/8/8/3N4/8/8/8', marca: 'd4' },
    { etapa: 'alfil', fen: '8/8/8/3p4/8/1B6/8/R6N', marca: 'd5' },
  ],
  [
    { etapa: 'jaque', fen: 'R5k1/5ppp/8/8/8/8/5PPP/6K1', marca: 'g8' },
    { etapa: 'mate1', fen: '1k6/7R/6R1/8/8/8/8/6K1', jugadas: ['g6g8', 'h7h8', 'g6b6'], mate: 1 },
  ],
  [
    { etapa: 'valor', fen: '8/8/8/8/1R1B1N2/8/8/8' },
    { etapa: 'ahogado', fen: 'k7/2Q5/8/8/8/8/8/4K3', marca: 'a8' },
  ],
  [
    { etapa: 'tenedor', fen: '8/2N2ppp/3k4/8/3qP3/7P/5PP1/5NKn', jugadas: ['c7b5', 'c7e8', 'g1h1'], gana: 'q' },
    { etapa: 'enfilada', fen: '8/p1R4p/8/P2k3b/8/3q2N1/3B1PPP/6K1', jugadas: ['c7d7', 'c7c3', 'g3h5'], gana: 'q' },
  ],
  [
    { etapa: 'mate2', fen: '4k3/2Q2ppp/B7/8/8/5P2/PPP5/2K5', jugadas: ['a6b5', 'c7c8', 'c7e5'], mate: 2 },
    { etapa: 'mate3', fen: '5k2/R4ppp/3r4/2r5/1N6/7P/4RPP1/6K1', jugadas: ['a7a8', 'e2e8', 'a7f7'], mate: 3 },
  ],
]

// Quien lo acierta todo empieza aquí
export const SI_TODO_BIEN = 'mate4'

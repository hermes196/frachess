// El camino de "Aprender": 30 etapas en cinco bloques, cada vez más difíciles.
// Cada etapa tiene 3 ejercicios; el paso 4 (un partido completo) se añade solo, al final del archivo.
// Los textos van en textos-aprender.js, con la misma clave (torre, alfil…).
// Si cambias un ejercicio, ejecuta `npm test`: los resuelve todos y te dice si alguno falla.
//
//   icono     pieza del dibujo (wr = torre blanca) o signo de la notación de ajedrez
//   fen       la posición; si no dice a quién le toca, juegan las blancas
//   estrellas casillas con estrella; "Qd1" solo cuenta si llega la dama
//   flechas   ayuda dibujada desde el principio
//   min       jugadas de la solución perfecta (3 estrellas)
//   libre     deja probar jugadas que dejan al rey en jaque, para explicarlas
//   linea     la solución exacta: tú, máquina, tú… (buscadas y comprobadas con Stockfish)
const SALIDA = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'

export const BLOQUES = [
  {
    clave: 'piezas',
    etapas: [
      { clave: 'torre', icono: 'wr', pasos: [
        { fen: '8/8/8/8/3R4/8/8/8', estrellas: ['d8'], flechas: ['d4d8'], min: 1 },
        { fen: '8/8/8/8/8/8/1R6/8', estrellas: ['b6', 'f6'], flechas: ['b2b6', 'b6f6'], min: 2 },
        { fen: '8/8/8/8/8/8/P7/R7', estrellas: ['a8'], min: 3 },
      ] },
      { clave: 'alfil', icono: 'wb', pasos: [
        { fen: '8/8/8/8/8/8/8/2B5', estrellas: ['h6'], flechas: ['c1h6'], min: 1 },
        { fen: '8/8/8/8/4B3/8/8/8', estrellas: ['b7', 'c8', 'h3'], min: 3 },
        { fen: '8/8/8/8/8/8/8/2B2B2', estrellas: ['g5', 'e7', 'b5', 'd7'], min: 4 },
      ] },
      { clave: 'dama', icono: 'wq', pasos: [
        { fen: '8/8/8/8/8/8/8/3Q4', estrellas: ['d6', 'h2'], flechas: ['d1d6', 'd6h2'], min: 2 },
        { fen: '8/8/8/8/8/8/8/Q7', estrellas: ['a5', 'e5', 'h8'], min: 3 },
        { fen: '8/8/8/8/3Q4/8/8/8', estrellas: ['d8', 'h4', 'e1', 'e7', 'a3'], min: 5 },
      ] },
      { clave: 'rey', icono: 'wk', pasos: [
        { fen: '8/8/8/8/3K4/8/8/8', estrellas: ['e5', 'f4', 'e3'], min: 3 },
        { fen: '8/8/1b6/8/8/8/8/4K3', estrellas: ['e4'], libre: true, min: 3 },
        { fen: '8/8/8/8/3r4/8/1K6/8', comer: true, libre: true, min: 2 },
      ] },
      { clave: 'caballo', icono: 'wn', pasos: [
        { fen: '8/8/8/8/8/8/8/1N6', estrellas: ['c3', 'd5'], min: 2 },
        { fen: '8/8/8/8/8/8/4PPPP/6N1', estrellas: ['f3', 'g5', 'e6'], min: 3 },
        { fen: '8/8/8/8/3N4/8/8/8', estrellas: ['d5'], min: 3 },
      ] },
      { clave: 'peon', icono: 'wp', pasos: [
        { fen: '8/8/8/8/8/8/3P4/8', estrellas: ['d4', 'd5'], flechas: ['d2d4', 'd4d5'], min: 2 },
        { fen: '8/8/5r2/4b3/3n4/4P3/8/8', comer: true, flechas: ['e3d4'], min: 3 },
        { fen: '8/6P1/8/8/8/8/8/8', estrellas: ['g8', 'b8', 'b2'], min: 3 },
      ] },
    ],
  },
  {
    clave: 'reglas',
    etapas: [
      { clave: 'casillas', icono: 'e4', pasos: [
        { tipo: 'casillas', fen: '8/8/8/8/8/8/8/8', objetivos: ['e4', 'a1', 'h8'] },
        { tipo: 'casillas', fen: '8/8/8/8/8/8/8/8', objetivos: ['b7', 'g3', 'd5', 'f2'] },
        { tipo: 'casillas', fen: SALIDA, objetivos: ['e1', 'd8', 'g1', 'c8', 'a7'] },
      ] },
      { clave: 'inicio', icono: '1.', pasos: [
        { fen: '8/8/8/8/R7/7R/8/8', estrellas: ['Ra1', 'Rh1'], min: 2 },
        { fen: '8/8/8/8/8/2N5/4B3/8', estrellas: ['Nb1', 'Bf1'], min: 2 },
        { fen: 'rnbqkbnr/pppppppp/8/8/3PP3/3Q4/PPP1KPPP/RNB2BNR', estrellas: ['Qd1', 'Ke1'], min: 2 },
      ] },
      { clave: 'comer', icono: '×', pasos: [
        { fen: '8/8/3n3b/8/8/8/3R4/8', comer: true, peligro: true, min: 2 },
        { fen: '3b4/8/8/8/8/2rQp3/3n4/8', comer: true, peligro: true, min: 4 },
        { fen: '1n4b1/8/1R1N4/1p6/2r5/8/8/8', comer: true, peligro: true, min: 4 },
      ] },
      { clave: 'jaque', icono: '+', pasos: [
        { tipo: 'jaque', fen: '4k3/8/8/8/8/8/5PPP/R5K1' },
        { tipo: 'jaque', fen: '6k1/5ppp/8/3N4/8/8/5PPP/6K1' },
        { tipo: 'jaque', fen: '4k3/8/8/4N3/8/8/5PPP/4R1K1' },
      ] },
      { clave: 'escapar', icono: 'wk', pasos: [
        { tipo: 'escapar', fen: '4r1k1/8/8/8/8/8/3P1P2/4K3', libre: true },
        { tipo: 'escapar', fen: '6k1/8/8/8/8/3B4/5PPP/r5K1', libre: true },
        { tipo: 'escapar', fen: '6k1/8/8/8/1B6/8/5PPP/4r1K1', libre: true },
      ] },
      { clave: 'mate1', icono: '#', pasos: [
        { tipo: 'mate', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1', flechas: ['a1a8'] },
        { tipo: 'mate', fen: '4k3/Q7/4K3/8/8/8/8/8' },
        { tipo: 'mate', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1' },
      ] },
    ],
  },
  {
    clave: 'mejor',
    etapas: [
      { clave: 'proteger', icono: '!', pasos: [
        { tipo: 'proteger', fen: '6k1/5ppp/8/8/8/2b5/5PPP/R4NK1' },
        { tipo: 'proteger', fen: '4r1k1/5ppp/8/8/4N3/8/3P1PPP/6K1' },
        { tipo: 'proteger', fen: 'r5k1/5ppp/8/3p4/2R1B3/2N5/5PPP/6K1' },
      ] },
      { clave: 'valor', icono: '9', pasos: [
        { tipo: 'valor', fen: '6k1/5ppp/8/2q1n3/3P4/8/5PPP/6K1' },
        { tipo: 'valor', fen: 'r5k1/5ppp/8/5n2/4B3/8/5PPP/6K1' },
        { tipo: 'valor', fen: '4r1k1/5ppp/4r3/8/4Q2n/8/5PPP/6K1' },
      ] },
      { clave: 'enroque', icono: '0-0', pasos: [
        { tipo: 'enrocar', lado: 'k', fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', flechas: ['e1g1'], min: 1 },
        { tipo: 'enrocar', lado: 'k', fen: '4k3/8/8/8/8/8/4PPPP/4KBNR w K - 0 1', min: 4 },
        { tipo: 'enrocar', lado: 'q', fen: 'k4r2/8/8/8/8/8/PPP3PP/R3K2R w KQ - 0 1', min: 1 },
      ] },
      { clave: 'alpaso', icono: 'e.p.', pasos: [
        { tipo: 'linea', fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', antes: 'd7d5', linea: ['e5d6'], flechas: ['e5d6'] },
        { tipo: 'linea', fen: '4k3/6p1/8/7P/8/8/8/4K3 b - - 0 1', antes: 'g7g5', linea: ['h5g6'] },
        { tipo: 'linea', fen: '3rk3/2p5/8/1P1P4/8/8/8/3K4 b - - 0 1', antes: 'c7c5', linea: ['b5c6'], libre: true },
      ] },
      { clave: 'ahogado', icono: '½', pasos: [
        { tipo: 'ahogar', fen: 'k7/8/8/8/8/8/2Q5/4K3' },
        { tipo: 'ahogar', fen: '4k3/4P3/8/4K3/8/8/8/8' },
        { tipo: 'mate', fen: '7k/8/6K1/8/8/8/5Q2/8' },
      ] },
      { clave: 'patrones', icono: '#', pasos: [
        { tipo: 'mate', fen: '5rk1/5ppp/8/8/3Q4/8/1B3PPP/6K1' },
        { tipo: 'mate', fen: '2k5/ppp5/8/1N6/5pn1/8/2Q2PPP/5RK1' },
        { tipo: 'mate', fen: '6rk/6pp/8/4N3/8/8/5PPP/6K1' },
      ] },
    ],
  },
  {
    clave: 'tactica',
    etapas: [
      { clave: 'tenedor', icono: 'wn', pasos: [
        { tipo: 'linea', fen: 'r3k3/5ppp/8/3N4/8/8/5PPP/6K1', linea: ['d5c7', 'e8d7', 'c7a8'] },
        { tipo: 'linea', fen: '3R4/p2b3p/8/3k4/2N5/7P/2q2PP1/6K1', linea: ['c4e3', 'd5c5', 'e3c2'] },
        { tipo: 'linea', fen: '6k1/5p1p/6p1/5p2/r7/7P/4QPPn/6K1', linea: ['e2e8', 'g8g7', 'e8a4'] },
      ] },
      { clave: 'clavada', icono: 'wb', pasos: [
        { tipo: 'linea', fen: '4k3/pp3ppp/8/4q3/8/8/PP3PPP/R4K2', linea: ['a1e1', 'e5e1', 'f1e1'] },
        { tipo: 'linea', fen: '2k5/pppq4/8/2b5/8/8/5PPP/3BQ1K1', linea: ['d1g4', 'c8d8', 'g4d7'] },
        { tipo: 'linea', fen: '3q3k/6pp/2R1B3/8/5P2/2Q4P/5PPK/3n4', linea: ['c6c8', 'h7h6', 'c8d8'] },
      ] },
      { clave: 'enfilada', icono: 'wr', pasos: [
        { tipo: 'linea', fen: '1b6/6pp/3k2p1/8/7B/8/5PPP/6K1', linea: ['h4g3', 'd6e6', 'g3b8'] },
        { tipo: 'linea', fen: '4k2q/2R2ppp/7p/8/8/7P/5PP1/6K1', linea: ['c7c8', 'e8e7', 'c8h8'] },
        { tipo: 'linea', fen: 'n4r2/p3kpp1/1p6/3B4/8/7P/Q4PP1/6KN', linea: ['a2a3', 'e7d7', 'a3f8'] },
      ] },
      { clave: 'descubierta', icono: 'wb', pasos: [
        { tipo: 'linea', fen: '4q1k1/5ppp/8/8/4B3/8/5PPP/4R1K1', linea: ['e4h7', 'g8h7', 'e1e8'] },
        { tipo: 'linea', fen: '1q2N1R1/p6p/8/3kn3/8/7P/5PP1/6K1', linea: ['e8f6', 'd5e6', 'g8b8'] },
        { tipo: 'linea', fen: '7r/p6p/8/1q1k1P1R/R7/7P/5PPK/8', linea: ['f5f6', 'd5c6', 'h5b5'] },
      ] },
      { clave: 'defensor', icono: 'bn', pasos: [
        { tipo: 'linea', fen: '5rk1/5ppp/5n2/6B1/8/3Q4/2B2PPP/6K1', linea: ['g5f6', 'g7f6', 'd3h7'] },
        { tipo: 'linea', fen: '1b4k1/5pp1/7p/r7/p7/1R4n1/PPP3Q1/2K5', linea: ['b3b8', 'g8h7', 'g2g3'] },
        { tipo: 'linea', fen: '6k1/5pp1/1b1N3p/6N1/2n5/8/PPP5/2K5', linea: ['d6c4', 'h6g5', 'c4b6'] },
      ] },
      { clave: 'coronar', icono: 'wp', pasos: [
        { tipo: 'linea', fen: '1B6/p6p/4P3/p2k4/8/4n3/PPP5/2K5', linea: ['e6e7', 'd5e4', 'e7e8q'] },
        { tipo: 'linea', fen: '2B5/6pk/1p3P1p/1n6/8/7P/5PPK/8', linea: ['f6f7', 'b5d6', 'f7f8q'] },
        { tipo: 'linea', fen: '2n3q1/p2P3p/6Q1/3k4/8/7P/5PP1/6K1', linea: ['g6g8', 'd5d4', 'd7c8q'] },
      ] },
    ],
  },
  {
    clave: 'maestro',
    etapas: [
      { clave: 'finales', icono: 'wk', pasos: [
        { tipo: 'linea', fen: '8/4k3/8/P7/3K4/8/8/8', linea: ['a5a6', 'e7d6', 'a6a7'] },
        { tipo: 'linea', fen: '8/3k4/8/8/K1P5/8/8/8', linea: ['a4b5', 'd7c7', 'b5c5'] },
        { tipo: 'linea', fen: '8/2k5/8/8/1K6/6P1/8/8', linea: ['b4c5', 'c7d7', 'c5d5', 'd7e7', 'd5e5'] },
      ] },
      { clave: 'mate2', icono: '#2', pasos: [
        { tipo: 'mate', en: 2, fen: '8/3k4/7R/8/8/8/8/6RK' },
        { tipo: 'mate', en: 2, fen: '6k1/2R2ppp/8/4P3/p7/3q4/PPP5/2K5' },
        { tipo: 'mate', en: 2, fen: 'q1k5/ppp5/b2R4/1P5B/n7/7P/5PPK/8' },
      ] },
      { clave: 'sacrificio', icono: '!!', pasos: [
        { tipo: 'mate', en: 2, fen: 'r2r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1' },
        { tipo: 'mate', en: 2, fen: '1k6/ppp4P/8/8/6Q1/8/b4PPP/b5K1' },
        { tipo: 'mate', en: 2, fen: 'r6k/6pp/7N/8/2Q5/8/5PPP/6K1' },
      ] },
      { clave: 'mate3', icono: '#3', pasos: [
        { tipo: 'linea', fen: '7k/n1Q3pp/8/1q6/1b6/7P/5PPK/8', linea: ['c7d8', 'b5e8', 'd8e8', 'b4f8', 'e8f8'] },
        { tipo: 'linea', fen: '1R3rk1/5ppp/2B5/3b4/6Q1/8/PPP5/2Kn4', linea: ['b8f8', 'g8f8', 'g4b4', 'f8g8', 'b4b8'] },
        { tipo: 'linea', fen: '8/1R4pk/6Rp/8/qr6/8/p4PPP/2b3K1', linea: ['b7g7', 'h7h8', 'g7g8', 'h8h7', 'g6g7'] },
      ] },
      { clave: 'mate4', icono: '#4', pasos: [
        { tipo: 'linea', fen: '2k5/ppp5/7r/2Q5/7b/8/2B2PPP/6K1', linea: ['c2f5', 'h6e6', 'f5e6', 'c8b8', 'c5f8', 'h4d8', 'f8d8'] },
        { tipo: 'linea', fen: '4k3/n4ppp/Q7/6B1/q7/8/5PPP/6K1', linea: ['a6a4', 'e8f8', 'a4b4', 'f8g8', 'b4b8', 'a7c8', 'b8c8'] },
        { tipo: 'linea', fen: '1Q6/p3kpp1/5Nb1/8/rr6/8/5PPP/6K1', linea: ['b8e5', 'e7d8', 'e5d6', 'd8c8', 'd6c6', 'c8d8', 'c6d7'] },
      ] },
      { clave: 'final', icono: 'wk', pasos: [
        { tipo: 'linea', fen: '8/p1r2R1p/1p5R/3k4/8/1brP3P/5PPK/8', linea: ['f7f5', 'd5d4', 'h6d6', 'b3d5', 'f5d5'] },
        { tipo: 'linea', fen: '4k3/5ppp/6Pr/5R1p/6q1/3R3P/5PP1/6K1', linea: ['g6f7', 'e8f8', 'd3d8', 'f8e7', 'f7f8q', 'e7e6', 'f8f7'] },
        { tipo: 'linea', fen: '4k3/3p1pp1/qQ6/1P6/2R4b/r7/PPP5/2K5', linea: ['c4e4', 'e8f8', 'b6b8', 'a6c8', 'b8c8', 'h4d8', 'c8d8'] },
      ] },
    ],
  },
]

export const ETAPAS = BLOQUES.flatMap((b) => b.etapas)
for (const etapa of ETAPAS) etapa.pasos.push({ tipo: 'partido' })

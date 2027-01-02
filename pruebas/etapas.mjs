// Resuelve los 90 ejercicios de "Aprender" y revisa sus textos. Se ejecuta con: npm test
import { Chess } from 'chess.js'
import { ETAPAS } from '../src/aprender/etapas.js'
import { empezar, opciones, aplicar, resolver, puntuar } from '../src/aprender/paso.js'
import { PREGUNTAS, SI_TODO_BIEN } from '../src/aprender/preguntas.js'
import { ENTRENADORES } from '../src/aprender/entrenador.js'
import { APRENDER } from '../src/aprender/textos.js'

const errores = []
const exigir = (cierto, aviso) => { if (!cierto) errores.push(aviso) }

exigir(ETAPAS.length === 30, `Hay ${ETAPAS.length} etapas, no 30`)
exigir(new Set(ETAPAS.map((e) => e.clave)).size === ETAPAS.length, 'Hay claves de etapa repetidas')

for (const [n, etapa] of ETAPAS.entries()) {
  const nombre = `${n + 1}. ${etapa.clave}`
  exigir(etapa.pasos.length === 4 && etapa.pasos[3].tipo === 'partido', `${nombre}: deben ser 3 ejercicios y un partido`)

  for (const idioma of ['es', 'en']) {
    const texto = APRENDER[idioma].etapas[etapa.clave]
    exigir(texto?.titulo && texto.lema && texto.fin && texto.metas?.length === 3, `${nombre}: faltan textos en "${idioma}"`)
  }

  for (const [i, paso] of etapa.pasos.slice(0, 3).entries()) {
    const aqui = `${nombre}, ejercicio ${i + 1}`
    if (paso.tipo === 'casillas') {
      exigir(paso.objetivos.every((c) => /^[a-h][1-8]$/.test(c)), `${aqui}: hay una casilla que no existe`)
      continue
    }
    const camino = resolver(paso, empezar(paso), 15000)
    if (!camino) {
      errores.push(`${aqui}: no tiene solución`)
      continue
    }
    // Se juega la solución entera: debe acabar bien y valer 3 estrellas
    let estado = empezar(paso)
    let r
    for (const jugada of camino) {
      exigir(opciones(paso, estado, jugada.from).some((j) => j.to === jugada.to), `${aqui}: el tablero no deja hacer ${jugada.from}-${jugada.to}`)
      r = aplicar(paso, estado, jugada)
      estado = r.estado
    }
    exigir(r.fin === 'bien', `${aqui}: la solución no termina bien`)
    exigir(puntuar(paso, camino.length, false) === 3, `${aqui}: la mejor solución tiene ${camino.length} jugadas y no da 3 estrellas`)
    exigir(!paso.min || paso.min === camino.length, `${aqui}: min es ${paso.min}, pero se resuelve en ${camino.length}`)
  }
}

// La prueba de nivel: las etapas van en orden, y solo la primera opción es correcta
const probar = (chess, jugada, mirar) => {
  chess.move(jugada)
  const r = mirar(chess)
  chess.undo()
  return r
}
const todas = (chess) => chess.moves({ verbose: true })
const mateEn = (chess, n) => chess.isCheckmate() || (n > 0 && !chess.isGameOver() &&
  todas(chess).every((negra) => probar(chess, negra, () => todas(chess).some((blanca) => probar(chess, blanca, () => mateEn(chess, n - 1))))))
const ganaPieza = (chess, tipo) => todas(chess).every((negra) => probar(chess, negra, () => todas(chess).some((j) => j.captured === tipo)))

let anterior = -1
for (const { etapa, fen, jugadas, mate, gana } of PREGUNTAS.flat()) {
  const aqui = `Prueba de nivel, ${etapa}`
  const n = ETAPAS.findIndex((e) => e.clave === etapa)
  exigir(n > anterior, `${aqui}: la etapa no existe o no va en orden`)
  anterior = n
  for (const idioma of ['es', 'en']) {
    const texto = APRENDER[idioma].preguntas[etapa]
    exigir(texto?.texto && (jugadas ?? texto.opciones)?.length === 3, `${aqui}: faltan textos u opciones en "${idioma}"`)
  }
  for (const [i, jugada] of (jugadas ?? []).entries()) {
    const chess = new Chess(`${fen} w - - 0 1`)
    const sirve = probar(chess, { from: jugada.slice(0, 2), to: jugada.slice(2) }, () => (mate ? mateEn(chess, mate - 1) : ganaPieza(chess, gana)))
    exigir(sirve === (i === 0), `${aqui}: ${jugada} ${sirve ? 'también sirve' : 'no sirve'}`)
  }
}
exigir(ETAPAS.some((e) => e.clave === SI_TODO_BIEN), 'Prueba de nivel: la etapa final no existe')

for (const clave of ENTRENADORES) {
  for (const idioma of ['es', 'en']) {
    const texto = APRENDER[idioma].entrenadores[clave]
    exigir(texto?.nombre && texto.saludo, `Entrenador ${clave}: falta su presentación en "${idioma}"`)
  }
}

for (const clave of Object.keys(APRENDER.es)) exigir(clave in APRENDER.en, `Falta "${clave}" en inglés`)

if (errores.length) {
  console.error(errores.join('\n'))
  process.exit(1)
}
console.log('Todo bien: 30 etapas, 90 ejercicios resueltos y textos completos en los dos idiomas.')

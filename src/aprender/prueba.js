// La prueba de nivel en pantalla. Las preguntas y cómo se decide el nivel están en preguntas.js.
import { $, crear } from '../utiles.js'
import { t } from '../textos.js'
import { BLOQUES, ETAPAS } from './etapas.js'
import { PREGUNTAS, SI_TODO_BIEN } from './preguntas.js'
import { decir, repetirVoz } from './entrenador.js'
import { guardarNivel } from './progreso.js'
import { tablero, darTablero, limpiar, senalar, flecha, esperar } from './tablero.js'

const SALIDA = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'
const TOTAL = PREGUNTAS.flat().length

let grupo = 0 // qué par de preguntas
let turno = 0 // cuál del par
let falladas = [] // las etapas de las preguntas falladas de este par
let titulo = () => ''
let respuestas = [] // los botones que se ofrecen: [texto, acción, clase]

function rotular(texto) {
  titulo = texto
  $('titulo-etapa').textContent = texto()
}

function ofrecer(lista) {
  respuestas = lista
  $('respuestas').classList.toggle('parejas', lista.length === 4)
  $('respuestas').replaceChildren(...lista.map(([texto, accion, clase = '']) => {
    const boton = crear('button', clase, texto())
    if (accion) boton.addEventListener('click', accion)
    else boton.disabled = true
    return boton
  }))
}

export function abrirPrueba() {
  darTablero({ jugadas: () => [] }) // aquí se contesta con los botones, no moviendo
  tablero.setPosition(SALIDA)
  rotular(() => t().tituloPruebaInicio)
  decir(() => t().saludoPrueba)
  ofrecer([
    [() => t().nunca, () => acabar(ETAPAS[0].clave)],
    [() => t().algo, () => preguntar(0, 0), 'destacado'],
  ])
}

export const cerrarPrueba = () => darTablero(null)

function preguntar(nuevoGrupo, nuevoTurno) {
  grupo = nuevoGrupo
  turno = nuevoTurno
  if (turno === 0) falladas = []
  const { etapa, fen, marca, jugadas } = PREGUNTAS[grupo][turno]
  const numero = grupo * 2 + turno + 1
  limpiar()
  tablero.setPosition(fen)
  if (marca) senalar(marca)
  rotular(() => t().tituloPrueba(numero, TOTAL))
  decir(() => t().preguntas[etapa].texto)

  // La primera opción es la correcta: se barajan para que no se note
  const orden = [0, 1, 2].map((n) => [Math.random(), n]).sort((a, b) => a[0] - b[0]).map(([, n]) => n)
  const opcion = (n) => {
    if (!jugadas) return () => t().preguntas[etapa].opciones[n]
    const pieza = tablero.getPiece(jugadas[n].slice(0, 2))[1]
    return () => t().opcionJugada(t().nombres[pieza], jugadas[n].slice(2))
  }
  const textos = orden.map((n) => [n, opcion(n)])
  const elegir = (elegida) => {
    ofrecer([
      ...textos.map(([n, texto]) => [texto, null, n === 0 ? 'correcta' : n === elegida ? 'errada' : '']),
      [() => t().noLoSe, null, 'suave'],
    ])
    contestar(elegida === 0)
  }
  ofrecer([
    ...textos.map(([n, texto]) => [texto, () => elegir(n)]),
    [() => t().noLoSe, () => elegir(-1), 'suave'],
  ])
}

// Enseña la respuesta buena un momento y sigue
async function contestar(bien) {
  const { etapa, jugadas } = PREGUNTAS[grupo][turno]
  const elogio = turno
  if (!bien) falladas.push(etapa)
  if (jugadas) flecha({ from: jugadas[0].slice(0, 2), to: jugadas[0].slice(2) })
  decir(() => (bien ? t().pruebaBien[elogio] : t().pruebaMal), bien ? 'bien' : '')
  if (!await esperar(bien ? 1300 : 2200)) return

  if (turno < PREGUNTAS[grupo].length - 1) preguntar(grupo, turno + 1)
  else if (falladas.length) acabar(falladas.length > 1 ? BLOQUES[grupo].etapas[0].clave : falladas[0])
  else if (PREGUNTAS[grupo + 1]) preguntar(grupo + 1, 0)
  else acabar(SI_TODO_BIEN)
}

function acabar(clave) {
  guardarNivel(clave)
  const numero = ETAPAS.findIndex((e) => e.clave === clave) + 1
  limpiar()
  tablero.setPosition(SALIDA)
  rotular(() => t().tituloPruebaInicio)
  decir(() => t().resultado(numero, t().etapas[clave].titulo), 'bien')
  ofrecer([
    [() => t().irEtapa(numero), () => { location.hash = `aprender/${clave}` }, 'destacado'],
    [() => t().verCamino, () => { location.hash = 'aprender' }],
  ])
}

export function traducirPrueba() {
  rotular(titulo)
  repetirVoz()
  ofrecer(respuestas)
}

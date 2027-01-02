// El juego: la partida, su tablero y los textos que la acompañan.
//
// Sin modo, juegan dos personas en el mismo móvil. Los otros modos (contra-maquina.js y salon.js)
// son un objeto con lo que cambia; todo es opcional:
//   miColor()          'w' o 'b'; si falta, juegan los dos en este móvil
//   nombres()          { w, b }: cómo se llama cada jugador
//   icono              la pieza del rival ("n" = caballo); si falta, su rey
//   puedoMover()       false si no te toca
//   alCoger(casilla)   al coger una pieza tuya
//   alMover(jugada)    justo antes de hacer tu jugada
//   alGuardar()        cada vez que cambia la partida
//   alJugar()          después de cada jugada, cuando ya se ve en el tablero
//   puedoReiniciar()   false si ahora no se puede empezar otra
//   nueva()            lo que hace "Nueva partida"
//   alTraducir()       al cambiar de idioma
//   alCerrar()         al pasar a otro modo
import { Chess } from 'chess.js'
import { INPUT_EVENT_TYPE } from 'cm-chessboard/src/Chessboard.js'
import { MARKER_TYPE } from 'cm-chessboard/src/extensions/markers/Markers.js'
import { crearTablero, preguntarPieza, cerrarPregunta } from './tablero.js'
import { destellos } from './destellos.js'
import { preguntar } from './dialogo.js'
import { t } from './textos.js'
import { $, pieza } from './utiles.js'

export const partida = new Chess() // chess.js guarda la partida y sabe qué es legal
export const tablero = crearTablero($('tablero'), { posicion: partida.fen() })

let modo = null
let abajo = 'w' // el color que se ve en la parte de abajo

export function ponerModo(nuevo) {
  modo?.alCerrar?.()
  modo = nuevo
  abajo = modo?.miColor() ?? 'w'
  tablero.setOrientation(abajo)
  ponerAviso(() => '')
}

// Cambia al empezar otra partida o deshacer, para descartar lo que llegue tarde
let tanda = 0
export const tandaActual = () => tanda

const otro = (color) => (color === 'w' ? 'b' : 'w')

// 1. Lo que se ve alrededor del tablero: el turno, los dos jugadores y el cartel del final
function resumen() {
  if (partida.isCheckmate()) return t().mate(t()[otro(partida.turn())])
  if (partida.isStalemate()) return t().ahogado
  if (partida.isDraw()) return t().tablas
  const color = t()[partida.turn()]
  return partida.isCheck() ? t().jaque(color) : t().turno(color)
}

const ORDEN = 'qrbnp'
function pintarJugador(sitio, color, historia) {
  const placa = $(sitio)
  const rival = modo !== null && color !== modo.miColor()
  const presas = historia.filter((j) => j.captured && j.color === color).map((j) => j.captured)
  presas.sort((x, y) => ORDEN.indexOf(x) - ORDEN.indexOf(y))
  placa.classList.toggle('turno', partida.turn() === color && !partida.isGameOver())
  placa.querySelector('.medalla').replaceChildren(pieza(color + ((rival && modo.icono?.()) || 'k')))
  placa.querySelector('.nombre').textContent = modo?.nombres()[color] ?? t()[color]
  placa.querySelector('.presas').replaceChildren(...presas.map((p) => pieza(otro(color) + p)))
}

function pintarAlrededor() {
  const historia = partida.history({ verbose: true })
  $('estado').textContent = resumen()
  pintarJugador('arriba', otro(abajo), historia)
  pintarJugador('abajo', abajo, historia)
  rotularFinal()
}

function rotularFinal() {
  const ganador = partida.isCheckmate() ? otro(partida.turn()) : null
  const titulo = !ganador ? t().finTablas
    : !modo ? t().finMate : ganador === modo.miColor() ? t().hasGanado : t().hasPerdido
  $('final').querySelector('.trofeo').replaceChildren(...(ganador ? [ganador] : ['w', 'b']).map((c) => pieza(`${c}k`)))
  $('final').querySelector('h2').textContent = titulo
  $('final').querySelector('p').textContent = ganador && !modo ? t().ganan(t()[ganador]) : resumen()
}

// El aviso se guarda como función para poder repetirlo en el otro idioma
let textoAviso = () => ''
export function ponerAviso(texto) {
  textoAviso = texto
  $('aviso').textContent = texto()
}

export function traducirJuego() {
  $('aviso').textContent = textoAviso()
  pintarAlrededor()
  modo?.alTraducir?.()
}

// 2. Las jugadas
export function senalar({ from, to }) {
  quitarPista()
  tablero.addMarker(MARKER_TYPE.framePrimary, from)
  tablero.addMarker(MARKER_TYPE.framePrimary, to)
}
export const quitarPista = () => tablero.removeMarkers(MARKER_TYPE.framePrimary)

// Hace la jugada en las reglas y después actualiza la pantalla
export async function jugar(jugada) {
  const estaTanda = tanda
  const hecha = partida.move(jugada)
  quitarPista()
  modo?.alGuardar?.()
  pintarAlrededor()
  // Espera a que termine la animación (necesario para enroque y captura al paso)
  await tablero.state.moveInputProcess
  if (estaTanda !== tanda) return
  await tablero.setPosition(partida.fen(), true)
  if (estaTanda !== tanda) return
  if (hecha.captured) destellos(hecha.to)
  $('final').hidden = !partida.isGameOver()
  modo?.alJugar?.()
}

function jugarLaMia(jugada) {
  modo?.alMover?.(jugada)
  jugar(jugada)
}

// Lo que pasa cuando alguien toca o arrastra una pieza
function alMover(evento) {
  if (evento.type === INPUT_EVENT_TYPE.moveInputStarted) {
    if (modo?.puedoMover?.() === false) return false
    const jugadas = partida.moves({ square: evento.squareFrom, verbose: true })
    tablero.addLegalMovesMarkers(jugadas)
    if (jugadas.length > 0) modo?.alCoger?.(evento.squareFrom)
    return jugadas.length > 0 // false: esa pieza no se puede mover ahora
  }

  if (evento.type === INPUT_EVENT_TYPE.validateMoveInput) {
    tablero.removeLegalMovesMarkers()
    const { squareFrom: from, squareTo: to } = evento
    const jugada = partida.moves({ square: from, verbose: true }).find((j) => j.to === to)
    if (!jugada) return false
    if (!jugada.promotion) {
      jugarLaMia({ from, to })
      return true
    }
    preguntarPieza(tablero, to, partida.turn(), (promotion) => {
      if (promotion) jugarLaMia({ from, to, promotion })
      else tablero.setPosition(partida.fen())
    })
    return true
  }

  if (evento.type === INPUT_EVENT_TYPE.moveInputCanceled) tablero.removeLegalMovesMarkers()
}

// 3. Cambiar de posición de golpe: otra partida, deshacer o la que manda el rival
export function cambiarPartida(cambio) {
  cambio()
  tanda++
  modo?.alGuardar?.()
  cerrarPregunta(tablero)
  tablero.cancelMoveInput() // suelta la pieza que estuviera cogida
  tablero.removeLegalMovesMarkers()
  quitarPista()
  tablero.setPosition(partida.fen(), true)
  pintarAlrededor()
  $('final').hidden = !partida.isGameOver()
}

export const reiniciar = () => cambiarPartida(() => partida.reset())
export const empezada = () => partida.history().length > 0

// Antes de tirar una partida a medias, se pregunta
export const puedoEmpezar = async () => !empezada() || partida.isGameOver() || preguntar(t().preguntaNueva)

async function otraPartida() {
  if (modo?.puedoReiniciar?.() === false || !await puedoEmpezar()) return
  if (modo) modo.nueva()
  else reiniciar()
}

export function iniciarJuego() {
  tablero.enableMoveInput(alMover)
  $('nueva').addEventListener('click', otraPartida)
  $('otra').addEventListener('click', otraPartida)
  $('ver-tablero').addEventListener('click', () => { $('final').hidden = true })
}

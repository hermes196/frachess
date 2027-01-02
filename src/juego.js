// El juego: la partida, su tablero y los textos que la acompañan.
//
// Sin modo, juegan dos personas en el mismo móvil. Los otros modos (contra-maquina.js y salon.js)
// son un objeto con lo que cambia; todo es opcional:
//   puedoMover()       false si no te toca
//   alCoger(casilla)   al coger una pieza tuya
//   alMover(jugada)    justo antes de hacer tu jugada
//   alGuardar()        cada vez que cambia la partida
//   alJugar()          después de cada jugada, cuando ya se ve en el tablero
//   puedoReiniciar()   false si ahora no se puede empezar otra
//   nueva()            lo que hace "Nueva partida"
//   alTraducir()       al cambiar de idioma
import { Chess } from 'chess.js'
import { INPUT_EVENT_TYPE } from 'cm-chessboard/src/Chessboard.js'
import { MARKER_TYPE } from 'cm-chessboard/src/extensions/markers/Markers.js'
import { crearTablero, preguntarPieza, cerrarPregunta } from './tablero.js'
import { destellos } from './destellos.js'
import { t } from './textos.js'
import { $ } from './utiles.js'

export const partida = new Chess() // chess.js guarda la partida y sabe qué es legal
export const tablero = crearTablero($('tablero'), { posicion: partida.fen() })

let modo = null
export const ponerModo = (nuevo) => { modo = nuevo }

// Cambia al empezar otra partida o deshacer, para descartar lo que llegue tarde
let tanda = 0
export const tandaActual = () => tanda

// 1. Los textos: turno, jaque o final de partida, y el aviso de encima
function mostrarEstado() {
  const color = t()[partida.turn()]
  const rival = t()[partida.turn() === 'w' ? 'b' : 'w']

  if (partida.isCheckmate()) $('estado').textContent = t().mate(rival)
  else if (partida.isStalemate()) $('estado').textContent = t().ahogado
  else if (partida.isDraw()) $('estado').textContent = t().tablas
  else if (partida.isCheck()) $('estado').textContent = t().jaque(color)
  else $('estado').textContent = t().turno(color)
}

// El aviso se guarda como función para poder repetirlo en el otro idioma
let textoAviso = () => ''
export function ponerAviso(texto) {
  textoAviso = texto
  $('aviso').textContent = texto()
}

export function traducirJuego() {
  $('aviso').textContent = textoAviso()
  mostrarEstado()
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
  mostrarEstado()
  // Espera a que termine la animación (necesario para enroque y captura al paso)
  await tablero.state.moveInputProcess
  if (estaTanda !== tanda) return
  await tablero.setPosition(partida.fen(), true)
  if (estaTanda !== tanda) return
  if (hecha.captured) destellos(hecha.to)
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
  mostrarEstado()
}

export const reiniciar = () => cambiarPartida(() => partida.reset())
export const empezada = () => partida.history().length > 0

export function iniciarJuego() {
  tablero.enableMoveInput(alMover)
  $('nueva').addEventListener('click', () => {
    if (modo?.puedoReiniciar?.() === false) return
    if (empezada() && !confirm(t().preguntaNueva)) return
    if (modo?.nueva) modo.nueva()
    else reiniciar()
  })
}

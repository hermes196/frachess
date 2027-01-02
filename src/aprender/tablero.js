// El tablero de "Aprender". Es uno solo: lo comparten ejercicios, partidos y prueba de nivel.
// Quien lo usa en cada momento es el "jugador", un objeto con:
//   jugadas(casilla)  las jugadas posibles desde ahí; [] si ahora no se puede mover
//   alCoger(casilla)  opcional: lo que pasa al coger una pieza
//   hacer(jugada)     lo que pasa al mover
//   posicion()        la posición actual, por si se cancela una coronación
//   tocar(casilla)    opcional: lo que pasa al tocar una casilla
import { INPUT_EVENT_TYPE } from 'cm-chessboard/src/Chessboard.js'
import { MARKER_TYPE } from 'cm-chessboard/src/extensions/markers/Markers.js'
import { Arrows, ARROW_TYPE } from 'cm-chessboard/src/extensions/arrows/Arrows.js'
import 'cm-chessboard/assets/extensions/arrows/arrows.css'
import { crearTablero, preguntarPieza, cerrarPregunta } from '../tablero.js'
import { $, pausa } from '../utiles.js'

const ESTRELLA = { class: 'marker-estrella', slice: 'markerEstrella' }

export let tablero = null
let jugador = null

// Se crea la primera vez que hace falta
function preparar() {
  if (tablero) return
  tablero = crearTablero($('tablero-aprender'), { extensiones: [{ class: Arrows }] })
  tablero.enableMoveInput(alMover, 'w')
  $('tablero-aprender').addEventListener('pointerdown', (e) => {
    const casilla = e.target.closest('[data-square]')?.dataset.square
    if (casilla) jugador?.tocar?.(casilla)
  })
}

// Cambia quién usa el tablero, y lo deja limpio. Con null, nadie puede mover.
export function darTablero(nuevo) {
  preparar()
  jugador = nuevo
  cerrarPregunta(tablero)
  tablero.cancelMoveInput() // suelta la pieza que estuviera cogida
  tablero.removeLegalMovesMarkers()
  limpiar()
}

function alMover(evento) {
  if (evento.type === INPUT_EVENT_TYPE.moveInputStarted) {
    const jugadas = jugador?.jugadas(evento.squareFrom) ?? []
    tablero.addLegalMovesMarkers(jugadas)
    jugador?.alCoger?.(evento.squareFrom, jugadas)
    return jugadas.length > 0
  }
  if (evento.type === INPUT_EVENT_TYPE.validateMoveInput) {
    tablero.removeLegalMovesMarkers()
    const { squareFrom: from, squareTo: to } = evento
    const jugada = jugador?.jugadas(from).find((j) => j.to === to)
    if (!jugada) return false
    if (!jugada.promotion) {
      jugador.hacer({ from, to })
      return true
    }
    const este = jugador
    preguntarPieza(tablero, to, 'w', (promotion) => {
      if (este !== jugador) return
      if (promotion) jugador.hacer({ from, to, promotion })
      else tablero.setPosition(jugador.posicion())
    })
    return true
  }
  if (evento.type === INPUT_EVENT_TYPE.moveInputCanceled) tablero.removeLegalMovesMarkers()
}

export function limpiar() {
  tablero.removeArrows()
  tablero.removeMarkers()
}

export const senalar = (casilla) => tablero.addMarker(MARKER_TYPE.framePrimary, casilla)
export const dejarDeSenalar = () => tablero.removeMarkers(MARKER_TYPE.framePrimary)
export const sombrear = (casilla) => tablero.addMarker(MARKER_TYPE.square, casilla)
export const flecha = ({ from, to }) => tablero.addArrow(ARROW_TYPE.success, from, to)
export const flechaRoja = ({ from, to }) => tablero.addArrow(ARROW_TYPE.danger, from, to)

// Las estrellas que quedan: "e4", o "Qd1" si solo vale con la dama
export function pintarEstrellas(estrellas) {
  tablero.removeMarkers(ESTRELLA)
  for (const e of estrellas) tablero.addMarker(ESTRELLA, e.slice(-2))
}

// Las dos esperas devuelven false si entretanto ha cambiado el jugador: entonces no hay que seguir.
export const usaTablero = (quien) => quien === jugador

export async function esperar(ms) {
  const este = jugador
  await pausa(ms)
  return usaTablero(este)
}

// Lleva las piezas a la posición nueva. La animación de tu dedo tiene que acabar antes
// (necesario para el enroque y la captura al paso).
export async function animarHasta(fen) {
  const este = jugador
  await tablero.state.moveInputProcess
  if (!usaTablero(este)) return false
  await tablero.setPosition(fen, true)
  return usaTablero(este)
}

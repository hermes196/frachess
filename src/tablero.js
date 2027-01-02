// El dibujo del tablero de bambú, igual en el juego y en "Aprender".
// cm-chessboard solo pinta y recoge los toques; las reglas las pone quien lo usa.
import { Chessboard } from 'cm-chessboard/src/Chessboard.js'
import { Markers } from 'cm-chessboard/src/extensions/markers/Markers.js'
import {
  PromotionDialog,
  PROMOTION_DIALOG_RESULT_TYPE,
} from 'cm-chessboard/src/extensions/promotion-dialog/PromotionDialog.js'
import 'cm-chessboard/assets/chessboard.css'
import 'cm-chessboard/assets/extensions/markers/markers.css'
import 'cm-chessboard/assets/extensions/promotion-dialog/promotion-dialog.css'

export function crearTablero(caja, { posicion, extensiones = [] } = {}) {
  return new Chessboard(caja, {
    position: posicion,
    assetsUrl: `${import.meta.env.BASE_URL}assets/`,
    style: { cssClass: 'bambu', pieces: { file: 'pieces/frachess.svg' } },
    extensions: [{ class: Markers }, { class: PromotionDialog }, ...extensiones],
  })
}

// Un peón llega al final: pregunta en qué se convierte ('q', 'r', 'b', 'n') o null si se cancela
export function preguntarPieza(tablero, casilla, color, alElegir) {
  tablero.showPromotionDialog(casilla, color, ({ type, piece }) => {
    alElegir(type === PROMOTION_DIALOG_RESULT_TYPE.pieceSelected ? piece.charAt(1) : null)
  })
}

// Cierra esa pregunta sin contestar, al cambiar de partida
export function cerrarPregunta(tablero) {
  if (!tablero.isPromotionDialogShown()) return
  tablero.extensions.find((e) => e instanceof PromotionDialog).setDisplayState('hidden')
}

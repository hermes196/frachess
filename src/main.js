import { Chess } from 'chess.js'
import { Chessboard, INPUT_EVENT_TYPE } from 'cm-chessboard/src/Chessboard.js'
import { Markers } from 'cm-chessboard/src/extensions/markers/Markers.js'
import {
  PromotionDialog,
  PROMOTION_DIALOG_RESULT_TYPE,
} from 'cm-chessboard/src/extensions/promotion-dialog/PromotionDialog.js'
import 'cm-chessboard/assets/chessboard.css'
import 'cm-chessboard/assets/extensions/markers/markers.css'
import 'cm-chessboard/assets/extensions/promotion-dialog/promotion-dialog.css'
import { conectar } from './red.js'
import './style.css'

// 1. Las reglas: chess.js guarda la partida y sabe qué es legal
const partida = new Chess()

// 2. El dibujo: cm-chessboard solo pinta el tablero y recoge los toques
const tablero = new Chessboard(document.getElementById('tablero'), {
  position: partida.fen(),
  assetsUrl: `${import.meta.env.BASE_URL}assets/`,
  style: { pieces: { file: 'pieces/frachess.svg' } },
  extensions: [{ class: Markers }, { class: PromotionDialog }],
})

const estado = document.getElementById('estado')
const aviso = document.getElementById('aviso')
const invitacion = document.getElementById('invitacion')
const enlace = document.getElementById('enlace')

// Partida entre dos móviles: la dirección lleva ?sala=...
// Quien crea la sala juega con blancas; quien abre el enlace, con negras.
const sala = new URLSearchParams(location.search).get('sala')
const anfitrion = sala !== null && leer(`sala-${sala}`) !== null
const miColor = sala === null ? null : anfitrion ? 'w' : 'b'
let red = null

// Guardado mínimo, para no perder la partida si el iPhone recarga la página
function leer(clave) {
  try { return localStorage.getItem(clave) } catch { return null }
}
function escribir(clave, valor) {
  try { localStorage.setItem(clave, valor) } catch { /* sin guardado */ }
}
function guardar() {
  if (anfitrion) escribir(`sala-${sala}`, partida.pgn())
}

// 3. El texto de arriba: turno, jaque o final de partida
function mostrarEstado() {
  const turno = partida.turn() === 'w' ? 'blancas' : 'negras'
  const rival = partida.turn() === 'w' ? 'negras' : 'blancas'

  if (partida.isCheckmate()) estado.textContent = `Jaque mate. Ganan las ${rival}.`
  else if (partida.isStalemate()) estado.textContent = 'Tablas por ahogado.'
  else if (partida.isDraw()) estado.textContent = 'Tablas.'
  else if (partida.isCheck()) estado.textContent = `Jaque. Juegan las ${turno}.`
  else estado.textContent = `Juegan las ${turno}.`
}

// 4. Hace la jugada en las reglas y después actualiza la pantalla
async function jugar(jugada) {
  partida.move(jugada)
  guardar()
  mostrarEstado()
  // Espera a que termine la animación (necesario para enroque y captura al paso)
  await tablero.state.moveInputProcess
  await tablero.setPosition(partida.fen(), true)
}

// 5. Lo que pasa cuando alguien toca o arrastra una pieza
function alMover(evento) {
  if (evento.type === INPUT_EVENT_TYPE.moveInputStarted) {
    const jugadas = partida.moves({ square: evento.squareFrom, verbose: true })
    tablero.addLegalMovesMarkers(jugadas)
    if (sala !== null && (partida.turn() !== miColor || !red.conectado())) {
      tablero.removeLegalMovesMarkers()
      return false // no es tu turno o falta el rival
    }
    return jugadas.length > 0 // false: esa pieza no se puede mover ahora
  }

  if (evento.type === INPUT_EVENT_TYPE.validateMoveInput) {
    tablero.removeLegalMovesMarkers()
    const { squareFrom: from, squareTo: to } = evento
    const jugada = partida
      .moves({ square: from, verbose: true })
      .find((j) => j.to === to)
    if (!jugada) return false

    if (jugada.promotion) {
      // Un peón llega al final: hay que elegir pieza
      tablero.showPromotionDialog(to, partida.turn(), (resultado) => {
        if (resultado.type === PROMOTION_DIALOG_RESULT_TYPE.pieceSelected) {
          jugarYEnviar({ from, to, promotion: resultado.piece.charAt(1) })
        } else {
          tablero.setPosition(partida.fen())
        }
      })
    } else {
      jugarYEnviar({ from, to })
    }
    return true
  }

  if (evento.type === INPUT_EVENT_TYPE.moveInputCanceled) {
    tablero.removeLegalMovesMarkers()
  }
}

function jugarYEnviar(jugada) {
  // El número de jugada permite detectar si un móvil se ha quedado atrás
  red?.enviar({ tipo: 'jugada', jugada, numero: partida.history().length })
  jugar(jugada)
}

function pintar() {
  tablero.removeLegalMovesMarkers()
  tablero.setPosition(partida.fen(), true)
  mostrarEstado()
}

function reiniciar() {
  partida.reset()
  guardar()
  pintar()
}

// Mensajes que llegan del otro móvil. El anfitrión tiene la partida buena.
function alRecibir(mensaje) {
  if (mensaje.tipo === 'jugada') {
    const esSuTurno = partida.turn() !== miColor
    if (esSuTurno && mensaje.numero === partida.history().length) {
      try {
        jugar(mensaje.jugada)
        return
      } catch { /* jugada ilegal: se ignora y se sincroniza abajo */ }
    }
    if (anfitrion) enviarPartida()
  } else if (mensaje.tipo === 'partida' && !anfitrion) {
    partida.loadPgn(mensaje.pgn)
    pintar()
  } else if (mensaje.tipo === 'nueva' && anfitrion) {
    if (confirm('Tu rival pide una partida nueva. ¿Aceptas?')) {
      reiniciar()
      enviarPartida()
    }
  }
}

function enviarPartida() {
  red.enviar({ tipo: 'partida', pgn: partida.pgn() })
}

document.getElementById('nueva').addEventListener('click', () => {
  if (sala !== null && !red.conectado()) return
  if (partida.history().length > 0 && !confirm('¿Empezar una partida nueva?')) return
  if (sala === null) reiniciar()
  else if (anfitrion) {
    reiniciar()
    enviarPartida()
  } else red.enviar({ tipo: 'nueva' })
})

document.getElementById('invitar').addEventListener('click', () => {
  const numeros = crypto.getRandomValues(new Uint32Array(3))
  const nueva = `ajedrez-${Array.from(numeros, (n) => n.toString(36)).join('')}`
  escribir(`sala-${nueva}`, '')
  if (leer(`sala-${nueva}`) === null) {
    alert('Este navegador no permite guardar datos. Sal del modo privado.')
    return
  }
  location.search = `?sala=${nueva}`
})

enlace.addEventListener('click', () => enlace.select())
document.getElementById('compartir').addEventListener('click', () => {
  // El menú de compartir solo existe con https; si no, se copia a mano
  if (navigator.share) navigator.share({ url: location.href }).catch(() => {})
  else enlace.select()
})

tablero.enableMoveInput(alMover)

if (sala === null) {
  aviso.textContent = 'Dos jugadores en este móvil.'
} else {
  document.getElementById('invitar').hidden = true
  if (anfitrion) partida.loadPgn(leer(`sala-${sala}`))
  else tablero.setOrientation('b')
  tablero.setPosition(partida.fen())
  enlace.value = location.href
  aviso.textContent = 'Conectando…'
  red = conectar({
    sala,
    anfitrion,
    alRecibir,
    alConectar: () => anfitrion && enviarPartida(),
    alCambiar: (situacion) => {
      const color = anfitrion ? 'blancas' : 'negras'
      aviso.textContent = situacion === 'conectado'
        ? `Conectado. Tú llevas las ${color}.`
        : anfitrion ? 'Esperando a tu rival. Pásale este enlace:' : 'Buscando a tu rival…'
      invitacion.hidden = !anfitrion || situacion === 'conectado'
    },
  })
}

mostrarEstado()

import { Chess } from 'chess.js'
import { Chessboard, INPUT_EVENT_TYPE } from 'cm-chessboard/src/Chessboard.js'
import { Markers, MARKER_TYPE } from 'cm-chessboard/src/extensions/markers/Markers.js'
import {
  PromotionDialog,
  PROMOTION_DIALOG_RESULT_TYPE,
} from 'cm-chessboard/src/extensions/promotion-dialog/PromotionDialog.js'
import 'cm-chessboard/assets/chessboard.css'
import 'cm-chessboard/assets/extensions/markers/markers.css'
import 'cm-chessboard/assets/extensions/promotion-dialog/promotion-dialog.css'
import { conectar } from './red.js'
import { crearMotor } from './maquina.js'
import { t, idioma, cambiarIdioma } from './textos.js'
import { destellos } from './destellos.js'
import { iniciarAprender, traducirAprender } from './aprender.js'
import { leer, escribir, listaSalones, anotarSalon, borrarSalon, huella } from './salones.js'
import './style.css'

// 1. Las reglas: chess.js guarda la partida y sabe qué es legal
const partida = new Chess()

// 2. El dibujo: cm-chessboard solo pinta el tablero y recoge los toques
const tablero = new Chessboard(document.getElementById('tablero'), {
  position: partida.fen(),
  assetsUrl: `${import.meta.env.BASE_URL}assets/`,
  style: { cssClass: 'bambu', pieces: { file: 'pieces/frachess.svg' } },
  extensions: [{ class: Markers }, { class: PromotionDialog }],
})

const estado = document.getElementById('estado')
const aviso = document.getElementById('aviso')
const consejo = document.getElementById('consejo')
const invitacion = document.getElementById('invitacion')
const enlace = document.getElementById('enlace')

// Partida entre dos móviles: la dirección lleva ?sala=...
// Quien crea la sala juega con blancas; quien abre el enlace, con negras.
const sala = new URLSearchParams(location.search).get('sala')
const anfitrion = sala !== null && leer(`sala-${sala}`) !== null
const miColor = sala === null ? null : anfitrion ? 'w' : 'b'
let red = null
// Partida contra la máquina: { nivel, color del jugador } o null
let maquina = null
let motor = null
// Cambia al empezar otra partida, para descartar respuestas atrasadas
let tanda = 0

function guardar() {
  if (anfitrion) escribir(`sala-${sala}`, partida.pgn())
  if (sala !== null) anotarSalon(sala)
}

// 3. El texto de arriba: turno, jaque o final de partida
function mostrarEstado() {
  const color = t()[partida.turn()]
  const rival = t()[partida.turn() === 'w' ? 'b' : 'w']

  if (partida.isCheckmate()) estado.textContent = t().mate(rival)
  else if (partida.isStalemate()) estado.textContent = t().ahogado
  else if (partida.isDraw()) estado.textContent = t().tablas
  else if (partida.isCheck()) estado.textContent = t().jaque(color)
  else estado.textContent = t().turno(color)
}

// El aviso se guarda como función para poder repetirlo en el otro idioma
let textoAviso = () => ''
function ponerAviso(texto) {
  textoAviso = texto
  aviso.textContent = texto()
}

function traducir() {
  document.documentElement.lang = idioma
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t()[e.dataset.t]
  enlace.setAttribute('aria-label', t().enlace)
  aviso.textContent = textoAviso()
  mostrarEstado()
  if (maquina) mostrarAyudas()
  mostrarSalones()
  traducirAprender()
}

// 4. Hace la jugada en las reglas y después actualiza la pantalla
async function jugar(jugada) {
  const hecha = partida.move(jugada)
  quitarPista()
  guardar()
  mostrarEstado()
  // Espera a que termine la animación (necesario para enroque y captura al paso)
  const estaTanda = tanda
  await tablero.state.moveInputProcess
  await tablero.setPosition(partida.fen(), true)
  if (estaTanda === tanda && hecha.captured) destellos(hecha.to)
  if (estaTanda === tanda) turnoMaquina()
}

async function turnoMaquina() {
  mostrarAyudas()
  if (!maquina || partida.isGameOver() || partida.turn() === maquina.color) return
  const estaTanda = tanda
  ponerAviso(() => t().pensando)
  try {
    const [jugada] = await Promise.all([
      motor.pensar(partida.fen(), maquina.nivel),
      new Promise((listo) => setTimeout(listo, 500)), // para que se vea venir
    ])
    if (estaTanda !== tanda) return
    ponerAviso(describirMaquina)
    jugar(jugada)
  } catch {
    if (estaTanda !== tanda) return
    ponerAviso(() => t().sinMotor)
  }
}

function describirMaquina() {
  return t().maquina(t()[maquina.nivel].toLowerCase(), t()[maquina.color])
}

function empezarContraMaquina() {
  const nivel = document.getElementById('nivel').value
  let color = document.getElementById('color').value
  if (color === 'azar') color = Math.random() < 0.5 ? 'w' : 'b'
  tanda++
  motor?.apagar()
  motor = crearMotor()
  maquina = { nivel, color }
  partida.reset()
  tablero.disableMoveInput()
  tablero.removeLegalMovesMarkers()
  tablero.setOrientation(color)
  tablero.setPosition(partida.fen())
  tablero.enableMoveInput(alMover)
  opciones.hidden = true
  document.getElementById('salir').hidden = false
  ponerAviso(describirMaquina)
  mostrarEstado()
  turnoMaquina()
}

// Ayudas para novatos: solo en el nivel "aprendiz"
const aprendiendo = () => maquina?.nivel === 'aprendiz'

function quitarPista() {
  tablero.removeMarkers(MARKER_TYPE.framePrimary)
}

function mostrarAyudas() {
  const miTurno = aprendiendo() && partida.turn() === maquina.color && !partida.isGameOver()
  document.getElementById('ayudas').hidden = !aprendiendo()
  document.getElementById('pista').disabled = !miTurno
  document.getElementById('deshacer').disabled = !miTurno || partida.history().length < 2
  if (miTurno) consejo.textContent = partida.isCheck() ? t().consejoJaque : t().consejo
  else if (!aprendiendo()) consejo.textContent = ''
}

async function darPista() {
  const estaTanda = tanda
  const posicion = partida.fen()
  consejo.textContent = t().pensando
  try {
    const { from, to } = await motor.pensar(posicion, 'pista')
    if (estaTanda !== tanda || posicion !== partida.fen()) return
    quitarPista()
    tablero.addMarker(MARKER_TYPE.framePrimary, from)
    tablero.addMarker(MARKER_TYPE.framePrimary, to)
    consejo.textContent = t().prueba(t().nombres[partida.get(from).type], from, to)
  } catch {
    consejo.textContent = t().sinMotor
  }
}

// Quita tu última jugada y la respuesta de la máquina
function deshacer() {
  tanda++
  partida.undo()
  partida.undo()
  quitarPista()
  pintar()
  mostrarAyudas()
}

document.getElementById('pista').addEventListener('click', darPista)
document.getElementById('deshacer').addEventListener('click', deshacer)

// 5. Lo que pasa cuando alguien toca o arrastra una pieza
function alMover(evento) {
  if (evento.type === INPUT_EVENT_TYPE.moveInputStarted) {
    const jugadas = partida.moves({ square: evento.squareFrom, verbose: true })
    tablero.addLegalMovesMarkers(jugadas)
    if (sala !== null && (partida.turn() !== miColor || !red.conectado())) {
      tablero.removeLegalMovesMarkers()
      return false // no es tu turno o falta el rival
    }
    if (maquina && partida.turn() !== maquina.color) {
      tablero.removeLegalMovesMarkers()
      return false // está jugando la máquina
    }
    if (aprendiendo() && jugadas.length > 0) {
      quitarPista()
      consejo.textContent = t().piezas[partida.get(evento.squareFrom).type]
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

// El anfitrión decide quién entra: hace falta la palabra y, la primera vez, su permiso
const rechazados = new Set()
let fallos = 0
function admitir({ llave, palabra } = {}) {
  if (typeof llave !== 'string' || llave.length < 8 || rechazados.has(llave)) return 'no'
  if (fallos >= 5 || palabra !== leer(`palabra-${sala}`)) {
    fallos++
    return 'palabra'
  }
  if (llave === leer(`llave-${sala}`)) return 'si'
  if (!confirm(t().entra)) {
    rechazados.add(llave)
    return 'no'
  }
  escribir(`llave-${sala}`, llave)
  return 'si'
}

function miLlave() {
  let llave = leer('llave')
  if (!llave) {
    llave = Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('')
    escribir('llave', llave)
  }
  return llave
}

// Mensajes que llegan del otro móvil. El anfitrión tiene la partida buena.
function alRecibir(mensaje) {
  if (!mensaje || typeof mensaje !== 'object') return
  if (mensaje.tipo === 'jugada') {
    const esSuTurno = partida.turn() !== miColor
    const { from, to, promotion } = mensaje.jugada ?? {}
    // Solo se acepta si es una jugada legal en este momento
    const legal = partida
      .moves({ verbose: true })
      .some((j) => j.from === from && j.to === to && j.promotion === promotion)
    if (esSuTurno && legal && mensaje.numero === partida.history().length) {
      jugar({ from, to, promotion })
      return
    }
    if (anfitrion) enviarPartida()
  } else if (mensaje.tipo === 'rechazo' && !anfitrion) {
    olvidarPalabra()
    alert(mensaje.motivo === 'palabra' ? t().palabraMal : t().noAdmitido)
    location.href = location.pathname
  } else if (mensaje.tipo === 'partida' && !anfitrion) {
    if (typeof mensaje.nombre === 'string') anotarSalon(sala, mensaje.nombre)
    if (typeof mensaje.pgn !== 'string' || mensaje.pgn.length > 20000) return
    try {
      partida.loadPgn(mensaje.pgn)
    } catch {
      return
    }
    pintar()
  } else if (mensaje.tipo === 'nueva' && anfitrion) {
    if (confirm(t().pideNueva)) {
      reiniciar()
      enviarPartida()
    }
  }
}

function enviarPartida() {
  const nombre = listaSalones().find((s) => s.sala === sala)?.nombre
  red.enviar({ tipo: 'partida', pgn: partida.pgn(), nombre })
}

document.getElementById('nueva').addEventListener('click', () => {
  if (sala !== null && !red.conectado()) return
  if (partida.history().length > 0 && !confirm(t().preguntaNueva)) return
  if (maquina) empezarContraMaquina()
  else if (sala === null) reiniciar()
  else if (anfitrion) {
    reiniciar()
    enviarPartida()
  } else red.enviar({ tipo: 'nueva' })
})

document.getElementById('invitar').addEventListener('click', () => {
  const nombre = prompt(t().nombreSalon, t().salonNuevo)
  if (nombre === null) return
  const numeros = crypto.getRandomValues(new Uint32Array(3))
  const nueva = `ajedrez-${Array.from(numeros, (n) => n.toString(36)).join('')}`
  escribir(`sala-${nueva}`, '')
  if (leer(`sala-${nueva}`) === null) {
    alert(t().privado)
    return
  }
  anotarSalon(nueva, nombre.trim() || t().salonNuevo)
  location.search = `?sala=${nueva}`
})

enlace.addEventListener('click', () => enlace.select())
document.getElementById('compartir').addEventListener('click', () => {
  // El menú de compartir solo existe con https; si no, se copia a mano
  if (navigator.share) navigator.share({ url: location.href }).catch(() => {})
  else enlace.select()
})

const opciones = document.getElementById('opciones')
document.getElementById('contra').addEventListener('click', () => {
  opciones.hidden = !opciones.hidden
})
document.getElementById('empezar').addEventListener('click', () => {
  if (partida.history().length > 0 && !confirm(t().preguntaNueva)) return
  empezarContraMaquina()
})
// Volver a dos jugadores: recargar deja todo como al principio
document.getElementById('idioma').addEventListener('click', () => {
  cambiarIdioma()
  traducir()
})
document.getElementById('salir').addEventListener('click', () => {
  if (sala === null && partida.history().length > 0 && !confirm(t().preguntaDejar)) return
  location.href = location.pathname
})

tablero.enableMoveInput(alMover)

function olvidarPalabra() {
  try { sessionStorage.removeItem(`palabra-${sala}`) } catch { /* sin guardado */ }
}

// Pide la palabra secreta. La recuerda solo mientras la pestaña siga abierta.
async function pedirPalabra() {
  let guardada = null
  try { guardada = sessionStorage.getItem(`palabra-${sala}`) } catch { /* sin guardado */ }
  if (guardada) return guardada

  for (;;) {
    const sinPalabra = anfitrion && !leer(`palabra-${sala}`)
    const palabra = prompt(sinPalabra ? t().palabraNueva : t().palabra)
    if (palabra === null) return null
    if (palabra.trim().length < 4) continue
    const marca = await huella(sala, palabra)
    if (sinPalabra) escribir(`palabra-${sala}`, marca)
    if (anfitrion && marca !== leer(`palabra-${sala}`)) {
      alert(t().palabraMal)
      continue
    }
    try { sessionStorage.setItem(`palabra-${sala}`, marca) } catch { /* sin guardado */ }
    return marca
  }
}

async function entrarEnSalon() {
  document.getElementById('invitar').hidden = true
  document.getElementById('contra').hidden = true
  document.getElementById('abrir-aprender').hidden = true
  document.getElementById('salir').hidden = false
  document.getElementById('salir').dataset.t = 'volver'
  if (anfitrion) partida.loadPgn(leer(`sala-${sala}`))
  else tablero.setOrientation('b')
  tablero.setPosition(partida.fen())
  enlace.value = location.href
  ponerAviso(() => t().conectando)
  traducir()

  const palabra = await pedirPalabra()
  if (palabra === null) {
    location.href = location.pathname
    return
  }
  anotarSalon(sala)
  red = conectar({
    sala,
    anfitrion,
    admitir,
    datos: { llave: miLlave(), palabra },
    alRecibir,
    alConectar: () => anfitrion && enviarPartida(),
    alCambiar: (situacion) => {
      ponerAviso(() => situacion === 'conectado'
        ? t().conectado(t()[miColor])
        : anfitrion ? t().esperando : t().buscando)
      invitacion.hidden = !anfitrion || situacion === 'conectado'
    },
  })
}

function mostrarSalones() {
  const lista = document.getElementById('lista')
  const salones = listaSalones()
  lista.replaceChildren(...salones.map(({ sala: id, nombre, fecha }) => {
    const entrar = document.createElement('button')
    entrar.type = 'button'
    const dia = new Date(fecha).toLocaleDateString(idioma, { day: 'numeric', month: 'short' })
    entrar.textContent = `${nombre || t().salonNuevo} · ${dia}`
    entrar.addEventListener('click', () => { location.search = `?sala=${encodeURIComponent(id)}` })

    const quitar = document.createElement('button')
    quitar.type = 'button'
    quitar.textContent = '✕'
    quitar.setAttribute('aria-label', t().borrar)
    quitar.addEventListener('click', () => {
      if (!confirm(t().preguntaBorrar)) return
      borrarSalon(id)
      mostrarSalones()
    })

    const fila = document.createElement('li')
    fila.append(entrar, quitar)
    return fila
  }))
  document.getElementById('salones').hidden = sala !== null || salones.length === 0
}

if (sala === null) {
  ponerAviso(() => t().local)
} else {
  entrarEnSalon()
}

if (sala === null) iniciarAprender()
traducir()

// Sin esto, el iPhone no ilumina los botones al tocarlos
document.addEventListener('touchstart', () => {}, { passive: true })

// El modo entre dos móviles. La dirección lleva ?sala=...
// Quien crea la sala (el anfitrión) juega con blancas y guarda la partida buena;
// quien abre el enlace juega con negras.
import { conectar } from './red.js'
import { leer, escribir } from './almacen.js'
import { listaSalones, anotarSalon, huella } from './salones.js'
import { partida, tablero, jugar, ponerAviso, ponerModo, reiniciar, cambiarPartida } from './juego.js'
import { t } from './textos.js'
import { $ } from './utiles.js'

export const sala = new URLSearchParams(location.search).get('sala')
const anfitrion = sala !== null && leer(`sala-${sala}`) !== null
const miColor = anfitrion ? 'w' : 'b'
let red = null

const salirDelSalon = () => { location.href = location.pathname }

// 1. Quién entra. Hace falta la palabra secreta y, la primera vez, el permiso del anfitrión.
const MAX_FALLOS = 5
const rechazados = new Set()
let fallos = 0

function admitir({ llave, palabra } = {}) {
  if (typeof llave !== 'string' || llave.length < 8 || rechazados.has(llave)) return 'no'
  if (fallos >= MAX_FALLOS || palabra !== leer(`palabra-${sala}`)) {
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

// La llave de este móvil: así el anfitrión reconoce a quien ya dejó entrar
function miLlave() {
  let llave = leer('llave')
  if (!llave) {
    llave = Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('')
    escribir('llave', llave)
  }
  return llave
}

// La palabra se recuerda solo mientras la pestaña siga abierta
const recordada = {
  leer() { try { return sessionStorage.getItem(`palabra-${sala}`) } catch { return null } },
  guardar(marca) { try { sessionStorage.setItem(`palabra-${sala}`, marca) } catch { /* sin guardado */ } },
  olvidar() { try { sessionStorage.removeItem(`palabra-${sala}`) } catch { /* sin guardado */ } },
}

async function pedirPalabra() {
  if (recordada.leer()) return recordada.leer()
  for (;;) {
    const estrenar = anfitrion && !leer(`palabra-${sala}`)
    const palabra = prompt(estrenar ? t().palabraNueva : t().palabra)
    if (palabra === null) return null
    if (palabra.trim().length < 4) continue
    const marca = await huella(sala, palabra)
    if (estrenar) escribir(`palabra-${sala}`, marca)
    if (anfitrion && marca !== leer(`palabra-${sala}`)) {
      alert(t().palabraMal)
      continue
    }
    recordada.guardar(marca)
    return marca
  }
}

// 2. Los mensajes entre los dos móviles
function enviarPartida() {
  const nombre = listaSalones().find((s) => s.sala === sala)?.nombre
  red.enviar({ tipo: 'partida', pgn: partida.pgn(), nombre })
}

const mensajes = {
  jugada({ jugada, numero }) {
    const { from, to, promotion } = jugada ?? {}
    // Solo se acepta si le toca y es una jugada legal en este momento
    const legal = partida.turn() !== miColor && numero === partida.history().length && partida
      .moves({ verbose: true })
      .some((j) => j.from === from && j.to === to && j.promotion === promotion)
    if (legal) jugar({ from, to, promotion })
    else if (anfitrion) enviarPartida()
  },
  nueva() {
    if (!anfitrion || !confirm(t().pideNueva)) return
    reiniciar()
    enviarPartida()
  },
  partida({ pgn, nombre }) {
    if (anfitrion) return
    if (typeof nombre === 'string') anotarSalon(sala, nombre)
    if (typeof pgn !== 'string' || pgn.length > 20000) return
    try {
      cambiarPartida(() => partida.loadPgn(pgn))
    } catch { /* partida estropeada: se queda la que había */ }
  },
  rechazo({ motivo }) {
    if (anfitrion) return
    recordada.olvidar()
    alert(motivo === 'palabra' ? t().palabraMal : t().noAdmitido)
    salirDelSalon()
  },
}

function alRecibir(mensaje) {
  if (Object.hasOwn(mensajes, mensaje?.tipo)) mensajes[mensaje.tipo](mensaje)
}

const modo = {
  puedoMover: () => partida.turn() === miColor && Boolean(red?.conectado()),
  // El número de jugada permite detectar si un móvil se ha quedado atrás
  alMover: (jugada) => red.enviar({ tipo: 'jugada', jugada, numero: partida.history().length }),
  alGuardar() {
    if (anfitrion) escribir(`sala-${sala}`, partida.pgn())
    anotarSalon(sala)
  },
  puedoReiniciar: () => Boolean(red?.conectado()),
  nueva() {
    if (!anfitrion) return red.enviar({ tipo: 'nueva' })
    reiniciar()
    enviarPartida()
  },
}

// 3. Entrar
export function prepararSalon() {
  for (const id of ['invitar', 'contra', 'abrir-aprender']) $(id).hidden = true
  $('salir').hidden = false
  $('salir').dataset.t = 'volver'
  if (anfitrion) {
    try { partida.loadPgn(leer(`sala-${sala}`)) } catch { partida.reset() }
  } else tablero.setOrientation('b')
  tablero.setPosition(partida.fen())
  $('enlace').value = location.href
  ponerModo(modo)
  ponerAviso(() => t().conectando)
}

export async function entrarEnSalon() {
  const palabra = await pedirPalabra()
  if (palabra === null) return salirDelSalon()
  anotarSalon(sala)
  red = conectar({
    sala,
    anfitrion,
    admitir,
    datos: { llave: miLlave(), palabra },
    alRecibir,
    alConectar: () => anfitrion && enviarPartida(),
    alCambiar(situacion) {
      const conectado = situacion === 'conectado'
      ponerAviso(() => (conectado ? t().conectado(t()[miColor]) : anfitrion ? t().esperando : t().buscando))
      $('invitacion').hidden = !anfitrion || conectado
    },
  })
}

export function iniciarSalon() {
  $('enlace').addEventListener('click', () => $('enlace').select())
  $('compartir').addEventListener('click', () => {
    // El menú de compartir solo existe con https; si no, se copia a mano
    if (navigator.share) navigator.share({ url: location.href }).catch(() => {})
    else $('enlace').select()
  })
}

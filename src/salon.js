// El modo entre dos móviles. La dirección lleva ?sala=...
// Quien crea la sala (el anfitrión) juega con blancas y guarda la partida buena;
// quien abre el enlace juega con negras.
import { conectar } from './red.js'
import { leer, escribir } from './almacen.js'
import { listaSalones, anotarSalon, huella } from './salones.js'
import { partida, jugar, ponerAviso, ponerModo, reiniciar, cambiarPartida } from './juego.js'
import { soloPartida } from './pantallas.js'
import { preguntar, avisar, pedirTexto } from './dialogo.js'
import { t } from './textos.js'
import { $ } from './utiles.js'

export const sala = new URLSearchParams(location.search).get('sala')
const anfitrion = sala !== null && leer(`sala-${sala}`) !== null
const miColor = anfitrion ? 'w' : 'b'
let red = null
let dentro = anfitrion // el invitado no está dentro hasta que el anfitrión le manda la partida

const salirDelSalon = () => { location.href = location.pathname }

// 1. Quién entra. Hace falta la palabra secreta y, la primera vez, el permiso del anfitrión.
const MAX_FALLOS = 5
const rechazados = new Set()
const preguntados = new Map() // los que esperan respuesta: si vuelven a llamar, no se pregunta otra vez
let fallos = 0

async function admitir({ llave, palabra } = {}) {
  if (typeof llave !== 'string' || llave.length < 8 || rechazados.has(llave)) return 'no'
  if (fallos >= MAX_FALLOS || palabra !== leer(`palabra-${sala}`)) {
    fallos++
    return 'palabra'
  }
  if (llave === leer(`llave-${sala}`)) return 'si'
  if (!preguntados.has(llave)) preguntados.set(llave, preguntar(t().entra))
  const si = await preguntados.get(llave)
  preguntados.delete(llave)
  if (si) escribir(`llave-${sala}`, llave)
  else rechazados.add(llave)
  return si ? 'si' : 'no'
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
    const palabra = await pedirTexto(estrenar ? t().palabraNueva : t().palabra)
    if (palabra === null) return null
    if (palabra.trim().length < 4) continue
    const marca = await huella(sala, palabra)
    if (estrenar) escribir(`palabra-${sala}`, marca)
    if (anfitrion && marca !== leer(`palabra-${sala}`)) {
      await avisar(t().palabraMal)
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
  async nueva() {
    if (!anfitrion || !await preguntar(t().pideNueva)) return
    reiniciar()
    enviarPartida()
  },
  partida({ pgn, nombre }) {
    if (anfitrion) return
    dentro = true
    rotularAviso()
    if (typeof nombre === 'string') anotarSalon(sala, nombre)
    if (typeof pgn !== 'string' || pgn.length > 20000) return
    try {
      cambiarPartida(() => partida.loadPgn(pgn))
    } catch { /* partida estropeada: se queda la que había */ }
  },
  async rechazo({ motivo }) {
    if (anfitrion) return
    recordada.olvidar()
    await avisar(motivo === 'palabra' ? t().palabraMal : t().noAdmitido)
    salirDelSalon()
  },
}

function alRecibir(mensaje) {
  if (Object.hasOwn(mensajes, mensaje?.tipo)) mensajes[mensaje.tipo](mensaje)
}

// Conectado de verdad: hay conexión y el anfitrión te ha dejado entrar
const listo = () => dentro && Boolean(red?.conectado())

function rotularAviso() {
  ponerAviso(() => (listo() ? t().conectado
    : anfitrion ? t().esperando : red?.conectado() ? t().llamando : t().buscando))
  $('invitacion').hidden = !anfitrion || listo()
}

const modo = {
  miColor: () => miColor,
  nombres: () => (miColor === 'w' ? { w: t().tu, b: t().tuRival } : { w: t().tuRival, b: t().tu }),
  puedoMover: () => partida.turn() === miColor && listo(),
  // El número de jugada permite detectar si un móvil se ha quedado atrás
  alMover: (jugada) => red.enviar({ tipo: 'jugada', jugada, numero: partida.history().length }),
  alGuardar() {
    if (anfitrion) escribir(`sala-${sala}`, partida.pgn())
    anotarSalon(sala)
  },
  puedoReiniciar: listo,
  nueva() {
    if (!anfitrion) return red.enviar({ tipo: 'nueva' })
    reiniciar()
    enviarPartida()
  },
}

// 3. Entrar
export async function entrarEnSalon() {
  soloPartida()
  ponerModo(modo)
  cambiarPartida(() => {
    try { if (anfitrion) partida.loadPgn(leer(`sala-${sala}`)) } catch { partida.reset() }
  })
  ponerAviso(() => t().conectando)
  const palabra = await pedirPalabra()
  if (palabra === null) return salirDelSalon()
  red = conectar({
    sala,
    anfitrion,
    admitir,
    datos: { llave: miLlave(), palabra },
    alRecibir,
    alConectar: () => anfitrion && enviarPartida(),
    alCambiar(situacion) {
      if (situacion !== 'conectado') dentro = anfitrion
      rotularAviso()
    },
  })
}

export function iniciarSalon() {
  $('salir').addEventListener('click', salirDelSalon)
  $('enlace').value = location.href
  $('enlace').addEventListener('click', () => $('enlace').select())
  $('compartir').addEventListener('click', () => {
    // El menú de compartir solo existe con https; si no, se copia a mano
    if (navigator.share) navigator.share({ url: location.href }).catch(() => {})
    else $('enlace').select()
  })
}

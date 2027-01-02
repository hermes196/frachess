// El modo contra la máquina, con ayudas para quien empieza
import { crearMotor } from './maquina.js'
import {
  partida, jugar, senalar, quitarPista, ponerAviso, ponerModo, reiniciar, cambiarPartida, tandaActual, puedoEmpezar,
} from './juego.js'
import { leer, escribir } from './almacen.js'
import { irAPartida } from './pantallas.js'
import { t } from './textos.js'
import { $, pausa } from './utiles.js'

const ICONOS = { aprendiz: 'p', facil: 'n', medio: 'r', dificil: 'q' }
const COLORES = ['w', 'b', 'azar']

let motor = null
// Lo que se elige en la pantalla "Elige rival". Se recuerda para la próxima vez.
let [nivel, color] = (leer('rival') ?? '').split(' ')
if (!(nivel in ICONOS) || !COLORES.includes(color)) [nivel, color] = ['aprendiz', 'w']
let miColor = 'w' // el que toca en esta partida
let rival = nivel

const meToca = () => partida.turn() === miColor && !partida.isGameOver()

function empezar() {
  rival = nivel
  miColor = color === 'azar' ? (Math.random() < 0.5 ? 'w' : 'b') : color
  ponerModo(modo)
  motor = crearMotor()
  reiniciar()
  irAPartida()
  turnoMaquina()
}

async function turnoMaquina() {
  mostrarAyudas()
  if (partida.isGameOver() || partida.turn() === miColor) return
  const estaTanda = tandaActual()
  ponerAviso(() => t().pensandoCorto)
  try {
    const [jugada] = await Promise.all([
      motor.pensar(partida.fen(), rival),
      pausa(500), // para que se vea venir
    ])
    if (estaTanda !== tandaActual()) return
    ponerAviso(() => '')
    jugar(jugada)
  } catch {
    if (estaTanda === tandaActual()) ponerAviso(() => t().sinMotor)
  }
}

// Las ayudas: solo en el nivel "aprendiz"
const aprendiendo = () => rival === 'aprendiz'

function mostrarAyudas() {
  const puedo = aprendiendo() && meToca()
  for (const id of ['pista', 'deshacer', 'consejo']) $(id).hidden = !aprendiendo()
  $('pista').disabled = !puedo
  $('deshacer').disabled = !puedo || partida.history().length < 2
  if (puedo) $('consejo').textContent = partida.isCheck() ? t().consejoJaque : t().consejo
  else if (partida.isGameOver()) $('consejo').textContent = ''
}

async function darPista() {
  const posicion = partida.fen()
  const estaTanda = tandaActual()
  const vale = () => estaTanda === tandaActual() && posicion === partida.fen()
  $('pista').disabled = true
  $('consejo').textContent = t().pensando
  try {
    const jugada = await motor.pensar(posicion, 'pista')
    if (!vale()) return
    senalar(jugada)
    $('consejo').textContent = t().prueba(t().nombres[partida.get(jugada.from).type], jugada.from, jugada.to)
    $('pista').disabled = false
  } catch {
    if (vale()) $('consejo').textContent = t().sinMotor
  }
}

// Quita tu última jugada y la respuesta de la máquina
function deshacer() {
  cambiarPartida(() => {
    partida.undo()
    partida.undo()
  })
  mostrarAyudas()
}

const modo = {
  miColor: () => miColor,
  nombres() {
    const maquina = t().maquina(t()[rival])
    return miColor === 'w' ? { w: t().tu, b: maquina } : { w: maquina, b: t().tu }
  },
  icono: () => ICONOS[rival],
  puedoMover: meToca,
  alCoger(casilla) {
    if (!aprendiendo()) return
    quitarPista()
    $('consejo').textContent = t().piezas[partida.get(casilla).type]
  },
  alJugar: turnoMaquina,
  nueva: empezar,
  alTraducir: mostrarAyudas,
  alCerrar() {
    motor.apagar()
    for (const id of ['pista', 'deshacer', 'consejo']) $(id).hidden = true
  },
}

// La pantalla "Elige rival"
const cartas = () => document.querySelectorAll('#rival .carta')

function marcarCartas() {
  for (const c of cartas()) {
    c.setAttribute('aria-pressed', c.dataset.nivel === nivel || c.dataset.color === color)
  }
}

export function iniciarContraMaquina() {
  marcarCartas()
  for (const carta of cartas()) {
    carta.addEventListener('click', () => {
      nivel = carta.dataset.nivel ?? nivel
      color = carta.dataset.color ?? color
      escribir('rival', `${nivel} ${color}`)
      marcarCartas()
    })
  }
  $('empezar').addEventListener('click', async () => {
    if (await puedoEmpezar()) empezar()
  })
  $('pista').addEventListener('click', darPista)
  $('deshacer').addEventListener('click', deshacer)
}

// El modo contra la máquina, con ayudas para quien empieza
import { crearMotor } from './maquina.js'
import { partida, tablero, jugar, senalar, quitarPista, ponerAviso, ponerModo, reiniciar, cambiarPartida, tandaActual } from './juego.js'
import { t } from './textos.js'
import { $, pausa } from './utiles.js'

let motor = null
let nivel = null
let miColor = null

const describir = () => t().maquina(t()[nivel].toLowerCase(), t()[miColor])
const meToca = () => partida.turn() === miColor && !partida.isGameOver()

export function empezarContraMaquina() {
  nivel = $('nivel').value
  miColor = $('color').value
  if (miColor === 'azar') miColor = Math.random() < 0.5 ? 'w' : 'b'
  motor?.apagar()
  motor = crearMotor()
  ponerModo(modo)
  tablero.setOrientation(miColor)
  reiniciar()
  $('opciones').hidden = true
  $('salir').hidden = false
  ponerAviso(describir)
  turnoMaquina()
}

async function turnoMaquina() {
  mostrarAyudas()
  if (partida.isGameOver() || partida.turn() === miColor) return
  const estaTanda = tandaActual()
  ponerAviso(() => t().pensando)
  try {
    const [jugada] = await Promise.all([
      motor.pensar(partida.fen(), nivel),
      pausa(500), // para que se vea venir
    ])
    if (estaTanda !== tandaActual()) return
    ponerAviso(describir)
    jugar(jugada)
  } catch {
    if (estaTanda === tandaActual()) ponerAviso(() => t().sinMotor)
  }
}

// Las ayudas: solo en el nivel "aprendiz"
const aprendiendo = () => nivel === 'aprendiz'

function mostrarAyudas() {
  const puedo = aprendiendo() && meToca()
  $('ayudas').hidden = !aprendiendo()
  $('pista').disabled = !puedo
  $('deshacer').disabled = !puedo || partida.history().length < 2
  if (puedo) $('consejo').textContent = partida.isCheck() ? t().consejoJaque : t().consejo
  else if (!aprendiendo() || partida.isGameOver()) $('consejo').textContent = ''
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
  puedoMover: meToca,
  alCoger(casilla) {
    if (!aprendiendo()) return
    quitarPista()
    $('consejo').textContent = t().piezas[partida.get(casilla).type]
  },
  alJugar: turnoMaquina,
  nueva: empezarContraMaquina,
  alTraducir: mostrarAyudas,
}

export function iniciarContraMaquina() {
  $('pista').addEventListener('click', darPista)
  $('deshacer').addEventListener('click', deshacer)
}

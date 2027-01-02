// Qué pantalla se ve. La dirección manda: nada (la portada), #rival, #partida o #aprender…
import { partida, empezada } from './juego.js'
import { $ } from './utiles.js'

let abierta = false // hay una partida montada en el tablero

function mostrar() {
  const [raiz] = location.hash.slice(1).split('/')
  // Al recargar la página no queda partida que enseñar
  if (raiz === 'partida' && !abierta) return location.replace('#')
  const pantalla = ['rival', 'partida', 'aprender'].includes(raiz) ? raiz : 'portada'
  // Las piezas de la portada solo caen al abrir la app
  if (pantalla !== 'portada') $('escena').classList.add('quieta')
  for (const id of ['portada', 'rival', 'partida']) $(id).hidden = id !== pantalla
  document.body.dataset.pantalla = pantalla
  $('seguir').hidden = !abierta || !empezada() || partida.isGameOver()
  if (pantalla !== 'aprender') window.scrollTo(0, 0)
}

export function irAPartida() {
  abierta = true
  location.hash = 'partida'
}

export function iniciarPantallas() {
  $('contra').addEventListener('click', () => { location.hash = 'rival' })
  $('seguir').addEventListener('click', irAPartida)
  for (const boton of [$('salir'), ...document.querySelectorAll('.a-portada')]) {
    boton.addEventListener('click', () => { location.hash = '' })
  }
  window.addEventListener('hashchange', mostrar)
  mostrar()
}

// Entre dos móviles solo hay una pantalla: la partida
export function soloPartida() {
  $('partida').hidden = false
  document.body.dataset.pantalla = 'partida'
}

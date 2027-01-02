// Elegir entrenador: al tocar a cada uno, se presenta
import { $, crear } from '../utiles.js'
import { t } from '../textos.js'
import { ENTRENADORES, ponerEntrenador, hablar } from './entrenador.js'
import { entrenadorElegido, guardarEntrenador } from './progreso.js'

let candidato = ENTRENADORES[0] // el que se está presentando

// Pone al entrenador elegido en el camino y en los ejercicios
function vestirEntrenador() {
  for (const hueco of document.querySelectorAll('.entrenador:not(.presentacion) .persona')) {
    ponerEntrenador(hueco, entrenadorElegido() ?? ENTRENADORES[0])
  }
}

export function abrirEleccion() {
  $('candidatos').replaceChildren(...ENTRENADORES.map((clave) => {
    const cara = crear('span', 'cara')
    ponerEntrenador(cara, clave)
    const boton = crear('button', 'candidato', cara, crear('span', 'nombre'))
    boton.addEventListener('click', () => presentar(clave))
    return boton
  }))
  presentar(entrenadorElegido() ?? ENTRENADORES[0])
}

function presentar(clave) {
  candidato = clave
  ponerEntrenador($('candidato'), clave)
  rotularEleccion()
  hablar($('presentacion').textContent)
}

export function rotularEleccion() {
  const { nombre, saludo } = t().entrenadores[candidato]
  $('presentacion').textContent = saludo
  $('elegir').textContent = t().elegirA(nombre)
  for (const [i, boton] of [...$('candidatos').children].entries()) {
    boton.setAttribute('aria-pressed', ENTRENADORES[i] === candidato)
    boton.querySelector('.nombre').textContent = t().entrenadores[ENTRENADORES[i]].nombre
  }
}

export function iniciarEleccion() {
  vestirEntrenador()
  $('elegir').addEventListener('click', () => {
    guardarEntrenador(candidato)
    vestirEntrenador()
    location.hash = 'aprender'
  })
}

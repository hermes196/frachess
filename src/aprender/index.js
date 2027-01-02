// "Aprender": el camino de 30 etapas, con su entrenador y su prueba de nivel.
// La dirección decide qué pantalla se ve:
//   #aprender             el camino (camino.js)
//   #aprender/entrenador  elegir entrenador (eleccion.js)
//   #aprender/prueba      la prueba de nivel (prueba.js)
//   #aprender/torre       una etapa (leccion.js, con ejercicio.js y partido.js)
import { $ } from '../utiles.js'
import { ETAPAS } from './etapas.js'
import { entrenadorElegido, sinNivel } from './progreso.js'
import { iniciarCamino, abrirCamino, pintarCamino, rotularAprender } from './camino.js'
import { iniciarEleccion, abrirEleccion, rotularEleccion } from './eleccion.js'
import { abrirPrueba, cerrarPrueba, traducirPrueba } from './prueba.js'
import { iniciarLeccion, abrirLeccion, cerrarLeccion, traducirLeccion } from './leccion.js'
import './aprender.css'

const ir = (pantalla) => { location.hash = pantalla }

let pantalla = null // 'camino', 'entrenador', 'prueba', 'leccion' o null si se está jugando

function mostrar() {
  const [raiz, clave] = location.hash.slice(1).split('/')
  const dentro = raiz === 'aprender'
  // La primera vez, antes de los ejercicios: eliges entrenador y él te pregunta qué nivel tienes
  if (dentro && !clave && !entrenadorElegido()) return location.replace('#aprender/entrenador')
  if (dentro && !clave && sinNivel()) return location.replace('#aprender/prueba')

  if (pantalla === 'prueba') cerrarPrueba()
  const anterior = cerrarLeccion()
  const etapa = ETAPAS.find((e) => e.clave === clave)
  if (!dentro) {
    pantalla = null
    rotularAprender()
  } else if (clave === 'entrenador' || clave === 'prueba') pantalla = clave
  else pantalla = etapa ? 'leccion' : 'camino'

  const conTablero = pantalla === 'prueba' || pantalla === 'leccion'
  $('pantalla-aprender').hidden = !dentro
  $('camino').hidden = pantalla !== 'camino'
  $('eleccion').hidden = pantalla !== 'entrenador'
  $('leccion').hidden = !conTablero
  $('pasos').hidden = $('mandos').hidden = pantalla !== 'leccion'
  $('respuestas').hidden = pantalla !== 'prueba'

  if (pantalla === 'camino') return abrirCamino(anterior)
  if (pantalla === 'entrenador') abrirEleccion()
  if (pantalla === 'prueba') abrirPrueba()
  if (pantalla === 'leccion') abrirLeccion(etapa)
  if (dentro) window.scrollTo(0, 0)
}

export function traducirAprender() {
  rotularAprender()
  if (pantalla === 'camino') pintarCamino()
  if (pantalla === 'entrenador') rotularEleccion()
  if (pantalla === 'prueba') traducirPrueba()
  if (pantalla === 'leccion') traducirLeccion()
}

export function iniciarAprender() {
  iniciarCamino()
  iniciarEleccion()
  iniciarLeccion()
  // Sin nivel todavía, el camino volvería a abrir la prueba: se sale al juego
  const volver = () => ir(sinNivel() ? '' : 'aprender')
  $('abrir-aprender').addEventListener('click', () => ir('aprender'))
  $('volver-juego').addEventListener('click', () => ir(''))
  $('ver-camino').addEventListener('click', volver)
  $('dejar-eleccion').addEventListener('click', volver)
  $('hacer-prueba').addEventListener('click', () => ir('aprender/prueba'))
  $('cambiar-entrenador').addEventListener('click', () => ir('aprender/entrenador'))
  window.addEventListener('hashchange', mostrar)
  mostrar()
}

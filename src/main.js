// El arranque: los botones comunes, el idioma y qué modo toca.
//   juego.js           la partida y su tablero
//   contra-maquina.js  contra Stockfish (maquina.js)
//   salon.js           entre dos móviles (red.js), y mis-salones.js la lista
//   aprender/          las 30 etapas
import { iniciarJuego, traducirJuego, ponerAviso, empezada } from './juego.js'
import { iniciarContraMaquina, empezarContraMaquina } from './contra-maquina.js'
import { sala, iniciarSalon, prepararSalon, entrarEnSalon } from './salon.js'
import { iniciarMisSalones, mostrarSalones } from './mis-salones.js'
import { iniciarAprender, traducirAprender } from './aprender/index.js'
import { t, idioma, cambiarIdioma } from './textos.js'
import { $ } from './utiles.js'
import './style.css'

function traducir() {
  document.documentElement.lang = idioma
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t()[e.dataset.t]
  $('enlace').setAttribute('aria-label', t().enlace)
  traducirJuego()
  if (sala === null) {
    mostrarSalones()
    traducirAprender()
  }
}

$('idioma').addEventListener('click', () => {
  cambiarIdioma()
  traducir()
})
$('contra').addEventListener('click', () => { $('opciones').hidden = !$('opciones').hidden })
$('empezar').addEventListener('click', () => {
  if (!empezada() || confirm(t().preguntaNueva)) empezarContraMaquina()
})
// Volver a dos jugadores: recargar deja todo como al principio
$('salir').addEventListener('click', () => {
  if (sala === null && empezada() && !confirm(t().preguntaDejar)) return
  location.href = location.pathname
})
// Sin esto, el iPhone no ilumina los botones al tocarlos
document.addEventListener('touchstart', () => {}, { passive: true })

iniciarJuego()
iniciarContraMaquina()
iniciarMisSalones()
iniciarSalon()
if (sala === null) {
  ponerAviso(() => t().local)
  iniciarAprender()
  traducir()
} else {
  prepararSalon()
  traducir()
  entrarEnSalon()
}

// El arranque: el idioma y qué modo toca.
//   pantallas.js       la portada, elegir rival y la partida
//   juego.js           la partida y su tablero
//   contra-maquina.js  contra Stockfish (maquina.js)
//   salon.js           entre dos móviles (red.js), y mis-salones.js la lista
//   aprender/          las 30 etapas
import { iniciarJuego, traducirJuego, ponerModo, reiniciar, puedoEmpezar } from './juego.js'
import { iniciarPantallas, irAPartida } from './pantallas.js'
import { iniciarContraMaquina } from './contra-maquina.js'
import { sala, iniciarSalon, entrarEnSalon } from './salon.js'
import { iniciarMisSalones, mostrarSalones } from './mis-salones.js'
import { iniciarDialogo } from './dialogo.js'
import { iniciarAprender, traducirAprender } from './aprender/index.js'
import { t, idioma, cambiarIdioma } from './textos.js'
import { $ } from './utiles.js'
import './style.css'
import './pantallas.css'

function traducir() {
  document.documentElement.lang = idioma
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t()[e.dataset.t]
  for (const e of document.querySelectorAll('.redondo')) e.setAttribute('aria-label', t().menu)
  $('enlace').setAttribute('aria-label', t().enlace)
  traducirJuego()
  if (sala !== null) return
  mostrarSalones()
  traducirAprender()
}

$('idioma').addEventListener('click', () => {
  cambiarIdioma()
  traducir()
})
$('dos').addEventListener('click', async () => {
  if (!await puedoEmpezar()) return
  ponerModo(null)
  reiniciar()
  irAPartida()
})
// Sin esto, el iPhone no ilumina los botones al tocarlos
document.addEventListener('touchstart', () => {}, { passive: true })

iniciarDialogo()
iniciarJuego()
if (sala === null) {
  iniciarContraMaquina()
  iniciarMisSalones()
  iniciarPantallas()
  iniciarAprender()
  traducir()
} else {
  iniciarSalon()
  traducir()
  entrarEnSalon()
}

// El camino con las 30 etapas
import { $, crear, pieza } from '../utiles.js'
import { t } from '../textos.js'
import { BLOQUES, ETAPAS } from './etapas.js'
import { hablar } from './entrenador.js'
import { preguntar } from '../dialogo.js'
import { PASOS, notas, suma, terminada, nivel, etapaActual, estrellasTotales, borrarProgreso } from './progreso.js'

// El dibujo de la etapa: una pieza o un signo de la notación de ajedrez
const dibujo = (icono) => (/^[wb][kqrbnp]$/.test(icono) ? pieza(icono) : crear('span', 'signo', icono))

function botonEtapa(etapa, actual) {
  const { titulo, lema } = t().etapas[etapa.clave]
  const numero = ETAPAS.indexOf(etapa) + 1
  const estrellas = notas(etapa)
  const marcas = crear('span', 'marcas', ...estrellas.map((n) => crear('i', n ? 'hecho' : '')))
  const rotulo = crear('span', 'rotulo', crear('b', '', `${numero}. ${titulo}`), crear('small', '', lema), marcas)
  const boton = crear('button', 'etapa', crear('span', 'medalla', dibujo(etapa.icono)), rotulo)
  if (terminada(etapa)) boton.classList.add('terminada')
  else if (numero <= nivel()) boton.classList.add('saltada')
  if (etapa === actual) {
    boton.classList.add('actual')
    boton.setAttribute('aria-current', 'step')
  }
  boton.setAttribute('aria-label', `${t().etapa(numero)}: ${titulo}. ${lema}. ${suma(estrellas)}/${PASOS * 3} ★`)
  boton.addEventListener('click', () => { location.hash = `aprender/${etapa.clave}` })
  return boton
}

// Lo que se lee en el botón de la portada: las etapas hechas, si ya has empezado
export function rotularAprender() {
  const hechas = ETAPAS.filter(terminada).length
  $('aprender-lema').textContent = hechas ? t().progreso(hechas, ETAPAS.length) : t().aprenderLema
}

export function pintarCamino() {
  const actual = etapaActual()
  const hechas = ETAPAS.filter(terminada).length
  const estrellas = estrellasTotales()
  $('saludo').textContent = !estrellas ? t().saludoNuevo(t().etapas[actual.clave].titulo)
    : actual ? t().saludoSigue(t().etapas[actual.clave].titulo) : t().saludoFin
  hablar($('saludo').textContent)
  $('progreso').max = ETAPAS.length
  $('progreso').value = hechas
  $('progreso').setAttribute('aria-label', t().progreso(hechas, ETAPAS.length))
  $('cuenta').textContent = `${t().progreso(hechas, ETAPAS.length)} · ★ ${estrellas}/${ETAPAS.length * PASOS * 3}`
  $('borrar-progreso').hidden = !estrellas
  $('etapas').replaceChildren(...BLOQUES.flatMap((bloque) => [
    crear('h3', '', t().bloques[bloque.clave]),
    crear('ol', 'cana', ...bloque.etapas.map((etapa) => crear('li', '', botonEtapa(etapa, actual)))),
  ]))
}

// Abre el camino por la etapa de la que vienes o, si no, por la que toca
export function abrirCamino(anterior) {
  pintarCamino()
  const i = ETAPAS.indexOf(anterior ?? etapaActual())
  if (i > 0) $('etapas').querySelectorAll('.etapa')[i].scrollIntoView({ block: 'center' })
  else window.scrollTo(0, 0)
}

export function iniciarCamino() {
  $('borrar-progreso').addEventListener('click', async () => {
    if (!await preguntar(t().preguntaProgreso)) return
    borrarProgreso()
    pintarCamino()
  })
}

// Una etapa abierta: sus cuatro pasos, las estrellas y los botones de debajo del tablero
import { $, crear } from '../utiles.js'
import { t } from '../textos.js'
import { preguntar } from '../dialogo.js'
import { ETAPAS } from './etapas.js'
import { decir, repetirVoz } from './entrenador.js'
import { PASOS, notas, anotar, terminada, olvidarPartido } from './progreso.js'
import { darTablero } from './tablero.js'
import { crearEjercicio } from './ejercicio.js'
import { crearPartido } from './partido.js'

let etapa = null // la etapa abierta
let indice = 0 // cuál de los cuatro pasos
let juego = null // el ejercicio o el partido en marcha

const numeroEtapa = () => ETAPAS.indexOf(etapa) + 1
const etapaSiguiente = () => ETAPAS[ETAPAS.indexOf(etapa) + 1]
const dibujar = (n) => '★'.repeat(n) + '☆'.repeat(3 - n)

export function abrirLeccion(nueva) {
  etapa = nueva
  abrirPaso(Math.max(0, notas(etapa).indexOf(0)))
}

// Devuelve la etapa que estaba abierta, para volver a ella en el camino
export function cerrarLeccion() {
  const anterior = etapa
  juego?.apagar?.()
  if (juego) darTablero(null)
  juego = null
  etapa = null
  return anterior
}

// Un paso se abre cuando los anteriores están resueltos
const abierto = (i) => notas(etapa).slice(0, i).every((n) => n > 0)

function pintarPasos() {
  $('titulo-etapa').textContent = `${numeroEtapa()}. ${t().etapas[etapa.clave].titulo}`
  $('pasos').replaceChildren(...notas(etapa).map((n, i) => {
    const boton = crear('button', n ? 'hecho' : '', String(i + 1), crear('small', '', dibujar(n)))
    boton.setAttribute('aria-label', `${t().paso(i + 1, PASOS)}, ${n}/3 ★`)
    if (i === indice) boton.setAttribute('aria-current', 'step')
    boton.disabled = i !== indice && !abierto(i)
    boton.addEventListener('click', () => abrirPaso(i))
    return crear('li', '', boton)
  }))
}

function abrirPaso(i) {
  juego?.apagar?.()
  indice = i
  const { clave, pasos } = etapa
  const esPartido = pasos[i].tipo === 'partido'
  pintarPasos()
  $('pista-paso').hidden = false
  $('pista-paso').disabled = false
  $('deshacer-paso').hidden = !esPartido
  $('repetir').classList.remove('destacado')
  $('siguiente').hidden = true
  juego = esPartido
    ? crearPartido({ etapa, numero: numeroEtapa(), alTerminar: acierto })
    : crearEjercicio({ paso: pasos[i], meta: () => t().etapas[clave].metas[i], alTerminar: acierto })
  darTablero(juego)
  juego.empezar()
}

// Paso superado: apunta las estrellas y ofrece seguir
function acierto(estrellas, elogio = () => t().bravo[estrellas]) {
  anotar(etapa, indice, estrellas)
  pintarPasos()
  const { clave } = etapa
  const final = terminada(etapa) && indice === PASOS - 1
  decir(() => `${dibujar(estrellas)} ${elogio()}${final ? ` ${t().etapas[clave].fin}` : ''}`, 'bien')
  $('pista-paso').hidden = true
  $('deshacer-paso').hidden = true
  rotularSiguiente()
  $('siguiente').hidden = false
  $('siguiente').focus({ preventScroll: true })
}

// El paso que viene: el siguiente, el primero que falte, o -1 si toca cambiar de etapa
const pasoSiguiente = () => (indice < PASOS - 1 ? indice + 1 : notas(etapa).indexOf(0))

function rotularSiguiente() {
  const otra = etapaSiguiente()
  $('siguiente').textContent = pasoSiguiente() !== -1 ? t().siguientePaso
    : otra ? t().siguienteEtapa(t().etapas[otra.clave].titulo) : t().verCamino
}

function avanzar() {
  const i = pasoSiguiente()
  const otra = etapaSiguiente()
  if (i !== -1) abrirPaso(i)
  else location.hash = otra ? `aprender/${otra.clave}` : 'aprender'
}

async function repetir() {
  const este = juego
  if (juego.aMedias?.() && !await preguntar(t().preguntaNueva)) return
  if (este !== juego) return
  if (etapa.pasos[indice].tipo === 'partido') olvidarPartido(etapa)
  abrirPaso(indice)
}

export function traducirLeccion() {
  pintarPasos()
  repetirVoz()
  if (!$('siguiente').hidden) rotularSiguiente()
}

export function iniciarLeccion() {
  $('pista-paso').addEventListener('click', () => juego.pista())
  $('deshacer-paso').addEventListener('click', () => juego.deshacer?.())
  $('repetir').addEventListener('click', repetir)
  $('siguiente').addEventListener('click', avanzar)
}

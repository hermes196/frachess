// Lo que recuerda "Aprender": estrellas, nivel, entrenador y partidos a medias
import { leer, escribir, borrar } from '../almacen.js'
import { ETAPAS } from './etapas.js'
import { ENTRENADORES } from './entrenador.js'

export const PASOS = 4

// Las estrellas de cada paso: { torre: [3, 2, 0, 0], … }
let progreso = {}
try {
  progreso = JSON.parse(leer('aprender')) ?? {}
} catch { /* guardado estropeado: se empieza de cero */ }

export const suma = (lista) => lista.reduce((a, b) => a + b, 0)
export const notas = (etapa) => Array.from({ length: PASOS }, (_, i) => Number(progreso[etapa.clave]?.[i]) || 0)
export const terminada = (etapa) => notas(etapa).every((n) => n > 0)
export const estrellasTotales = () => suma(ETAPAS.flatMap(notas))

export function anotar(etapa, i, estrellas) {
  const lista = notas(etapa)
  lista[i] = Math.max(lista[i], estrellas)
  progreso[etapa.clave] = lista
  escribir('aprender', JSON.stringify(progreso))
}

// El nivel es la clave de la etapa donde te colocó la prueba
export const guardarNivel = (clave) => escribir('aprender-nivel', clave)
export const nivel = () => Math.max(0, ETAPAS.findIndex((e) => e.clave === leer('aprender-nivel')))
export const sinNivel = () => !leer('aprender-nivel') && !estrellasTotales()

// La etapa que toca: la primera sin terminar a partir de tu nivel. undefined si están todas.
export const etapaActual = () => ETAPAS.slice(nivel()).find((e) => !terminada(e)) ?? ETAPAS.find((e) => !terminada(e))

export const guardarEntrenador = (clave) => escribir('aprender-entrenador', clave)
export function entrenadorElegido() {
  const clave = leer('aprender-entrenador')
  return ENTRENADORES.includes(clave) ? clave : null
}

// El partido a medias de cada etapa: { pgn, ayudas } o null
const hueco = (etapa) => `partido-${etapa.clave}`
export const olvidarPartido = (etapa) => borrar(hueco(etapa))
export const guardarPartido = (etapa, partido) => escribir(hueco(etapa), JSON.stringify(partido))
export function partidoGuardado(etapa) {
  try { return JSON.parse(leer(hueco(etapa))) } catch { return null }
}

// Borra las estrellas y los partidos a medias. El entrenador se queda.
export function borrarProgreso() {
  progreso = {}
  borrar('aprender')
  guardarNivel(ETAPAS[0].clave)
  ETAPAS.forEach(olvidarPartido)
}

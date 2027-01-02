// Un ejercicio (pasos 1, 2 y 3 de cada etapa). Las reglas están en paso.js y las posiciones en etapas.js.
import { $ } from '../utiles.js'
import { t } from '../textos.js'
import { destellos } from '../destellos.js'
import { empezar, opciones, aplicar, resolver, puntuar } from './paso.js'
import { decir } from './entrenador.js'
import {
  tablero, limpiar, senalar, dejarDeSenalar, sombrear, flecha, flechaRoja, pintarEstrellas, esperar, animarHasta,
} from './tablero.js'

// meta: lo que hay que hacer, como función. alTerminar recibe las estrellas ganadas.
export function crearEjercicio({ paso, meta, alTerminar }) {
  let estado = null
  let ocupado = false // true mientras se enseña algo: no se puede mover
  let pistas = 0
  let fallos = 0 // solo para "casillas"
  let fallado = false // acaba de fallar: al tocar una pieza se vuelve a leer el objetivo

  function colocar() {
    estado = empezar(paso)
    ocupado = false
    limpiar()
    tablero.setPosition(estado.fen)
    pintarEstrellas(estado.estrellas)
    for (const f of paso.flechas ?? []) flecha({ from: f.slice(0, 2), to: f.slice(2) })
    $('pista-paso').disabled = false
    if (paso.antes) ensenarAntes()
  }

  // Captura al paso: primero se ve avanzar el peón negro
  async function ensenarAntes() {
    ocupado = true
    tablero.setPosition(paso.fen)
    if (!await esperar(700)) return
    if (await animarHasta(estado.fen)) ocupado = false
  }

  async function hacer(jugada) {
    ocupado = true
    const quedaban = estado.estrellas.length
    const r = aplicar(paso, estado, jugada)
    estado = r.estado
    limpiar()
    if (!await animarHasta(r.tras)) return
    pintarEstrellas(estado.estrellas)
    if (r.comida || estado.estrellas.length < quedaban) destellos(jugada.to, '#tablero-aprender')

    if (r.fin === 'bien') return alTerminar(puntuar(paso, estado.jugadas, pistas > 0))
    if (r.fin === 'mal') return fallo(r)
    if (r.replica) {
      if (!await esperar(450) || !await animarHasta(estado.fen)) return
      decir(() => t().sigueAsi, 'bien')
    }
    ocupado = false
  }

  // Un fallo: se explica, se enseña el castigo y el tablero vuelve solo al principio.
  // No hay forma de pasar al siguiente ejercicio sin resolver este.
  async function fallo({ motivo, replica }) {
    const porque = () => t().fallos[motivo](t().conArticulo[replica?.piece], t().conArticulo[replica?.captured])
    decir(porque, 'mal')
    $('pista-paso').disabled = true
    if (replica) {
      flechaRoja(replica)
      if (!await esperar(900)) return
      if (replica.after) tablero.setPosition(replica.after, true)
    }
    if (!await esperar(2200)) return
    colocar()
    fallado = true
    decir(() => `${porque()} ${t().otraVez}`, 'mal')
  }

  // Los ejercicios de "toca la casilla e4"
  const objetivo = () => paso.objetivos[estado.jugadas]

  function tocar(casilla) {
    if (ocupado || paso.tipo !== 'casillas') return
    const buscada = objetivo()
    if (casilla !== buscada) {
      fallos++
      decir(() => t().esaEs(casilla, buscada), 'mal')
      return
    }
    dejarDeSenalar()
    sombrear(casilla)
    destellos(casilla, '#tablero-aprender')
    estado.jugadas++
    const siguiente = objetivo()
    if (siguiente) {
      decir(() => t().toca(siguiente), 'bien')
    } else {
      ocupado = true
      alTerminar(Math.max(1, 3 - fallos - (pistas ? 1 : 0)))
    }
  }

  // La primera pista señala la pieza; la segunda, la jugada entera
  function pista() {
    if (ocupado) return
    pistas++
    if (paso.tipo === 'casillas') return senalar(objetivo())
    fallado = false
    const jugada = resolver(paso, estado, 1500)?.[0]
    if (!jugada) {
      decir(() => t().sinSalida, 'mal')
      $('repetir').classList.add('destacado')
      return
    }
    const pieza = tablero.getPiece(jugada.from)[1]
    limpiar()
    pintarEstrellas(estado.estrellas)
    if (pistas === 1) {
      senalar(jugada.from)
      decir(() => t().fijate(t().conArticulo[pieza], jugada.from))
    } else {
      flecha(jugada)
      decir(() => t().prueba(t().nombres[pieza], jugada.from, jugada.to))
    }
  }

  return {
    empezar() {
      colocar()
      if (paso.tipo !== 'casillas') return decir(meta)
      const primera = objetivo()
      decir(() => `${meta()} ${t().toca(primera)}`)
    },
    jugadas: (casilla) => (ocupado || paso.tipo === 'casillas' ? [] : opciones(paso, estado, casilla)),
    alCoger() {
      if (ocupado || !fallado) return
      fallado = false
      decir(meta)
    },
    posicion: () => estado.fen,
    hacer,
    tocar,
    pista,
  }
}

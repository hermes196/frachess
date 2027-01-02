// El partido del paso 4: completo, contra una máquina más fuerte en cada etapa.
// Se guarda en cada jugada, para poder cerrar la app y seguir otro día.
import { Chess } from 'chess.js'
import { $ } from '../utiles.js'
import { t } from '../textos.js'
import { destellos } from '../destellos.js'
import { crearMotor, rivalDeEtapa } from '../maquina.js'
import { decir } from './entrenador.js'
import { partidoGuardado, guardarPartido, olvidarPartido } from './progreso.js'
import { tablero, limpiar, sombrear, flecha, usaTablero, esperar, animarHasta } from './tablero.js'

// Hasta esta etapa, el entrenador recuerda cómo se mueve cada pieza al cogerla
const RECORDAR_HASTA = 12

// numero: la etapa, de 1 a 30. alTerminar recibe las estrellas y lo que dice el entrenador.
export function crearPartido({ etapa, numero, alTerminar }) {
  const partida = new Chess()
  const motor = crearMotor()
  let ocupado = false // true mientras piensa la máquina o se mueven las piezas
  let ayudas = 0 // pistas y jugadas deshechas

  const guardado = partidoGuardado(etapa)
  try {
    partida.loadPgn(guardado.pgn)
    ayudas = Number(guardado.ayudas) || 0
  } catch {
    partida.reset() // no había partido a medias
  }

  const guardar = () => guardarPartido(etapa, { pgn: partida.pgn(), ayudas })

  function alternarAyudas() {
    const jugable = !ocupado && !partida.isGameOver()
    $('pista-paso').disabled = !jugable
    $('deshacer-paso').disabled = !jugable || partida.history().length < 2
  }

  // Hace una jugada, tuya o de la máquina. Devuelve null si entretanto se ha cerrado el partido.
  async function jugar(jugada) {
    const hecha = partida.move(jugada)
    guardar()
    limpiar()
    if (!await animarHasta(partida.fen())) return null
    if (hecha.captured) destellos(hecha.to, '#tablero-aprender')
    return hecha
  }

  async function hacer(jugada) {
    ocupado = true
    alternarAyudas()
    if (!await jugar(jugada)) return
    if (partida.isGameOver()) terminar()
    else turnoRival()
  }

  async function turnoRival() {
    ocupado = true
    alternarAyudas()
    decir(() => t().pensando)
    try {
      const [jugada, sigue] = await Promise.all([
        motor.pensar(partida.fen(), rivalDeEtapa(numero)),
        esperar(500), // para que se vea venir
      ])
      if (!sigue || !usaTablero(partido)) return
      const hecha = await jugar(jugada)
      if (!hecha) return
      if (partida.isGameOver()) return terminar()
      sombrear(hecha.from)
      sombrear(hecha.to)
      if (partida.isCheck()) decir(() => t().consejoJaque, 'mal')
      else decir(() => t().haMovido(t().conArticulo[hecha.piece], hecha.to, t().conArticulo[hecha.captured]))
      ocupado = false
      alternarAyudas()
    } catch {
      if (usaTablero(partido)) decir(() => t().sinMotor, 'mal')
    }
  }

  // Quita tu última jugada y la respuesta de la máquina. Cuenta como ayuda.
  function deshacer() {
    if (ocupado || partida.history().length < 2) return
    partida.undo()
    partida.undo()
    ayudas++
    guardar()
    limpiar()
    tablero.setPosition(partida.fen(), true)
    decir(() => t().deshecho)
    alternarAyudas()
  }

  async function pista() {
    if (ocupado) return
    ocupado = true
    ayudas++
    guardar()
    alternarAyudas()
    decir(() => t().pensandoPista)
    try {
      const jugada = await motor.pensar(partida.fen(), 'pista')
      if (!usaTablero(partido)) return
      const { type } = partida.get(jugada.from)
      limpiar()
      flecha(jugada)
      decir(() => t().prueba(t().nombres[type], jugada.from, jugada.to))
      ocupado = false
      alternarAyudas()
    } catch {
      if (usaTablero(partido)) decir(() => t().sinMotor, 'mal')
    }
  }

  // Vale terminar el partido; ganar da más estrellas
  function terminar() {
    ocupado = true
    olvidarPartido(etapa)
    const gano = partida.isCheckmate() && partida.turn() === 'b'
    const pierdo = partida.isCheckmate() && !gano
    const ahogado = partida.isStalemate()
    const conAyuda = ayudas > 0
    alTerminar(gano ? (conAyuda ? 2 : 3) : pierdo ? 1 : 2, () => {
      if (gano) return conAyuda ? t().ganasConAyuda : t().ganas
      return pierdo ? t().pierdes : ahogado ? t().ahogado : t().tablas
    })
  }

  const partido = {
    empezar() {
      tablero.setPosition(partida.fen())
      // La app se cerró justo al acabar: se apunta ahora el resultado
      if (partida.isGameOver()) return terminar()
      const empezado = partida.history().length > 0
      decir(() => (empezado ? t().partidoSigue : t().partido(numero)))
      if (partida.turn() === 'b') turnoRival()
      else alternarAyudas()
    },
    jugadas: (casilla) => (ocupado ? [] : partida.moves({ square: casilla, verbose: true })),
    alCoger(casilla, jugadas) {
      if (!jugadas.length || numero > RECORDAR_HASTA || partida.isCheck()) return
      const { type } = partida.get(casilla)
      decir(() => t().piezas[type])
    },
    posicion: () => partida.fen(),
    aMedias: () => partida.history().length > 0 && !partida.isGameOver(),
    apagar: () => motor.apagar(),
    hacer,
    pista,
    deshacer,
  }
  return partido
}

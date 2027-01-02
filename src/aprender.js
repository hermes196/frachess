// La pantalla de "Aprender": el camino con las 30 etapas y el tablero de cada paso.
// Cada etapa tiene 3 ejercicios y, en el paso 4, un partido completo contra la máquina.
// Las reglas de los ejercicios están en paso.js y las posiciones en etapas.js.
import { Chess } from 'chess.js'
import { Chessboard, INPUT_EVENT_TYPE } from 'cm-chessboard/src/Chessboard.js'
import { Markers, MARKER_TYPE } from 'cm-chessboard/src/extensions/markers/Markers.js'
import { Arrows, ARROW_TYPE } from 'cm-chessboard/src/extensions/arrows/Arrows.js'
import {
  PromotionDialog,
  PROMOTION_DIALOG_RESULT_TYPE,
} from 'cm-chessboard/src/extensions/promotion-dialog/PromotionDialog.js'
import 'cm-chessboard/assets/extensions/arrows/arrows.css'
import { BLOQUES, ETAPAS } from './etapas.js'
import { PREGUNTAS, SI_TODO_BIEN } from './prueba.js'
import { empezar, opciones, aplicar, resolver, puntuar } from './paso.js'
import { crearMotor, rivalDeEtapa } from './maquina.js'
import { destellos } from './destellos.js'
import { ENTRENADORES, ponerEntrenador, hablar } from './entrenador.js'
import { leer, escribir } from './salones.js'
import { t } from './textos.js'
import './aprender.css'

const ESTRELLA = { class: 'marker-estrella', slice: 'markerEstrella' }
const PASOS = 4
const $ = (id) => document.getElementById(id)
const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms))

// 1. El progreso: { torre: [3, 2, 0, 0], … } con las estrellas de cada paso
let progreso = {}
try {
  progreso = JSON.parse(leer('aprender') ?? '{}') ?? {}
} catch { /* guardado estropeado: se empieza de cero */ }

const notas = (etapa) => Array.from({ length: PASOS }, (_, i) => Number(progreso[etapa.clave]?.[i]) || 0)
const suma = (lista) => lista.reduce((a, b) => a + b, 0)
const terminada = (etapa) => notas(etapa).every((n) => n > 0)
const sinNivel = () => !leer('aprender-nivel') && !suma(ETAPAS.flatMap(notas))
const dibujar = (n) => '★'.repeat(n) + '☆'.repeat(3 - n)

function anotar(etapa, i, estrellas) {
  const lista = notas(etapa)
  lista[i] = Math.max(lista[i], estrellas)
  progreso[etapa.clave] = lista
  escribir('aprender', JSON.stringify(progreso))
}

// Crea un elemento con clase y contenido, para no repetir tres líneas cada vez
function crear(etiqueta, clase, ...contenido) {
  const e = document.createElement(etiqueta)
  e.className = clase
  e.append(...contenido)
  if (etiqueta === 'button') e.type = 'button'
  return e
}

// Una pieza del juego (el dibujo ya está en la página, lo carga el tablero) o un signo
function dibujo(icono) {
  if (!/^[wb][kqrbnp]$/.test(icono)) return crear('span', 'signo', icono)
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 40 40')
  svg.setAttribute('aria-hidden', 'true')
  const uso = document.createElementNS('http://www.w3.org/2000/svg', 'use')
  uso.setAttribute('href', `#${icono}`)
  svg.append(uso)
  return svg
}

// 2. El camino
function pintarCamino() {
  // La etapa que toca: la primera sin terminar a partir de donde te colocó la prueba de nivel
  const inicio = Math.max(0, ETAPAS.findIndex((e) => e.clave === leer('aprender-nivel')))
  const actual = ETAPAS.slice(inicio).find((e) => !terminada(e)) ?? ETAPAS.find((e) => !terminada(e))
  const hechas = ETAPAS.filter(terminada).length
  const estrellas = suma(ETAPAS.flatMap(notas))
  $('saludo').textContent = !estrellas ? t().saludoNuevo(t().etapas[actual.clave].titulo)
    : actual ? t().saludoSigue(t().etapas[actual.clave].titulo) : t().saludoFin
  hablar($('saludo').textContent)
  $('progreso').max = ETAPAS.length
  $('progreso').value = hechas
  $('progreso').setAttribute('aria-label', t().progreso(hechas, ETAPAS.length))
  $('cuenta').textContent = `${t().progreso(hechas, ETAPAS.length)} · ★ ${estrellas}/${ETAPAS.length * PASOS * 3}`
  $('borrar-progreso').hidden = !estrellas

  $('etapas').replaceChildren(...BLOQUES.flatMap((bloque) => {
    const lista = crear('ol', 'cana', ...bloque.etapas.map((etapa) => {
      const { titulo, lema } = t().etapas[etapa.clave]
      const numero = ETAPAS.indexOf(etapa) + 1
      const n = notas(etapa)
      const marcas = crear('span', 'marcas', ...n.map((x) => crear('i', x ? 'hecho' : '')))
      const medalla = crear('span', 'medalla', dibujo(etapa.icono))
      const texto = crear('span', 'rotulo', crear('b', '', `${numero}. ${titulo}`), crear('small', '', lema), marcas)
      const boton = crear('button', 'etapa', medalla, texto)
      if (terminada(etapa)) boton.classList.add('terminada')
      else if (numero <= inicio) boton.classList.add('saltada')
      if (etapa === actual) {
        boton.classList.add('actual')
        boton.setAttribute('aria-current', 'step')
      }
      boton.setAttribute('aria-label', `${t().etapa(numero)}: ${titulo}. ${lema}. ${suma(n)}/${PASOS * 3} ★`)
      boton.addEventListener('click', () => { location.hash = `aprender/${etapa.clave}` })
      return crear('li', '', boton)
    }))
    return [crear('h3', '', t().bloques[bloque.clave]), lista]
  }))
}

// 3. El tablero de los pasos. Se crea la primera vez que hace falta.
let tablero = null
function prepararTablero() {
  if (tablero) return
  tablero = new Chessboard($('tablero-aprender'), {
    assetsUrl: `${import.meta.env.BASE_URL}assets/`,
    style: { cssClass: 'bambu', pieces: { file: 'pieces/frachess.svg' } },
    extensions: [{ class: Markers }, { class: PromotionDialog }, { class: Arrows }],
  })
  tablero.enableMoveInput(alMover, 'w')
  $('tablero-aprender').addEventListener('pointerdown', (e) => {
    const casilla = e.target.closest('[data-square]')?.dataset.square
    if (casilla && paso?.tipo === 'casillas') tocar(casilla)
  })
}

let etapa = null // la etapa abierta, o null en el camino
let indice = 0 // qué paso de los cuatro
let paso = null
let estado = null
let ocupado = false // true mientras se enseña algo: no se puede mover
let pistas = 0
let fallos = 0 // solo para "casillas"
let fallado = false // acaba de fallar: al tocar una pieza se vuelve a leer el objetivo
let intento = 0 // cambia en cada intento, para descartar lo que llegue tarde

// Lo que dice el entrenador, como función para poder repetirlo en el otro idioma
let voz = () => ''
function decir(texto, tono = '') {
  voz = texto
  $('voz').textContent = texto()
  $('globo').dataset.tono = tono
  hablar(texto(), tono)
}

function limpiarTablero() {
  tablero.removeArrows()
  tablero.removeMarkers()
}

function pintarEstrellas() {
  tablero.removeMarkers(ESTRELLA)
  for (const e of estado.estrellas) tablero.addMarker(ESTRELLA, e.slice(-2))
}

// Un paso se abre cuando los anteriores están resueltos
const abierto = (i) => notas(etapa).slice(0, i).every((n) => n > 0)

function pintarPasos() {
  $('titulo-etapa').textContent = `${numeroEtapa()}. ${t().etapas[etapa.clave].titulo}`
  $('pasos').replaceChildren(...notas(etapa).map((n, i) => {
    const boton = crear('button', n ? 'hecho' : '', String(i + 1), crear('small', '', n ? dibujar(n) : '☆☆☆'))
    boton.setAttribute('aria-label', `${t().paso(i + 1, PASOS)}, ${n}/3 ★`)
    if (i === indice) boton.setAttribute('aria-current', 'step')
    boton.disabled = i !== indice && !abierto(i)
    boton.addEventListener('click', () => abrirPaso(i))
    return crear('li', '', boton)
  }))
}

const numeroEtapa = () => ETAPAS.indexOf(etapa) + 1
const meta = () => t().etapas[etapa.clave].metas[indice]

function abrirPaso(i) {
  intento++
  cerrarPartido()
  indice = i
  paso = etapa.pasos[i]
  ocupado = false
  pistas = 0
  fallos = 0
  fallado = false
  limpiarTablero()
  tablero.removeLegalMovesMarkers()
  pintarPasos()
  $('pista-paso').disabled = false
  $('siguiente').hidden = true
  $('repetir').classList.remove('destacado')
  $('pista-paso').hidden = false
  $('deshacer-paso').hidden = paso.tipo !== 'partido'
  if (paso.tipo === 'partido') return abrirPartido()

  colocar()
  if (paso.tipo === 'casillas') pedirCasilla()
  else decir(meta)
}

// Pone el ejercicio en su posición inicial
function colocar() {
  estado = empezar(paso)
  ocupado = false
  limpiarTablero()
  tablero.setPosition(estado.fen)
  pintarEstrellas()
  for (const f of paso.flechas ?? []) tablero.addArrow(ARROW_TYPE.success, f.slice(0, 2), f.slice(2))
  $('pista-paso').disabled = false
  if (paso.antes) ensenarAntes()
}

// Captura al paso: primero se ve avanzar el peón negro
async function ensenarAntes() {
  const este = intento
  ocupado = true
  tablero.setPosition(paso.fen)
  await pausa(700)
  if (este !== intento) return
  await tablero.setPosition(estado.fen, true)
  if (este === intento) ocupado = false
}

// 4. Tu jugada
const posibles = (casilla) => partida
  ? partida.moves({ square: casilla, verbose: true })
  : opciones(paso, estado, casilla)
const posicion = () => (partida ? partida.fen() : estado.fen)
const hacer = (jugada) => (partida ? jugarPartido(jugada) : mover(jugada))

function alMover(evento) {
  if (evento.type === INPUT_EVENT_TYPE.moveInputStarted) {
    // La prueba de nivel se contesta con los botones, no moviendo
    if (ocupado || !paso || prueba || paso.tipo === 'casillas') return false
    const jugadas = posibles(evento.squareFrom)
    tablero.addLegalMovesMarkers(jugadas)
    if (fallado) {
      fallado = false
      decir(meta)
    }
    // En las primeras etapas, el entrenador recuerda cómo se mueve cada pieza
    if (partida && jugadas.length && numeroEtapa() <= 12 && !partida.isCheck()) {
      const { type } = partida.get(evento.squareFrom)
      decir(() => t().piezas[type])
    }
    return jugadas.length > 0
  }

  if (evento.type === INPUT_EVENT_TYPE.validateMoveInput) {
    tablero.removeLegalMovesMarkers()
    const { squareFrom: from, squareTo: to } = evento
    const jugada = posibles(from).find((j) => j.to === to)
    if (!jugada) return false
    if (jugada.promotion) {
      const este = intento
      tablero.showPromotionDialog(to, 'w', ({ type, piece }) => {
        if (este !== intento) return
        if (type === PROMOTION_DIALOG_RESULT_TYPE.pieceSelected) hacer({ from, to, promotion: piece.charAt(1) })
        else tablero.setPosition(posicion())
      })
    } else hacer({ from, to })
    return true
  }

  if (evento.type === INPUT_EVENT_TYPE.moveInputCanceled) tablero.removeLegalMovesMarkers()
}

async function mover(jugada) {
  const este = intento
  const sigue = () => este === intento
  ocupado = true
  const quedaban = estado.estrellas.length
  const r = aplicar(paso, estado, jugada)
  estado = r.estado
  limpiarTablero()
  // Espera a que termine la animación (necesario para enroque y captura al paso)
  await tablero.state.moveInputProcess
  if (!sigue()) return
  await tablero.setPosition(r.tras, true)
  if (!sigue()) return
  pintarEstrellas()
  if (r.comida || estado.estrellas.length < quedaban) destellos(jugada.to, '#tablero-aprender')

  if (r.fin === 'bien') return acierto(puntuar(paso, estado.jugadas, pistas > 0))
  if (r.fin === 'mal') return fallo(r)
  if (r.replica) {
    await pausa(450)
    if (!sigue()) return
    await tablero.setPosition(estado.fen, true)
    if (!sigue()) return
    decir(() => t().sigueAsi, 'bien')
  }
  ocupado = false
}

// Un fallo: se explica, se enseña el castigo y el tablero vuelve solo al principio.
// No hay forma de pasar al siguiente ejercicio sin resolver este.
async function fallo({ motivo, replica }) {
  const este = intento
  const porque = () => t().fallos[motivo](t().conArticulo[replica?.piece], t().conArticulo[replica?.captured])
  decir(porque, 'mal')
  $('pista-paso').disabled = true
  if (replica) {
    tablero.addArrow(ARROW_TYPE.danger, replica.from, replica.to)
    await pausa(900)
    if (este !== intento) return
    if (replica.after) tablero.setPosition(replica.after, true)
  }
  await pausa(2200)
  if (este !== intento) return
  colocar()
  fallado = true
  decir(() => `${porque()} ${t().otraVez}`, 'mal')
}

// 5. "Toca la casilla e4"
const objetivo = () => paso.objetivos[estado.jugadas]
const pedirCasilla = () => decir(() => `${meta()} ${t().toca(objetivo())}`)

function tocar(casilla) {
  if (ocupado) return
  if (casilla !== objetivo()) {
    fallos++
    const buscada = objetivo()
    decir(() => t().esaEs(casilla, buscada), 'mal')
    return
  }
  tablero.removeMarkers(MARKER_TYPE.framePrimary)
  tablero.addMarker(MARKER_TYPE.square, casilla)
  destellos(casilla, '#tablero-aprender')
  estado.jugadas++
  if (objetivo()) {
    const siguiente = objetivo()
    decir(() => t().toca(siguiente), 'bien')
  } else {
    ocupado = true
    acierto(Math.max(1, 3 - fallos - (pistas ? 1 : 0)))
  }
}

// 6. El partido del paso 4: completo, contra una máquina más fuerte en cada etapa.
// Se guarda en cada jugada, para poder cerrar la app y seguir otro día.
let partida = null // la partida en marcha, o null en los ejercicios
let motor = null

const hueco = () => `partido-${etapa.clave}`
const guardarPartido = () => escribir(hueco(), JSON.stringify({ pgn: partida.pgn(), ayudas: pistas }))

function cerrarPartido() {
  motor?.apagar()
  motor = null
  partida = null
}

function abrirPartido() {
  partida = new Chess()
  motor = crearMotor()
  try {
    const { pgn, ayudas } = JSON.parse(leer(hueco()))
    partida.loadPgn(pgn)
    pistas = ayudas
  } catch {
    partida.reset() // no había partida guardada
  }
  tablero.setPosition(partida.fen())
  const empezada = partida.history().length > 0
  const n = numeroEtapa()
  decir(() => (empezada ? t().partidoSigue : t().partido(n)))
  if (partida.turn() === 'b') turnoRival()
  else alternarAyudas()
}

function alternarAyudas() {
  const jugable = !ocupado && !partida.isGameOver()
  $('pista-paso').disabled = !jugable
  $('deshacer-paso').disabled = !jugable || partida.history().length < 2
}

async function jugarPartido(jugada) {
  const este = intento
  ocupado = true
  const hecha = partida.move(jugada)
  guardarPartido()
  limpiarTablero()
  alternarAyudas()
  await tablero.state.moveInputProcess
  if (este !== intento) return
  await tablero.setPosition(partida.fen(), true)
  if (este !== intento) return
  if (hecha.captured) destellos(hecha.to, '#tablero-aprender')
  if (partida.isGameOver()) finPartido()
  else turnoRival()
}

async function turnoRival() {
  const este = intento
  ocupado = true
  alternarAyudas()
  decir(() => t().pensando)
  try {
    const [jugada] = await Promise.all([
      motor.pensar(partida.fen(), rivalDeEtapa(numeroEtapa())),
      pausa(500), // para que se vea venir
    ])
    if (este !== intento) return
    const hecha = partida.move(jugada)
    guardarPartido()
    await tablero.setPosition(partida.fen(), true)
    if (este !== intento) return
    if (hecha.captured) destellos(hecha.to, '#tablero-aprender')
    if (partida.isGameOver()) return finPartido()
    tablero.addMarker(MARKER_TYPE.square, hecha.from)
    tablero.addMarker(MARKER_TYPE.square, hecha.to)
    if (partida.isCheck()) decir(() => t().consejoJaque, 'mal')
    else decir(() => t().haMovido(t().conArticulo[hecha.piece], hecha.to, t().conArticulo[hecha.captured]))
    ocupado = false
    alternarAyudas()
  } catch {
    if (este === intento) decir(() => t().sinMotor, 'mal')
  }
}

// Quita tu última jugada y la respuesta de la máquina. Cuenta como ayuda.
function deshacerPartido() {
  if (!partida || ocupado || partida.history().length < 2) return
  partida.undo()
  partida.undo()
  pistas++
  guardarPartido()
  limpiarTablero()
  tablero.setPosition(partida.fen(), true)
  decir(() => t().deshecho)
  alternarAyudas()
}

async function pistaPartido() {
  const este = intento
  ocupado = true
  pistas++
  alternarAyudas()
  decir(() => t().pensandoPista)
  try {
    const { from, to } = await motor.pensar(partida.fen(), 'pista')
    if (este !== intento) return
    const { type } = partida.get(from)
    guardarPartido()
    limpiarTablero()
    tablero.addArrow(ARROW_TYPE.success, from, to)
    decir(() => t().prueba(t().nombres[type], from, to))
    ocupado = false
    alternarAyudas()
  } catch {
    if (este === intento) decir(() => t().sinMotor, 'mal')
  }
}

// Vale terminar el partido; ganar da más estrellas
function finPartido() {
  escribir(hueco(), '')
  const gano = partida.isCheckmate() && partida.turn() === 'b'
  const pierdo = partida.isCheckmate() && !gano
  const ahogado = partida.isStalemate()
  const conAyuda = pistas > 0
  acierto(gano ? (conAyuda ? 2 : 3) : pierdo ? 1 : 2, () => {
    if (gano) return conAyuda ? t().ganasConAyuda : t().ganas
    return pierdo ? t().pierdes : ahogado ? t().ahogado : t().tablas
  })
}

// 7. Paso superado
function acierto(estrellas, elogio = () => t().bravo[estrellas]) {
  ocupado = true
  anotar(etapa, indice, estrellas)
  pintarPasos()
  const acabada = terminada(etapa)
  const esta = etapa
  decir(() => `${dibujar(estrellas)} ${elogio()}${acabada && indice === PASOS - 1 ? ` ${t().etapas[esta.clave].fin}` : ''}`, 'bien')
  $('pista-paso').hidden = true
  $('deshacer-paso').hidden = true
  rotularSiguiente()
  $('siguiente').hidden = false
  $('siguiente').focus({ preventScroll: true })
}

// El paso que viene: el siguiente, el primero que falte, o null si toca cambiar de etapa
function pasoSiguiente() {
  if (indice < PASOS - 1) return indice + 1
  const falta = notas(etapa).indexOf(0)
  return falta === -1 ? null : falta
}

function rotularSiguiente() {
  const otra = ETAPAS[ETAPAS.indexOf(etapa) + 1]
  $('siguiente').textContent = pasoSiguiente() !== null ? t().siguientePaso
    : otra ? t().siguienteEtapa(t().etapas[otra.clave].titulo) : t().verCamino
}

function avanzar() {
  const i = pasoSiguiente()
  const otra = ETAPAS[ETAPAS.indexOf(etapa) + 1]
  if (i !== null) abrirPaso(i)
  else location.hash = otra ? `aprender/${otra.clave}` : 'aprender'
}

// La primera pista señala la pieza; la segunda, la jugada entera
function darPista() {
  if (ocupado) return
  if (partida) return pistaPartido()
  pistas++
  if (paso.tipo === 'casillas') {
    tablero.addMarker(MARKER_TYPE.framePrimary, objetivo())
    return
  }
  fallado = false
  const jugada = resolver(paso, estado, 1500)?.[0]
  if (!jugada) {
    decir(() => t().sinSalida, 'mal')
    $('repetir').classList.add('destacado')
    return
  }
  const pieza = tablero.getPiece(jugada.from)[1]
  limpiarTablero()
  pintarEstrellas()
  if (pistas === 1) {
    tablero.addMarker(MARKER_TYPE.framePrimary, jugada.from)
    decir(() => t().fijate(t().conArticulo[pieza], jugada.from))
  } else {
    tablero.addArrow(ARROW_TYPE.success, jugada.from, jugada.to)
    decir(() => t().prueba(t().nombres[pieza], jugada.from, jugada.to))
  }
}

// 8. La prueba de nivel. Las preguntas y cómo se calcula el nivel están en prueba.js
let prueba = null // { grupo, i, falladas } mientras se hace
let respuestas = [] // los botones que se ofrecen: [texto, acción]

function ofrecer(lista) {
  respuestas = lista
  pintarRespuestas()
}

function pintarRespuestas() {
  $('respuestas').classList.toggle('parejas', respuestas.length === 4)
  $('respuestas').replaceChildren(...respuestas.map(([texto, accion, clase = '']) => {
    const boton = crear('button', clase, texto())
    if (accion) boton.addEventListener('click', accion)
    else boton.disabled = true
    return boton
  }))
}

function abrirPrueba() {
  prueba = { grupo: 0, i: -1, falladas: [] }
  paso = { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' }
  colocar()
  decir(() => t().saludoPrueba)
  ofrecer([
    [() => t().nunca, () => acabarPrueba(ETAPAS[0].clave)],
    [() => t().algo, siguientePregunta, 'destacado'],
  ])
  pintarTituloPrueba()
}

const total = PREGUNTAS.flat().length
function pintarTituloPrueba() {
  const numero = prueba.grupo * 2 + prueba.i + 1
  $('titulo-etapa').textContent = prueba.i < 0 || prueba.fin ? t().tituloPruebaInicio : t().tituloPrueba(numero, total)
}

function siguientePregunta() {
  prueba.i++
  if (prueba.i === PREGUNTAS[prueba.grupo].length) {
    const { falladas, grupo } = prueba
    if (falladas.length) return acabarPrueba(falladas.length > 1 ? BLOQUES[grupo].etapas[0].clave : falladas[0])
    if (!PREGUNTAS[grupo + 1]) return acabarPrueba(SI_TODO_BIEN)
    prueba.grupo++
    prueba.i = 0
  }
  paso = PREGUNTAS[prueba.grupo][prueba.i]
  intento++
  colocar()
  if (paso.marca) tablero.addMarker(MARKER_TYPE.framePrimary, paso.marca)
  const { etapa: clave, jugadas } = paso
  decir(() => t().preguntas[clave].texto)
  const rotulo = (n) => {
    if (!jugadas) return t().preguntas[clave].opciones[n]
    const { type } = new Chess(estado.fen, { skipValidation: true }).get(jugadas[n].slice(0, 2))
    return t().opcionJugada(t().nombres[type], jugadas[n].slice(2))
  }
  // La primera opción es la correcta: se barajan para que no se note
  const orden = [0, 1, 2].map((n) => [Math.random(), n]).sort((a, b) => a[0] - b[0]).map(([, n]) => n)
  const contestarCon = (elegida) => {
    ofrecer([
      ...orden.map((n) => [() => rotulo(n), null, n === 0 ? 'correcta' : n === elegida ? 'errada' : '']),
      [() => t().noLoSe, null, 'suave'],
    ])
    contestar(elegida === 0)
  }
  ofrecer([
    ...orden.map((n) => [() => rotulo(n), () => contestarCon(n)]),
    [() => t().noLoSe, () => contestarCon(-1), 'suave'],
  ])
  pintarTituloPrueba()
}

// Enseña la respuesta buena un momento y sigue
async function contestar(bien) {
  const este = ++intento
  if (!bien) prueba.falladas.push(paso.etapa)
  const turno = prueba.i
  const buena = paso.jugadas?.[0]
  if (buena) tablero.addArrow(ARROW_TYPE.success, buena.slice(0, 2), buena.slice(2))
  decir(() => (bien ? t().pruebaBien[turno] : t().pruebaMal), bien ? 'bien' : '')
  await pausa(bien ? 1300 : 2200)
  if (este === intento) siguientePregunta()
}

function acabarPrueba(clave) {
  escribir('aprender-nivel', clave)
  prueba.fin = true
  const n = ETAPAS.findIndex((e) => e.clave === clave) + 1
  paso = { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' }
  colocar()
  decir(() => t().resultado(n, t().etapas[clave].titulo), 'bien')
  ofrecer([
    [() => t().irEtapa(n), () => { location.hash = `aprender/${clave}` }, 'destacado'],
    [() => t().verCamino, () => { location.hash = 'aprender' }],
  ])
  pintarTituloPrueba()
}

// 9. Elegir entrenador: al tocar a cada uno, se presenta
let candidato = null // el que se está presentando, o null fuera de esta pantalla

function vestirEntrenador() {
  const clave = ENTRENADORES.includes(leer('aprender-entrenador')) ? leer('aprender-entrenador') : ENTRENADORES[0]
  for (const hueco of document.querySelectorAll('.entrenador:not(.presentacion) .persona')) ponerEntrenador(hueco, clave)
}

function abrirEleccion() {
  const elegido = leer('aprender-entrenador')
  $('candidatos').replaceChildren(...ENTRENADORES.map((clave) => {
    const boton = crear('button', 'candidato')
    const cara = crear('span', 'cara')
    ponerEntrenador(cara, clave)
    boton.append(cara, crear('span', 'nombre'))
    boton.addEventListener('click', () => presentar(clave))
    return boton
  }))
  presentar(ENTRENADORES.includes(elegido) ? elegido : ENTRENADORES[0])
}

function presentar(clave) {
  candidato = clave
  ponerEntrenador($('candidato'), clave)
  rotularEleccion()
  hablar($('presentacion').textContent)
}

function rotularEleccion() {
  const { nombre, saludo } = t().entrenadores[candidato]
  $('presentacion').textContent = saludo
  $('elegir').textContent = t().elegirA(nombre)
  for (const [i, boton] of [...$('candidatos').children].entries()) {
    boton.setAttribute('aria-pressed', ENTRENADORES[i] === candidato)
    boton.querySelector('.nombre').textContent = t().entrenadores[ENTRENADORES[i]].nombre
  }
}

// 10. Abrir, cerrar y cambiar de idioma. La dirección manda: #aprender o #aprender/torre
function mostrar() {
  const [raiz, clave] = location.hash.slice(1).split('/')
  const dentro = raiz === 'aprender'
  // La primera vez, antes de los ejercicios: eliges entrenador y él te pregunta qué nivel tienes
  if (dentro && !clave && !leer('aprender-entrenador')) {
    location.replace('#aprender/entrenador')
    return
  }
  if (dentro && !clave && sinNivel()) {
    location.replace('#aprender/prueba')
    return
  }
  const haciendoPrueba = dentro && clave === 'prueba'
  const eligiendo = dentro && clave === 'entrenador'
  $('juego').hidden = dentro
  $('pantalla-aprender').hidden = !dentro
  intento++ // lo que estuviera a medias ya no cuenta
  cerrarPartido()
  const anterior = etapa
  etapa = dentro ? ETAPAS.find((e) => e.clave === clave) ?? null : null
  prueba = null
  candidato = null
  $('eleccion').hidden = !eligiendo
  $('camino').hidden = etapa !== null || haciendoPrueba || eligiendo
  $('leccion').hidden = etapa === null && !haciendoPrueba
  $('pasos').hidden = $('mandos').hidden = haciendoPrueba
  $('respuestas').hidden = !haciendoPrueba
  if (eligiendo) {
    abrirEleccion()
    window.scrollTo(0, 0)
  } else if (haciendoPrueba) {
    prepararTablero()
    abrirPrueba()
    window.scrollTo(0, 0)
  } else if (etapa) {
    prepararTablero()
    abrirPaso(Math.max(0, notas(etapa).indexOf(0)))
    window.scrollTo(0, 0)
  } else if (dentro) {
    pintarCamino()
    const destino = anterior ? $('etapas').querySelectorAll('.etapa')[ETAPAS.indexOf(anterior)] : $('etapas').querySelector('.actual')
    if (destino && destino !== $('etapas').querySelector('.etapa')) destino.scrollIntoView({ block: 'center' })
    else window.scrollTo(0, 0)
  }
}

export function traducirAprender() {
  if ($('pantalla-aprender').hidden) return
  if (candidato) {
    rotularEleccion()
    return
  }
  if (prueba) {
    pintarTituloPrueba()
    pintarRespuestas()
    $('voz').textContent = voz()
    return
  }
  if (!etapa) return pintarCamino()
  pintarPasos()
  $('voz').textContent = voz()
  if (!$('siguiente').hidden) rotularSiguiente()
}

export function iniciarAprender() {
  vestirEntrenador()
  $('abrir-aprender').addEventListener('click', () => { location.hash = 'aprender' })
  // Sin nivel todavía, el camino volvería a abrir la prueba: se sale al juego
  const volver = () => { location.hash = sinNivel() ? '' : 'aprender' }
  $('ver-camino').addEventListener('click', volver)
  $('dejar-eleccion').addEventListener('click', volver)
  $('cambiar-entrenador').addEventListener('click', () => { location.hash = 'aprender/entrenador' })
  $('elegir').addEventListener('click', () => {
    escribir('aprender-entrenador', candidato)
    vestirEntrenador()
    location.hash = 'aprender'
  })
  $('volver-juego').addEventListener('click', () => { location.hash = '' })
  $('pista-paso').addEventListener('click', darPista)
  $('deshacer-paso').addEventListener('click', deshacerPartido)
  $('hacer-prueba').addEventListener('click', () => { location.hash = 'aprender/prueba' })
  $('repetir').addEventListener('click', () => {
    if (partida && !partida.isGameOver() && partida.history().length) {
      if (!confirm(t().preguntaNueva)) return
      escribir(hueco(), '')
    }
    abrirPaso(indice)
  })
  $('siguiente').addEventListener('click', avanzar)
  $('borrar-progreso').addEventListener('click', () => {
    if (!confirm(t().preguntaProgreso)) return
    progreso = {}
    escribir('aprender', '{}')
    escribir('aprender-nivel', ETAPAS[0].clave)
    pintarCamino()
  })
  window.addEventListener('hashchange', mostrar)
  mostrar()
}

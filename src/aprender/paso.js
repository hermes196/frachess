// Las reglas de los pasos de "Aprender". Aquí no se toca la pantalla:
// así `npm test` puede resolver todos los pasos y avisar si alguno está mal.
//
// Un paso tiene una posición (fen) y un tipo:
//   estrellas  recoger estrellas ("e4", o "Qd1" si solo vale con la dama) y, con comer: true, todas las negras
//   jaque      dar jaque sin regalar la pieza
//   escapar    salir del jaque
//   proteger   que las negras no puedan ganar material
//   valor      hacer la captura que más gana
//   mate       dar mate en `en` jugadas
//   ahogar     dejar al rey negro ahogado
//   enrocar    enrocar por el lado `lado` ("k" corto, "q" largo)
//   linea      encontrar las jugadas exactas de `linea` (tú, máquina, tú…)
//   casillas   tocar las casillas que se piden
import { Chess } from 'chess.js'

const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }

// skipValidation: en los primeros pasos no hay reyes y chess.js protestaría
const abrir = (fen) => new Chess(fen, { skipValidation: true })
const uci = (j) => j.from + j.to + (j.promotion ?? '')

// Devuelve el turno a las blancas, para los pasos en los que las negras no juegan
function otraVezBlancas(fen) {
  const [piezas, , enroque] = fen.split(' ')
  return `${piezas} w ${enroque} - 0 1`
}

export function empezar(paso) {
  let fen = paso.fen.includes(' ') ? paso.fen : `${paso.fen} w - - 0 1`
  if (paso.antes) {
    // Las negras acaban de jugar: hace falta para la captura al paso
    const chess = abrir(fen)
    chess.move(paso.antes)
    fen = chess.fen()
  }
  return { fen, estrellas: paso.estrellas ?? [], jugadas: 0 }
}

// Adónde puede ir la pieza. Con `libre` se dejan probar también las jugadas
// que dejan al rey en jaque, para poder explicar por qué no valen.
export function opciones(paso, { fen }, casilla) {
  const chess = abrir(fen)
  const pieza = chess.get(casilla)
  if (pieza?.color !== 'w') return []
  if (!paso.libre) return chess.moves({ square: casilla, verbose: true })

  if (pieza.type === 'k') {
    const columna = casilla.charCodeAt(0)
    const fila = Number(casilla[1])
    const lista = []
    for (let c = columna - 1; c <= columna + 1; c++) {
      for (let f = fila - 1; f <= fila + 1; f++) {
        const to = String.fromCharCode(c) + f
        if (c < 97 || c > 104 || f < 1 || f > 8 || chess.get(to)?.color === 'w') continue
        lista.push({ from: casilla, to })
      }
    }
    return lista
  }
  // Cambiar el rey por un caballo hace que chess.js deje de vigilar los jaques.
  // El resto de la posición se copia tal cual, para no perder la captura al paso.
  const [rey] = chess.findPiece({ type: 'k', color: 'w' })
  if (!rey) return chess.moves({ square: casilla, verbose: true })
  chess.remove(rey)
  chess.put({ type: 'n', color: 'w' }, rey)
  const sinRey = [chess.fen().split(' ')[0], 'w', '-', ...fen.split(' ').slice(3)].join(' ')
  return abrir(sinRey).moves({ square: casilla, verbose: true }).map(({ from, to, promotion }) => ({ from, to, promotion }))
}

// La captura negra que más material gana, o null si ninguna gana nada
function capturaMala(fen) {
  const chess = abrir(fen)
  const blancas = chess.board().flat().filter((p) => p?.color === 'w')
  if (!blancas.some((p) => chess.isAttacked(p.square, 'b'))) return null // atajo: nada atacado
  let peor = null
  let perdida = 0
  for (const j of chess.moves({ verbose: true })) {
    if (!j.captured) continue
    const defendida = abrir(j.after).moves({ verbose: true }).some((r) => r.to === j.to)
    const neto = VALOR[j.captured] - (defendida ? VALOR[j.piece] : 0)
    if (neto > perdida) [peor, perdida] = [j, neto]
  }
  return peor
}

// Lo que gana una captura blanca, contando si te pueden comer después
function ganancia(j) {
  if (!j.captured) return 0
  const defendida = abrir(j.after).moves({ verbose: true }).some((r) => r.to === j.to)
  return VALOR[j.captured] - (defendida ? VALOR[j.piece] : 0)
}

// Si tras esta jugada blanca hay mate forzado en `n` más, devuelve null;
// si no, la respuesta negra que se escapa
function escapatoria(fen, n) {
  for (const negra of abrir(fen).moves({ verbose: true })) {
    const mata = abrir(negra.after).moves({ verbose: true }).some((blanca) => {
      const chess = abrir(blanca.after)
      if (chess.isCheckmate()) return true
      return n > 1 && !chess.isStalemate() && escapatoria(blanca.after, n - 1) === null
    })
    if (!mata) return negra
  }
  return null
}

const mal = (estado, motivo, replica = null) => ({ estado, tras: estado.fen, fin: 'mal', motivo, replica })

// Hace una jugada. Devuelve el estado nuevo y:
//   fin      'bien', 'mal' o null si el paso sigue
//   tras     la posición justo después de tu jugada, antes de la réplica
//   motivo   por qué está mal (clave de t().fallos)
//   replica  la jugada negra que se enseña después
export function aplicar(paso, estado, jugada) {
  // El buscador ya trae la jugada calculada (con `after`); la pantalla solo from y to
  const j = jugada.after ? jugada : abrir(estado.fen)
    .moves({ square: jugada.from, verbose: true })
    .find((m) => m.to === jugada.to && m.promotion === jugada.promotion)
  const jugadas = estado.jugadas + 1

  if (!j) {
    // Solo pasa con `libre`: la jugada deja al rey en jaque
    const chess = abrir(estado.fen)
    chess.put(chess.remove(jugada.from), jugada.to)
    const [rey] = chess.findPiece({ type: 'k', color: 'w' })
    const [atacante] = chess.attackers(rey, 'b')
    const pieza = chess.get(atacante).type
    return mal({ ...estado, fen: chess.fen(), jugadas }, 'reyEnJaque', { from: atacante, to: rey, piece: pieza })
  }

  const nuevo = { ...estado, fen: j.after, jugadas }
  const bien = { estado: nuevo, tras: j.after, fin: 'bien', comida: j.captured }
  const sigue = (replica = null) => ({
    estado: { ...nuevo, fen: replica ? replica.after : otraVezBlancas(j.after) },
    tras: j.after,
    fin: null,
    replica,
    comida: j.captured,
  })

  switch (paso.tipo ?? 'estrellas') {
    case 'estrellas': {
      const queda = j.promotion ?? j.piece
      nuevo.estrellas = estado.estrellas.filter((e) => e.slice(-2) !== j.to || (e.length === 3 && e[0].toLowerCase() !== queda))
      const come = paso.peligro && capturaMala(j.after)
      if (come) return mal(nuevo, 'teComen', come)
      const negras = paso.comer && /[pnbrq]/.test(j.after.split(' ')[0])
      return nuevo.estrellas.length || negras ? sigue() : bien
    }
    case 'jaque': {
      if (!abrir(j.after).isCheck()) return mal(nuevo, 'sinJaque')
      const come = capturaMala(j.after)
      return come ? mal(nuevo, 'teComen', come) : bien
    }
    case 'escapar':
    case 'proteger': {
      const come = capturaMala(j.after)
      return come ? mal(nuevo, 'teComen', come) : bien
    }
    case 'valor': {
      const mejor = Math.max(...abrir(estado.fen).moves({ verbose: true }).map(ganancia))
      if (ganancia(j) === mejor) return bien
      const come = capturaMala(j.after)
      return come ? mal(nuevo, 'teComen', come) : mal(nuevo, 'hayMejor')
    }
    case 'mate': {
      const chess = abrir(j.after)
      if (chess.isCheckmate()) return bien
      if (chess.isStalemate()) return mal(nuevo, 'ahogado')
      const faltan = (paso.en ?? 1) - jugadas
      if (faltan < 1) return mal(nuevo, chess.isCheck() ? 'noEsMate' : 'sinJaque', chess.moves({ verbose: true })[0])
      const huida = escapatoria(j.after, faltan)
      if (huida) return mal(nuevo, 'seEscapa', huida)
      return sigue(chess.moves({ verbose: true }).find((r) => r.captured) ?? chess.moves({ verbose: true })[0])
    }
    case 'ahogar': {
      const chess = abrir(j.after)
      if (chess.isStalemate()) return bien
      return mal(nuevo, chess.isCheck() ? 'esJaque' : 'puedeMover', chess.moves({ verbose: true })[0])
    }
    case 'enrocar': {
      if (j.isKingsideCastle() || j.isQueensideCastle()) {
        return j.isKingsideCastle() === (paso.lado === 'k') ? bien : mal(nuevo, 'otroLado')
      }
      const permiso = j.after.split(' ')[2].includes(paso.lado.toUpperCase())
      return permiso ? sigue() : mal(nuevo, 'sinEnroque')
    }
    case 'linea': {
      const turno = estado.jugadas * 2
      if (abrir(j.after).isCheckmate()) return bien // un mate siempre vale
      if (uci(j) !== paso.linea[turno]) return mal(nuevo, 'noEsEsa')
      const respuesta = paso.linea[turno + 1]
      if (!respuesta) return bien
      return sigue(abrir(j.after).moves({ verbose: true }).find((r) => uci(r) === respuesta))
    }
  }
}

// Busca el camino más corto hasta resolver el paso. Sirve para las pistas y para las pruebas.
// Si tarda más de `limite` milisegundos, se rinde y devuelve null.
export function resolver(paso, estado = empezar(paso), limite = Infinity) {
  const hasta = Date.now() + limite
  const clave = (e) => `${e.fen.split(' ').slice(0, 3)} ${e.estrellas}`
  const vistos = new Set([clave(estado)])
  let cola = [{ estado, camino: [] }]
  while (cola.length) {
    const siguiente = []
    for (const { estado: actual, camino } of cola) {
      if (Date.now() > hasta) return null
      for (const j of abrir(actual.fen).moves({ verbose: true })) {
        const r = aplicar(paso, actual, j)
        if (r.fin === 'mal') continue
        const nuevo = [...camino, { from: j.from, to: j.to, promotion: j.promotion }]
        if (r.fin === 'bien') return nuevo
        const k = clave(r.estado)
        if (vistos.has(k)) continue
        vistos.add(k)
        siguiente.push({ estado: r.estado, camino: nuevo })
      }
    }
    cola = siguiente
  }
  return null
}

// 3 estrellas si lo haces perfecto, 2 con una jugada de más o con pista, 1 si no
export function puntuar(paso, jugadas, conPista) {
  const ideal = paso.min ?? paso.en ?? (paso.linea ? Math.ceil(paso.linea.length / 2) : 1)
  const estrellas = jugadas <= ideal ? 3 : jugadas === ideal + 1 ? 2 : 1
  return conPista ? Math.min(estrellas, 2) : estrellas
}

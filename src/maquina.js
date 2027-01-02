// El rival: Stockfish funcionando dentro del móvil, en un "worker" aparte
import { Chess } from 'chess.js'

const NIVELES = {
  // azar: parte de las jugadas que se eligen sin pensar
  aprendiz: { fuerza: 0, orden: 'go depth 1', azar: 0.8 },
  pista: { fuerza: 20, orden: 'go movetime 800', azar: 0 },
  facil: { fuerza: 0, orden: 'go depth 1', azar: 0.5 },
  medio: { fuerza: 5, orden: 'go depth 5', azar: 0 },
  dificil: { fuerza: 20, orden: 'go movetime 1500', azar: 0 },
}

// El rival del partido de cada etapa de "Aprender", de la 1 (casi todo al azar) a la 30
export function rivalDeEtapa(n) {
  if (n <= 15) return { fuerza: 0, orden: 'go depth 1', azar: Math.max(0, 0.95 - (n - 1) * 0.06) }
  return { fuerza: Math.round((n - 15) * 0.8), orden: `go depth ${1 + Math.round((n - 15) / 2)}`, azar: 0 }
}

export function crearMotor() {
  const worker = new Worker(`${import.meta.env.BASE_URL}motor/stockfish.js`)
  let responder = null
  let fallar = null

  worker.onmessage = ({ data }) => {
    const [clave, jugada] = String(data).split(' ')
    if (clave === 'bestmove') responder?.(jugada)
  }
  worker.onerror = () => fallar?.(new Error('El motor no ha cargado'))
  worker.postMessage('uci')

  return {
    // nivel: un nombre de NIVELES o directamente { fuerza, orden, azar }
    async pensar(fen, nivel) {
      const { fuerza, orden, azar } = NIVELES[nivel] ?? nivel
      if (Math.random() < azar) {
        const legales = new Chess(fen).moves({ verbose: true })
        const { from, to, promotion } = legales[Math.floor(Math.random() * legales.length)]
        return { from, to, promotion }
      }
      const texto = await new Promise((bien, mal) => {
        const limite = setTimeout(() => mal(new Error('El motor no responde')), 20000)
        responder = (j) => { clearTimeout(limite); bien(j) }
        fallar = (e) => { clearTimeout(limite); mal(e) }
        worker.postMessage(`setoption name Skill Level value ${fuerza}`)
        worker.postMessage(`position fen ${fen}`)
        worker.postMessage(orden)
      })
      return { from: texto.slice(0, 2), to: texto.slice(2, 4), promotion: texto[4] }
    },
    apagar: () => worker.terminate(),
  }
}

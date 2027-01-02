// Conexión entre los dos móviles con PeerJS.
// Un servidor público solo los presenta; las jugadas viajan de un móvil al otro.
import { Peer } from 'peerjs'

const ESPERA = 12000 // lo que se espera a que conteste una llamada antes de repetirla

// anfitrion: true si creas la sala. alRecibir/alConectar/alCambiar: avisos para salon.js
export function conectar({ sala, anfitrion, admitir, datos, alRecibir, alConectar, alCambiar }) {
  let peer = null
  let conexion = null // la que está abierta
  let llamada = null // la que aún no ha contestado (solo el invitado)
  let desde = 0

  const avisar = () => alCambiar(conexion?.open ? 'conectado' : 'esperando')

  function presentarse() {
    peer = anfitrion ? new Peer(sala) : new Peer()
    peer.on('open', () => {
      avisar()
      llamar()
    })
    peer.on('connection', recibirLlamada)
    peer.on('error', ({ type }) => {
      // El rival no está: se le vuelve a llamar en la próxima revisión
      if (type === 'peer-unavailable') colgar()
      avisar()
    })
  }

  // Puede haberse abierto ya, mientras el anfitrión decidía
  const alAbrir = (nueva, f) => (nueva.open ? f() : nueva.on('open', f))

  function preparar(nueva) {
    alAbrir(nueva, () => {
      const vieja = conexion
      conexion = nueva
      if (nueva === llamada) llamada = null
      vieja?.close()
      avisar()
      alConectar()
    })
    nueva.on('data', (mensaje) => {
      if (nueva === conexion) alRecibir(mensaje)
    })
    nueva.on('close', () => {
      if (nueva !== conexion) return
      conexion = null
      avisar()
    })
  }

  function colgar() {
    llamada?.close()
    llamada = null
  }

  // El invitado llama a la sala
  function llamar() {
    if (anfitrion || conexion || !peer.open) return
    if (llamada && Date.now() - desde < ESPERA) return
    colgar()
    llamada = peer.connect(sala, { reliable: true, metadata: datos })
    desde = Date.now()
    if (llamada) preparar(llamada)
  }

  // Solo entra el rival que tú hayas aceptado; al resto se le cierra la puerta
  async function recibirLlamada(nueva) {
    if (!anfitrion) return nueva.close()
    const respuesta = await admitir(nueva.metadata ?? undefined)
    if (respuesta === 'si') return preparar(nueva)
    alAbrir(nueva, () => {
      nueva.send({ tipo: 'rechazo', motivo: respuesta })
      setTimeout(() => nueva.close(), 1000)
    })
  }

  // El iPhone corta la conexión al cambiar de app: hay que recuperarla
  function revisar() {
    if (document.visibilityState !== 'visible') return
    // PeerJS se da por vencido si falla la primera vez (sin red, o la sala aún ocupada al reabrir la app)
    if (peer.destroyed) return presentarse()
    if (peer.disconnected) peer.reconnect()
    if (conexion && !conexion.open) conexion = null
    llamar()
  }

  presentarse()
  document.addEventListener('visibilitychange', revisar)
  setInterval(revisar, 4000)

  return {
    enviar: (mensaje) => conexion?.open && conexion.send(mensaje),
    conectado: () => Boolean(conexion?.open),
  }
}

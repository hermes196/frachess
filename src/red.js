// Conexión entre los dos móviles con PeerJS.
// Un servidor público solo los presenta; las jugadas viajan de un móvil al otro.
import { Peer } from 'peerjs'

// anfitrion: true si creas la sala. alRecibir/alConectar/alCambiar: avisos para main.js
export function conectar({ sala, anfitrion, alRecibir, alConectar, alCambiar }) {
  const peer = anfitrion ? new Peer(sala) : new Peer()
  let conexion = null

  function preparar(nueva) {
    nueva.on('open', () => {
      conexion?.close()
      conexion = nueva
      alCambiar('conectado')
      alConectar()
    })
    nueva.on('data', (datos) => {
      if (nueva === conexion) alRecibir(datos)
    })
    nueva.on('close', () => {
      if (nueva !== conexion) return
      conexion = null
      alCambiar('esperando')
    })
  }

  // El invitado llama a la sala
  function llamar() {
    if (anfitrion || conexion || !peer.open) return
    preparar(peer.connect(sala, { reliable: true }))
  }

  if (anfitrion) {
    // Solo admite a un rival: si ya hay uno conectado, rechaza al resto
    peer.on('connection', (nueva) => {
      if (conexion?.open && conexion.peer !== nueva.peer) {
        nueva.on('open', () => nueva.close())
        return
      }
      preparar(nueva)
    })
  }

  peer.on('open', () => {
    alCambiar(conexion ? 'conectado' : 'esperando')
    llamar()
  })
  peer.on('error', () => alCambiar(conexion?.open ? 'conectado' : 'esperando'))

  // El iPhone corta la conexión al cambiar de app: hay que recuperarla
  function revisar() {
    if (document.visibilityState !== 'visible' || peer.destroyed) return
    if (peer.disconnected) peer.reconnect()
    if (conexion && !conexion.open) conexion = null
    llamar()
  }
  document.addEventListener('visibilitychange', revisar)
  setInterval(revisar, 4000)

  return {
    enviar: (mensaje) => conexion?.open && conexion.send(mensaje),
    conectado: () => Boolean(conexion?.open),
  }
}

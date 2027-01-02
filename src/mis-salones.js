// "Mis salones" en la pantalla principal: crear uno, volver a entrar o borrarlo
import { leer, escribir } from './almacen.js'
import { listaSalones, anotarSalon, borrarSalon } from './salones.js'
import { preguntar, avisar, pedirTexto } from './dialogo.js'
import { t, idioma } from './textos.js'
import { $, crear } from './utiles.js'

const entrar = (sala) => { location.search = `?sala=${encodeURIComponent(sala)}` }

async function crearSalon() {
  const nombre = await pedirTexto(t().nombreSalon, t().salonNuevo)
  if (nombre === null) return
  const numeros = crypto.getRandomValues(new Uint32Array(3))
  const sala = `ajedrez-${Array.from(numeros, (n) => n.toString(36)).join('')}`
  escribir(`sala-${sala}`, '')
  if (leer(`sala-${sala}`) === null) return avisar(t().privado)
  anotarSalon(sala, nombre.trim() || t().salonNuevo)
  entrar(sala)
}

export function mostrarSalones() {
  const salones = listaSalones()
  $('lista').replaceChildren(...salones.map(({ sala, nombre, fecha }) => {
    const dia = new Date(fecha).toLocaleDateString(idioma, { day: 'numeric', month: 'short' })
    const abrir = crear('button', '', `${nombre || t().salonNuevo} · ${dia}`)
    abrir.addEventListener('click', () => entrar(sala))

    const quitar = crear('button', '', '✕')
    quitar.setAttribute('aria-label', t().borrar)
    quitar.addEventListener('click', async () => {
      if (!await preguntar(t().preguntaBorrar)) return
      borrarSalon(sala)
      mostrarSalones()
    })
    return crear('li', '', abrir, quitar)
  }))
  $('salones').hidden = salones.length === 0
}

export function iniciarMisSalones() {
  $('invitar').addEventListener('click', crearSalon)
}

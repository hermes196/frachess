// Las preguntas del juego, con su propio cartel en vez de las ventanas del navegador
import { t } from './textos.js'
import { $ } from './utiles.js'

let cola = Promise.resolve() // si coinciden dos preguntas, salen de una en una

function abrir(texto, { si, no, campo }) {
  const caja = $('dialogo')
  const entrada = caja.querySelector('input')
  const [botonSi, botonNo] = caja.querySelectorAll('button')
  caja.querySelector('p').textContent = texto
  botonSi.textContent = si
  botonNo.textContent = no ?? ''
  botonNo.hidden = no === undefined
  entrada.hidden = campo === undefined
  entrada.value = campo ?? ''
  caja.returnValue = ''
  return new Promise((listo) => {
    caja.addEventListener('close', () => listo(caja.returnValue === 'si'), { once: true })
    caja.showModal()
    if (campo === undefined) botonSi.focus()
    else entrada.select()
  })
}

function encolar(texto, opciones) {
  const turno = cola.then(() => abrir(texto, opciones))
  cola = turno
  return turno
}

// Una pregunta de sí o no. Devuelve true o false.
export const preguntar = (texto) => encolar(texto, { si: t().si, no: t().no })
// Algo que solo hay que leer
export const avisar = (texto) => encolar(texto, { si: t().vale })
// Pide una palabra. Devuelve null si se cancela.
export async function pedirTexto(texto, campo = '') {
  const bien = await encolar(texto, { si: t().vale, no: t().cancelar, campo })
  return bien ? $('dialogo').querySelector('input').value : null
}

export function iniciarDialogo() {
  const caja = $('dialogo')
  const [botonSi, botonNo] = caja.querySelectorAll('button')
  botonSi.addEventListener('click', () => caja.close('si'))
  botonNo.addEventListener('click', () => caja.close())
  caja.querySelector('input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') caja.close('si')
  })
}

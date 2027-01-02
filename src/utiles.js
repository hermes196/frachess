// Atajos que se usan en toda la app
export const $ = (id) => document.getElementById(id)
export const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms))

// Crea un elemento con su clase y su contenido
export function crear(etiqueta, clase, ...contenido) {
  const e = document.createElement(etiqueta)
  e.className = clase
  e.append(...contenido)
  if (etiqueta === 'button') e.type = 'button'
  return e
}

// El dibujo de una pieza del juego ("wk" = rey blanco). Están en la página: los carga el tablero.
export function pieza(icono) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'pieza')
  svg.setAttribute('viewBox', '0 0 40 40')
  svg.setAttribute('aria-hidden', 'true')
  const uso = document.createElementNS('http://www.w3.org/2000/svg', 'use')
  uso.setAttribute('href', `#${icono}`)
  svg.append(uso)
  return svg
}

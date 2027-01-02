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

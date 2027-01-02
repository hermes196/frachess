// Lo que se guarda en el móvil. Si el navegador no deja guardar (modo privado),
// la app funciona igual, pero no recuerda nada al cerrarla.
export function leer(clave) {
  try { return localStorage.getItem(clave) } catch { return null }
}
export function escribir(clave, valor) {
  try { localStorage.setItem(clave, valor) } catch { /* sin guardado */ }
}
export function borrar(clave) {
  try { localStorage.removeItem(clave) } catch { /* sin guardado */ }
}

// Salones: partidas entre dos móviles que se pueden dejar a medias y seguir otro día.
// La partida se guarda en el móvil de quien creó el salón.
export function leer(clave) {
  try { return localStorage.getItem(clave) } catch { return null }
}
export function escribir(clave, valor) {
  try { localStorage.setItem(clave, valor) } catch { /* sin guardado */ }
}
function borrar(clave) {
  try { localStorage.removeItem(clave) } catch { /* sin guardado */ }
}

export function listaSalones() {
  try {
    const lista = JSON.parse(leer('salones') ?? '[]')
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

// Añade el salón a la lista, o actualiza su nombre y su fecha
export function anotarSalon(sala, nombre) {
  const lista = listaSalones()
  const antes = lista.find((s) => s.sala === sala)
  const salon = { sala, nombre: (nombre || antes?.nombre || '').slice(0, 30), fecha: Date.now() }
  escribir('salones', JSON.stringify([salon, ...lista.filter((s) => s.sala !== sala)]))
}

export function borrarSalon(sala) {
  escribir('salones', JSON.stringify(listaSalones().filter((s) => s.sala !== sala)))
  for (const clave of ['sala', 'palabra', 'llave']) borrar(`${clave}-${sala}`)
}

// La palabra no se guarda ni se envía tal cual, solo su huella
export async function huella(sala, palabra) {
  const datos = new TextEncoder().encode(`${sala}:${palabra.trim().toLowerCase()}`)
  const resumen = await crypto.subtle.digest('SHA-256', datos)
  return Array.from(new Uint8Array(resumen), (b) => b.toString(16).padStart(2, '0')).join('')
}

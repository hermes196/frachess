// Los entrenadores de "Aprender", en dibujo animado. Mueven la boca al hablar
// (boca, parpadeo y cejas se mueven desde aprender.css). Son caricaturas hechas para Frachess.
//
// Todos comparten cara, ojos, nariz y boca. Cada uno añade:
//   piel, pelo: [color claro, color oscuro] · iris: color de ojos
//   ropa: detrás de la cara · peinado: encima de la cara · barba, extra: opcionales
// En los dibujos, url(#en-...) son los colores definidos abajo.
import { $ } from '../utiles.js'

const TRAJE = `
  <path d="M6 100 Q8 87 24 84 L38 79 L62 79 L76 84 Q92 87 94 100Z" fill="url(#en-ropa)"/>
  <path d="M40 66 V82 L50 90 L60 82 V66Z" fill="url(#en-cuello)"/>`
const SOLAPAS = `<path d="M35 82 L25 86 L31 91 L28 93 L40 100 L36 88Z M65 82 L75 86 L69 91 L72 93 L60 100 L64 88Z" fill="url(#en-ropa)"/>`
const SUDADERA = `
  <path d="M6 100 Q8 87 24 83 L38 78 L62 78 L76 83 Q92 87 94 100Z" fill="url(#en-ropa)"/>
  <path d="M40 66 V82 Q50 89 60 82 V66Z" fill="url(#en-cuello)"/>
  <path d="M37 77 Q28 80 29 86 Q38 96 50 95 Q62 96 71 86 Q72 80 63 77 L61 82 Q50 91 39 82Z" fill="url(#en-ropa)"/>`

const PERSONAS = {
  volen: {
    piel: ['#fadcbd', '#e0ab80'], pelo: ['#6f4a2d', '#43280f'], ropa: ['#58a83f', '#2f6f24'], iris: '#5d4024',
    detras: `${SUDADERA}<path d="M50 96.5 Q45 96.5 45 101 H55 Q55 96.5 50 96.5Z" fill="#d9f7c8"/>`,
    peinado: `<path d="M27.5 46 L26 31 Q26 13 43 9 Q60 5 69 14 Q76 21 74 33 L72.5 46 L70.5 36 Q68 30 62 27 L58 31 L53 26 L47 31 L42 26 L37 31 Q31 32 29.5 37Z" fill="url(#en-pelo)"/>`,
    // La diadema de extraterrestre, por su nombre de guerra: Witty Alien
    extra: `<path d="M26.5 30 Q30 8 50 8 Q70 8 73.5 30" fill="none" stroke="#2f6f24" stroke-width="3.4"/>
      <path d="M37 11 Q34 4 28 3M63 11 Q66 4 72 3" fill="none" stroke="#2f6f24" stroke-width="2.2"/>
      <circle cx="27" cy="3.8" r="3" fill="#8fe06a"/><circle cx="73" cy="3.8" r="3" fill="#8fe06a"/>`,
  },
  magnus: {
    piel: ['#fce0c6', '#e6b28a'], pelo: ['#d3a869', '#946a38'], ropa: ['#2f4468', '#1b2740'], iris: '#5b7d97', cejas: '#7d5930',
    cara: 'M27 34 Q28 14 50 14 Q72 14 73 34 L72.5 57 Q71 69 62 76 Q50 81 38 76 Q29 69 27.5 57Z',
    detras: `${TRAJE}<path d="M38 78 L33 86 L43 97 L50 90Z M62 78 L67 86 L57 97 L50 90Z" fill="#fff"/><path d="M43 97 L50 90 L57 97 L56 100 H44Z" fill="url(#en-cuello)"/>${SOLAPAS}`,
    peinado: `<path d="M27 46 L25.5 33 Q24 18 36 11 Q41 6 49 8 Q57 3 65 9 Q76 15 74.5 33 L73 46 L71 36 Q69 30 66 27 Q61 29 57 24 Q53 29 46 25 Q42 30 36 27 Q31 30 29.5 37Z" fill="url(#en-pelo)"/>`,
    mechones: 'M37 25 Q37 17 43 13M47 23 Q48 15 55 11M58 22 Q62 17 66 17',
    barba: ['#946a38', 0.2],
  },
  levy: {
    piel: ['#fadcbd', '#dea67a'], pelo: ['#4b3020', '#22140b'], ropa: ['#4c5566', '#2a303c'], iris: '#4a3019', cejas: '#22140b',
    detras: `${SUDADERA}<path d="M43 92 V99M57 92 V99" stroke="#e8e8e8" stroke-width="1.8"/>`,
    peinado: `<path d="M28 47 L26.5 33 Q26 23 32 18 Q31 10 40 10 Q45 4 53 7 Q61 4 65 11 Q74 13 72.5 22 Q75 27 73.5 34 L72 47 L70.5 36 Q70 28 65 25 Q60 28 55 24 Q49 28 44 23 Q38 27 34 25 Q30 29 29.5 37Z" fill="url(#en-pelo)"/>`,
    mechones: 'M36 21 Q38 15 43 15M48 20 Q50 13 56 13M60 21 Q62 16 67 17',
    barba: ['#33200f', 0.3],
  },
  bobby: {
    piel: ['#fadcbd', '#e0ab80'], pelo: ['#7a5233', '#4a2d18'], ropa: ['#3b4658', '#252d3b'], iris: '#5d4024',
    detras: `${TRAJE}<path d="M39 79 L50 90 L61 79 L65 100 H35Z" fill="#fff"/>
      <path d="M39 78 L35 85 L44 92 L50 89Z M61 78 L65 85 L56 92 L50 89Z" fill="#fff"/>
      <path d="M47.5 89 H52.5 L53.5 93 L52.8 100 H47.2 L46.5 93Z" fill="#8f2424"/>${SOLAPAS}`,
    peinado: `<path d="M27.5 46 L26 32 Q25 15 40 9 Q56 3 68 11 Q77 18 74 33 L72.5 46 L70 37 Q70 28 65 24 Q52 27 38 20 Q32 25 30.5 37Z" fill="url(#en-pelo)"/>`,
    mechones: 'M38 20 Q39 13 46 10M45 21 Q49 14 58 11M54 23 Q61 18 67 18',
  },
  hikaru: {
    piel: ['#f8d8b2', '#dba673'], pelo: ['#3a3430', '#12100f'], ropa: ['#c23b32', '#7f1d1b'], iris: '#3a2413', cejas: '#1b1513',
    barba: ['#1b1513', 0.78],
    detras: `${TRAJE}<path d="M40 77 L34 83 L44 95 L50 89Z M60 77 L66 83 L56 95 L50 89Z" fill="#f4f1ea"/>`,
    peinado: `<path d="M28 46 L26.5 32 Q26 20 35 13 L37 8 L42 10 L46 5 L50 9 L56 5 L59 10 L65 9 L66 14 Q75 20 73.5 33 L72 46 L70 35 L66 27 L62 30 L58 25 L53 30 L48 25 L43 30 L39 26 L34 30 Q31 32 30 37Z" fill="url(#en-pelo)"/>`,
    // Los cascos de retransmitir partidas
    extra: `<path d="M24 44 Q20 5 50 4.5 Q80 5 76 44" fill="none" stroke="#2b2f38" stroke-width="4.5"/>
      <rect x="18.5" y="41" width="9.5" height="18" rx="4.5" fill="#3c424e"/><rect x="72" y="41" width="9.5" height="18" rx="4.5" fill="#3c424e"/>`,
  },
}

export const ENTRENADORES = Object.keys(PERSONAS)

const CARA = 'M28 34 Q29 14 50 14 Q71 14 72 34 L71.5 55 Q70 67 61 75 Q50 82 39 75 Q30 67 28.5 55Z'
const degradado = (id, [claro, oscuro]) => `<linearGradient id="en-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${oscuro}"/></linearGradient>`
const ojo = (x, iris) => `<ellipse cx="${x}" cy="47" rx="4.3" ry="3.3" fill="#fff"/><circle cx="${x + 0.6}" cy="47" r="2.5" fill="${iris}"/><circle cx="${x + 0.6}" cy="47" r="1.3" fill="#170d06"/><circle cx="${x + 1.5}" cy="46" r=".8" fill="#fff"/><path d="M${x - 4.7} 46 Q${x} 42 ${x + 4.7} 46" fill="none" stroke="#2f1d10" stroke-width="1.3" stroke-linecap="round"/>`

function dibujar(p) {
  return `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <defs>
    <radialGradient id="en-piel" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="${p.piel[0]}"/><stop offset="1" stop-color="${p.piel[1]}"/></radialGradient>
    ${degradado('cuello', [p.piel[1], p.piel[1]])}${degradado('pelo', p.pelo)}${degradado('ropa', p.ropa)}
  </defs>
  <g stroke="#2f1d10" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    ${p.detras}
    <path d="M28 44 Q22 41 22.5 48 Q23 56 29 57Z M72 44 Q78 41 77.5 48 Q77 56 71 57Z" fill="url(#en-cuello)"/>
    <path d="${p.cara ?? CARA}" fill="url(#en-piel)"/>
  </g>
  ${p.barba ? `<path d="M28.8 51 L29.3 55 Q31 66.5 39.5 74.3 Q50 80.8 60.5 74.3 Q69 66.5 70.7 55 L71.2 51 Q69 60 63 62.5 Q57 59.5 50 62.5 Q43 59.5 37 62.5 Q31 60 28.8 51Z" fill="${p.barba[0]}" opacity="${p.barba[1]}"/><path d="M41 65.5 Q50 62.5 59 65 Q58 72 50 72.5 Q42 72 41 65.5Z" fill="${p.piel[1]}"/>` : ''}
  <g stroke="#2f1d10" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${p.peinado}${p.extra ?? ''}</g>
  <path d="${p.mechones ?? ''}" fill="none" stroke="#2f1d10" stroke-linecap="round" opacity=".5"/>
  <g class="cejas" fill="none" stroke="${p.cejas ?? '#3d2413'}" stroke-width="3" stroke-linecap="round"><path class="ceja-i" d="M34 41 Q39 37.5 45 40.5"/><path class="ceja-d" d="M55 40.5 Q61 37.5 66 41"/></g>
  <g class="ojos">${ojo(40, p.iris)}${ojo(60, p.iris)}</g>
  <path d="M49 46 Q47.5 54 45.5 57.5 Q47 60.5 50.5 60 Q53.5 60 54 57.8" fill="none" stroke="#a96f45" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="boca-cerrada" d="M42 66.5 Q50 70.5 58.5 65.5" fill="none" stroke="#8a3325" stroke-width="2.1" stroke-linecap="round"/>
  <g class="boca-abierta"><path d="M42 65.2 Q50 63.5 58 65.2 Q57 72.6 50 72.6 Q43 72.6 42 65.2Z" fill="#6e1f17" stroke="#8a3325" stroke-width="1.2"/><path d="M44 65.7 Q50 64.6 56 65.7 L55.4 67.4 Q50 66.5 44.6 67.4Z" fill="#fff"/><path d="M46 70.8 Q50 67.8 54 70.8 Q52 72.2 50 72.2 Q48 72.2 46 70.8Z" fill="#e0756a"/></g>
</svg>`
}

// Cada copia necesita sus propios nombres de color: si otra igual está oculta, los suyos no se pintan
let copias = 0
export function ponerEntrenador(hueco, clave) {
  copias++
  hueco.innerHTML = dibujar(PERSONAS[clave]).replaceAll('en-', `en${copias}-`)
}

// Mueve la boca un rato, más largo cuanto más largo es el texto
let callar = 0
export function hablar(texto, tono = '') {
  clearTimeout(callar)
  const personas = document.querySelectorAll('.persona')
  for (const p of personas) {
    p.dataset.tono = tono
    p.classList.add('hablando')
  }
  callar = setTimeout(() => {
    for (const p of personas) p.classList.remove('hablando')
  }, Math.min(5000, 500 + texto.length * 45))
}

// Lo que dice en el bocadillo de la lección, como función para poder repetirlo en el otro idioma
let voz = () => ''
export function decir(texto, tono = '') {
  voz = texto
  $('voz').textContent = texto()
  $('globo').dataset.tono = tono
  hablar(texto(), tono)
}
export const repetirVoz = () => { $('voz').textContent = voz() }

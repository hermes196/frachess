// Destellos "mágicos" sobre la casilla donde se come una pieza o se recoge una estrella
export function destellos(casilla, tablero = '#tablero') {
  const marco = document.querySelector(`${tablero} rect[data-square="${casilla}"]`)
  if (!marco) return
  const { left, top, width, height } = marco.getBoundingClientRect()
  if (!width) return // ese tablero no está a la vista
  const capa = document.createElement('div')
  capa.className = 'destellos'
  capa.style.left = `${left + width / 2 + window.scrollX}px`
  capa.style.top = `${top + height / 2 + window.scrollY}px`
  document.body.appendChild(capa)

  const brillo = document.createElement('b')
  capa.appendChild(brillo)
  brillo.animate(
    [{ transform: 'scale(0.2)', opacity: 1 }, { transform: 'scale(2.6)', opacity: 0 }],
    { duration: 600, easing: 'ease-out', fill: 'forwards' },
  )

  const colores = ['#fff6b0', '#ffd23f', '#ffffff', '#b98cff', '#6fe3ff']
  for (let i = 0; i < 24; i++) {
    const chispa = document.createElement('i')
    chispa.textContent = i % 3 ? '✦' : '★'
    chispa.style.color = colores[i % colores.length]
    chispa.style.fontSize = `${10 + Math.random() * 14}px`
    capa.appendChild(chispa)
    const angulo = (i / 24) * Math.PI * 2 + Math.random() * 0.4
    const lejos = width * (0.7 + Math.random())
    const x = Math.cos(angulo) * lejos
    const y = Math.sin(angulo) * lejos
    chispa.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 1 },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1.3) rotate(180deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${x * 1.2}px), calc(-50% + ${y * 1.2 + 12}px)) scale(0) rotate(300deg)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 400, easing: 'ease-out', fill: 'forwards' },
    )
  }
  setTimeout(() => capa.remove(), 1200)
}

// Todos los textos de la app, en los dos idiomas. Cada móvil elige el suyo.
// Los de "Aprender" son muchos y van aparte.
import { leer, escribir } from './almacen.js'
import { APRENDER } from './aprender/textos.js'

const TEXTOS = {
  es: {
    ...APRENDER.es,
    otroIdioma: 'English',
    menu: 'Menú', seguir: '▶ Seguir la partida',
    contra: 'Contra la máquina', contraLema: 'Elige rival y a por ella',
    dos: 'Dos jugadores', dosLema: 'En este móvil',
    invitar: 'Con un amigo', invitarLema: 'Cada uno en su móvil',
    eligeRival: 'Elige rival', aprendizLema: 'Te ayuda con pistas', facilLema: 'Se despista mucho',
    medioLema: 'Juega en serio', dificilLema: 'Solo para valientes',
    nuevaCorta: 'Nueva', otra: 'Otra partida', verTablero: 'Ver el tablero',
    hasGanado: '¡Has ganado!', hasPerdido: 'Has perdido', finMate: '¡Jaque mate!', ganan: (c) => `Ganan las ${c.toLowerCase()}.`, finTablas: 'Tablas',
    tu: 'Tú', tuRival: 'Tu rival', maquina: (n) => `Máquina · ${n}`, pistaCorta: 'Pista', deshacerCorto: 'Deshacer',
    si: 'Sí', no: 'No', vale: 'Vale', cancelar: 'Cancelar',
    compartir: 'Compartir', enlace: 'Enlace de la partida', color: 'Juegas con', empezar: '¡A jugar!',
    facil: 'Fácil', medio: 'Medio', dificil: 'Difícil', w: 'Blancas', b: 'Negras', azar: 'Sorpresa',
    acerca: 'Acerca de', motor: 'Motor de ajedrez: Stockfish.js (GPLv3)', codigo: 'Su código fuente', licencias: 'Otras licencias',
    mate: (c) => `Jaque mate. Ganan las ${c.toLowerCase()}.`, ahogado: 'Tablas por ahogado.', tablas: 'Tablas.',
    jaque: (c) => `Jaque. Juegan las ${c.toLowerCase()}.`, turno: (c) => `Juegan las ${c.toLowerCase()}.`,
    conectando: 'Conectando…', buscando: 'Buscando a tu rival…', llamando: 'Esperando a que te abra…',
    esperando: 'Esperando a tu rival…', pasaEnlace: 'Pásale este enlace a tu rival:', conectado: 'Conectado',
    pensando: 'La máquina está pensando…', pensandoCorto: 'Pensando…',
    sinMotor: 'No se ha podido cargar la máquina. Recarga la página.',
    preguntaNueva: '¿Empezar una partida nueva?',
    aprendiz: 'Aprendiz', pista: '💡 Pista', deshacer: '↩ Deshacer',
    consejo: 'Toca una pieza para ver cómo se mueve.', consejoJaque: '¡Tu rey está en jaque! Muévelo, tápalo o come la pieza que lo ataca.',
    prueba: (pieza, de, a) => `Prueba: ${pieza} de ${de} a ${a}.`,
    nombres: { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' },
    piezas: {
      p: 'Peón: avanza una casilla (dos la primera vez) y come en diagonal.',
      n: 'Caballo: salta en forma de L, por encima de otras piezas.',
      b: 'Alfil: en diagonal, todo lo que quiera.',
      r: 'Torre: en línea recta, todo lo que quiera.',
      q: 'Dama: en línea recta o en diagonal. Es la más fuerte: cuídala.',
      k: 'Rey: una casilla en cualquier dirección. Si le dan mate, pierdes.',
    },
    salones: 'Mis salones', borrar: 'Borrar salón', salonNuevo: 'Partida',
    nombreSalon: 'Nombre del salón:',
    palabraNueva: 'Inventa una palabra secreta (4 letras o más). Mándala a tu rival por SMS, aparte del enlace.',
    palabra: 'Palabra secreta de este salón:', palabraMal: 'Palabra incorrecta.',
    noAdmitido: 'No te han dejado entrar.', preguntaBorrar: '¿Borrar este salón y su partida?',
    notaSalones: 'La partida se guarda en el móvil de quien creó el salón. Para seguirla, entrad los dos.',
    entra: 'Alguien quiere entrar en tu partida. ¿Le dejas? Acepta solo si acabas de enviar el enlace.',
    pideNueva: 'Tu rival pide una partida nueva. ¿Aceptas?',
    privado: 'Este navegador no permite guardar datos. Sal del modo privado.',
  },
  en: {
    ...APRENDER.en,
    otroIdioma: 'Español',
    menu: 'Menu', seguir: '▶ Resume game',
    contra: 'Play the computer', contraLema: 'Pick a rival and beat it',
    dos: 'Two players', dosLema: 'On this phone',
    invitar: 'With a friend', invitarLema: 'Each on your own phone',
    eligeRival: 'Pick your rival', aprendizLema: 'Helps you with hints', facilLema: 'Gets distracted a lot',
    medioLema: 'Plays for real', dificilLema: 'Only for the brave',
    nuevaCorta: 'New', otra: 'Play again', verTablero: 'See the board',
    hasGanado: 'You win!', hasPerdido: 'You lose', finMate: 'Checkmate!', ganan: (c) => `${c} wins.`, finTablas: 'Draw',
    tu: 'You', tuRival: 'Your rival', maquina: (n) => `Computer · ${n}`, pistaCorta: 'Hint', deshacerCorto: 'Undo',
    si: 'Yes', no: 'No', vale: 'OK', cancelar: 'Cancel',
    compartir: 'Share', enlace: 'Game link', color: 'You play', empezar: 'Play!',
    facil: 'Easy', medio: 'Medium', dificil: 'Hard', w: 'White', b: 'Black', azar: 'Surprise',
    acerca: 'About', motor: 'Chess engine: Stockfish.js (GPLv3)', codigo: 'Its source code', licencias: 'Other licences',
    mate: (c) => `Checkmate. ${c} wins.`, ahogado: 'Draw by stalemate.', tablas: 'Draw.',
    jaque: (c) => `Check. ${c} to move.`, turno: (c) => `${c} to move.`,
    conectando: 'Connecting…', buscando: 'Looking for your opponent…', llamando: 'Waiting to be let in…',
    esperando: 'Waiting for your opponent…', pasaEnlace: 'Send this link to your opponent:', conectado: 'Connected',
    pensando: 'The computer is thinking…', pensandoCorto: 'Thinking…',
    sinMotor: 'The computer could not load. Reload the page.',
    preguntaNueva: 'Start a new game?',
    aprendiz: 'Beginner', pista: '💡 Hint', deshacer: '↩ Undo',
    consejo: 'Tap a piece to see how it moves.', consejoJaque: 'Your king is in check! Move it, block it or capture the attacker.',
    prueba: (piece, from, to) => `Try: ${piece} from ${from} to ${to}.`,
    nombres: { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' },
    piezas: {
      p: 'Pawn: one square forward (two on its first move), captures diagonally.',
      n: 'Knight: jumps in an L shape, over other pieces.',
      b: 'Bishop: diagonally, as far as it likes.',
      r: 'Rook: in straight lines, as far as it likes.',
      q: 'Queen: straight or diagonal. Your strongest piece: protect it.',
      k: 'King: one square in any direction. If it is checkmated, you lose.',
    },
    salones: 'My rooms', borrar: 'Delete room', salonNuevo: 'Game',
    nombreSalon: 'Room name:',
    palabraNueva: 'Make up a secret word (4 letters or more). Text it to your opponent, separately from the link.',
    palabra: 'Secret word for this room:', palabraMal: 'Wrong word.',
    noAdmitido: 'You were not let in.', preguntaBorrar: 'Delete this room and its game?',
    notaSalones: 'The game is saved on the phone that created the room. To continue, you both join.',
    entra: 'Someone wants to join your game. Let them in? Accept only if you just sent the link.',
    pideNueva: 'Your opponent wants a new game. Accept?',
    privado: 'This browser cannot save data. Leave private mode.',
  },
}

function inicial() {
  const guardado = leer('idioma')
  if (Object.hasOwn(TEXTOS, guardado)) return guardado
  return navigator.language.startsWith('es') ? 'es' : 'en'
}

export let idioma = inicial()
export const t = () => TEXTOS[idioma]

export function cambiarIdioma() {
  idioma = idioma === 'es' ? 'en' : 'es'
  escribir('idioma', idioma)
}

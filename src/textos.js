// Todos los textos de la app, en los dos idiomas. Cada móvil elige el suyo.
// Los de "Aprender" son muchos y van aparte.
import { leer, escribir } from './almacen.js'
import { APRENDER } from './aprender/textos.js'

const TEXTOS = {
  es: {
    ...APRENDER.es,
    otroIdioma: 'English',
    nueva: 'Nueva partida', invitar: 'Jugar con un amigo', contra: 'Jugar contra la máquina', salir: 'Dos jugadores',
    compartir: 'Compartir', enlace: 'Enlace de la partida', nivel: 'Nivel', color: 'Juegas con', empezar: 'Empezar',
    facil: 'Fácil', medio: 'Medio', dificil: 'Difícil', w: 'Blancas', b: 'Negras', azar: 'Al azar',
    acerca: 'Acerca de', motor: 'Motor de ajedrez: Stockfish.js (GPLv3)', codigo: 'Su código fuente', licencias: 'Otras licencias',
    mate: (c) => `Jaque mate. Ganan las ${c.toLowerCase()}.`, ahogado: 'Tablas por ahogado.', tablas: 'Tablas.',
    jaque: (c) => `Jaque. Juegan las ${c.toLowerCase()}.`, turno: (c) => `Juegan las ${c.toLowerCase()}.`,
    local: 'Dos jugadores en este móvil.', conectando: 'Conectando…', buscando: 'Buscando a tu rival…',
    esperando: 'Esperando a tu rival. Pásale este enlace:', conectado: (c) => `Conectado. Tú llevas las ${c.toLowerCase()}.`,
    maquina: (n, c) => `Contra la máquina (${n}). Llevas las ${c.toLowerCase()}.`, pensando: 'La máquina está pensando…',
    sinMotor: 'No se ha podido cargar la máquina. Recarga la página.',
    preguntaNueva: '¿Empezar una partida nueva?', preguntaDejar: '¿Dejar esta partida?',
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
    volver: 'Mis salones', salones: 'Mis salones', borrar: 'Borrar salón', salonNuevo: 'Partida',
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
    nueva: 'New game', invitar: 'Play with a friend', contra: 'Play the computer', salir: 'Two players',
    compartir: 'Share', enlace: 'Game link', nivel: 'Level', color: 'You play', empezar: 'Start',
    facil: 'Easy', medio: 'Medium', dificil: 'Hard', w: 'White', b: 'Black', azar: 'Random',
    acerca: 'About', motor: 'Chess engine: Stockfish.js (GPLv3)', codigo: 'Its source code', licencias: 'Other licences',
    mate: (c) => `Checkmate. ${c} wins.`, ahogado: 'Draw by stalemate.', tablas: 'Draw.',
    jaque: (c) => `Check. ${c} to move.`, turno: (c) => `${c} to move.`,
    local: 'Two players on this phone.', conectando: 'Connecting…', buscando: 'Looking for your opponent…',
    esperando: 'Waiting for your opponent. Send them this link:', conectado: (c) => `Connected. You play ${c}.`,
    maquina: (n, c) => `Against the computer (${n}). You play ${c}.`, pensando: 'The computer is thinking…',
    sinMotor: 'The computer could not load. Reload the page.',
    preguntaNueva: 'Start a new game?', preguntaDejar: 'Leave this game?',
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
    volver: 'My rooms', salones: 'My rooms', borrar: 'Delete room', salonNuevo: 'Game',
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

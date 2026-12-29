// Copia el motor Stockfish (GPLv3) a public/ antes de arrancar o publicar
import { copyFileSync, mkdirSync } from 'node:fs'

const origen = 'node_modules/stockfish/'
mkdirSync('public/motor', { recursive: true })
copyFileSync(`${origen}bin/stockfish-19-lite-single.js`, 'public/motor/stockfish.js')
copyFileSync(`${origen}bin/stockfish-19-lite-single.wasm`, 'public/motor/stockfish.wasm')
copyFileSync(`${origen}Copying.txt`, 'public/motor/Copying.txt')

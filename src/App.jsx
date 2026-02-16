import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Confetti from "react-confetti"
import "./App.css"

import ambientMusic from "./assets/sounds/success.mp3"
import clickSound from "./assets/sounds/click.mp3"
import noSound from "./assets/sounds/no.mp3"
import confettiSound from "./assets/sounds/confetti.mp3"
import blowSound from "./assets/sounds/blow.mp3"

// 💖 corazones flotando
function FloatingHearts() {
  return [...Array(12)].map((_, i) => (
    <motion.span
      key={i}
      className="heart"
      initial={{ y: "100vh", opacity: 0 }}
      animate={{ y: "-10vh", opacity: 1 }}
      transition={{
        duration: 8 + Math.random() * 5,
        repeat: Infinity,
        delay: Math.random() * 5,
      }}
    >
      🎉
    </motion.span>
  ))
}

// 🎂 torta con velas
function Cake() {
  const [candles, setCandles] = useState([true, true, true])
  const blow = useRef(new Audio(blowSound))

  const apagarVela = (i) => {
    blow.current.currentTime = 0
    blow.current.play()

    if (navigator.vibrate) navigator.vibrate(100)

    setCandles(prev =>
      prev.map((c, index) => (index === i ? false : c))
    )
  }

  return (
    <div className="cake">
      🎂
      <div className="candles">
        {candles.map((c, i) => (
          <span key={i} className="candle" onClick={() => apagarVela(i)}>
            {c ? "🕯️" : "💨"}
          </span>
        ))}
      </div>
      {candles.every(c => !c) && (
        <div className="wish">✨ Deseo pedido ✨</div>
      )}
    </div>
  )
}

export default function App() {
  const [step, setStep] = useState("pregunta")
  const [count, setCount] = useState(3)
  const [open, setOpen] = useState(false)
  const [showGift, setShowGift] = useState(false)
  const [audioReady, setAudioReady] = useState(false)

  // 🎵 música ambiente
  const ambientStarted = useRef(false)
  const ambient = useRef(new Audio(ambientMusic))

  // 🔊 sonidos
  const click = useRef(new Audio(clickSound))
  const no = useRef(new Audio(noSound))
  const confetti = useRef(new Audio(confettiSound))

  ambient.current.loop = true
  ambient.current.volume = 0.25

  const startAmbient = () => {
    if (!ambientStarted.current) {
      ambient.current.play()
      ambientStarted.current = true
      setAudioReady(true)
    }
  }

  // 😈 botón NO que se escapa (mouse + touch)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const moverNo = () => {
    setPos({
      x: Math.random() * 200 - 100,
      y: Math.random() * 200 - 100,
    })
  }

  const responder = (ok) => {
    if (!ok) {
      no.current.currentTime = 0
      no.current.play()
      setStep("mala")
      setTimeout(() => setStep("pregunta"), 2000)
    } else {
      click.current.currentTime = 0
      click.current.play()
      setStep("buena")
    }
  }

  const abrirRegalo = () => {
    confetti.current.play()
    setOpen(true)

    let i = 3
    setCount(i)

    const timer = setInterval(() => {
      i--
      setCount(i)
      if (i === 0) {
        clearInterval(timer)
        setShowGift(true)
      }
    }, 1000)
  }

  return (
    <div className="container" onClick={startAmbient}>
      {!audioReady && (
        <div className="tap-audio">
          🔊 Tocá la pantalla para activar el sonido
        </div>
      )}

      <FloatingHearts />

      {open && <Confetti numberOfPieces={180} gravity={0.18} />}

      <AnimatePresence>
        {step === "pregunta" && (
          <motion.div className="card">
            <h1>❓ Pregunta importante</h1>
            <p>¿Me presentás a tu hermana? 🥺</p>

            <div className="buttons">
              <motion.button
                className="boton"
                animate={{ x: pos.x, y: pos.y }}
                transition={{ type: "spring", stiffness: 300 }}
                onMouseEnter={moverNo}
                onTouchStart={moverNo}
                onClick={() => responder(false)}
              >
                No 😅
              </motion.button>

              <button className="boton" onClick={() => responder(true)}>
                Sí 💖
              </button>
            </div>
          </motion.div>
        )}

        {step === "mala" && (
          <motion.div className="card">
            <h1>😒 Mala amiga</h1>
          </motion.div>
        )}

        {step === "buena" && (
          <motion.div className="card">
            <h1>💖 Yo sabía que eras buena amiga 💖</h1>
            <button className="boton" onClick={() => setStep("regalo")}>
              Siguiente ➜
            </button>
          </motion.div>
        )}

        {step === "regalo" && !open && (
          <button className="boton" onClick={abrirRegalo}>
            🎁 Abrir sorpresa
          </button>
        )}

        {open && !showGift && (
          <div className="card">
            <h1>🎉 {count} 🎉</h1>
          </div>
        )}

        {showGift && (
          <div className="card">
            <Cake />
            <h1>🎂 Feliz Cumpleaños ✨</h1>
            <p>✨ Para la pinche wera Nicole que hoy es tu día especial y que pases un día increíble ✨</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

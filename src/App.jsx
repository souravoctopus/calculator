import { useEffect, useReducer, useState } from 'react'
import { reducer, initialState, expressionText, OPERATORS } from './calculator.js'
import './App.css'

const KEYS = [
  { label: 'AC', action: { type: 'clear' }, kind: 'fn' },
  { label: '±', action: { type: 'negate' }, kind: 'fn', aria: 'Toggle sign' },
  { label: '%', action: { type: 'percent' }, kind: 'fn', aria: 'Percent' },
  { label: '÷', action: { type: 'operator', op: '/' }, kind: 'op', aria: 'Divide' },
  ...['7', '8', '9'].map((d) => ({ label: d, action: { type: 'digit', digit: d } })),
  { label: '×', action: { type: 'operator', op: '*' }, kind: 'op', aria: 'Multiply' },
  ...['4', '5', '6'].map((d) => ({ label: d, action: { type: 'digit', digit: d } })),
  { label: '−', action: { type: 'operator', op: '-' }, kind: 'op', aria: 'Subtract' },
  ...['1', '2', '3'].map((d) => ({ label: d, action: { type: 'digit', digit: d } })),
  { label: '+', action: { type: 'operator', op: '+' }, kind: 'op', aria: 'Add' },
  { label: '0', action: { type: 'digit', digit: '0' } },
  { label: '.', action: { type: 'dot' }, aria: 'Decimal point' },
  { label: '⌫', action: { type: 'backspace' }, aria: 'Backspace' },
  { label: '=', action: { type: 'equals' }, kind: 'eq', aria: 'Equals' },
]

function keyToAction(key) {
  if (/^[0-9]$/.test(key)) return { type: 'digit', digit: key }
  if (key in OPERATORS) return { type: 'operator', op: key }
  if (key === 'x' || key === 'X') return { type: 'operator', op: '*' }
  if (key === '.' || key === ',') return { type: 'dot' }
  if (key === 'Enter' || key === '=') return { type: 'equals' }
  if (key === 'Backspace') return { type: 'backspace' }
  if (key === 'Escape' || key === 'Delete') return { type: 'clear' }
  if (key === '%') return { type: 'percent' }
  return null
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    function onKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const action = keyToAction(e.key)
      if (!action) return
      e.preventDefault()
      dispatch(action)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const expression = state.evaluated || state.error ? state.history : expressionText(state.tokens)
  const pendingOp = state.input === '' ? state.tokens.at(-1) : null
  const value = state.input === '' ? expressionText([state.tokens.at(-2) ?? 0]) : state.input

  return (
    <div className="app">
      <Navbar />
      <div className="content">
    <main className="calculator">
      <output className="display" aria-live="polite">
        <div className="expression">{expression || ' '}</div>
        <div className={`value${value.length > 9 ? ' small' : ''}${state.error ? ' error' : ''}`}>{value}</div>
      </output>
      <div className="keys">
        {KEYS.map((k) => (
          <button
            key={k.label}
            type="button"
            className={`key ${k.kind ?? 'num'}${k.action.op && k.action.op === pendingOp ? ' active' : ''}`}
            aria-label={k.aria}
            onClick={(e) => {
              dispatch(k.action)
              e.currentTarget.blur()
            }}
          >
            {k.action.type === 'clear' && state.input !== '0' && !state.evaluated ? 'C' : k.label}
          </button>
        ))}
      </div>
    </main>
      </div>
    </div>
  )
}

const NAV_LINKS = ['Calculator', 'History', 'About']

function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('Calculator')

  return (
    <header className="navbar">
      <a href="#" className="brand" onClick={(e) => e.preventDefault()}>
        <span className="brand-logo" aria-hidden="true">÷</span>
        Calc
      </a>
      <button
        type="button"
        className="nav-toggle"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        ☰
      </button>
      <nav className={`nav-links${open ? ' open' : ''}`}>
        {NAV_LINKS.map((link) => (
          <a
            key={link}
            href="#"
            className={link === active ? 'active' : undefined}
            aria-current={link === active ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault()
              setActive(link)
              setOpen(false)
            }}
          >
            {link}
          </a>
        ))}
      </nav>
    </header>
  )
}

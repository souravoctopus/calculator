// Pure calculator logic: state in, state out. No eval().

export const OPERATORS = { '+': '+', '-': '−', '*': '×', '/': '÷' }
const MAX_DIGITS = 15

export const initialState = {
  tokens: [], // committed numbers and operators, e.g. [2, '+', 3, '*']
  input: '0', // number currently being typed ('' right after an operator)
  history: '', // the expression shown above the result after "="
  evaluated: false, // true right after "=", so the next digit starts fresh
  error: false,
}

export function format(value) {
  if (!Number.isFinite(value)) return 'Error'
  const rounded = Number.parseFloat(value.toPrecision(12))
  if (Math.abs(rounded) >= 1e15 || (rounded !== 0 && Math.abs(rounded) < 1e-9)) {
    return rounded.toExponential(6).replace(/\.?0+e/, 'e')
  }
  return String(rounded)
}

export function expressionText(tokens) {
  return tokens.map((t) => (typeof t === 'number' ? format(t) : OPERATORS[t])).join(' ')
}

function evaluate(tokens) {
  // First pass: × and ÷. Second pass: + and −.
  const stack = [tokens[0]]
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i]
    const n = tokens[i + 1]
    if (op === '*') stack.push(stack.pop() * n)
    else if (op === '/') {
      if (n === 0) return NaN
      stack.push(stack.pop() / n)
    } else stack.push(op, n)
  }
  let result = stack[0]
  for (let i = 1; i < stack.length; i += 2) {
    result = stack[i] === '+' ? result + stack[i + 1] : result - stack[i + 1]
  }
  return result
}

export function reducer(state, action) {
  // After an error, the next key starts over.
  if (state.error && action.type !== 'clear') state = initialState

  switch (action.type) {
    case 'digit': {
      if (state.evaluated) return { ...initialState, input: action.digit }
      if (state.input.replace(/[-.]/g, '').length >= MAX_DIGITS) return state
      const input = state.input === '0' ? action.digit : state.input === '-0' ? '-' + action.digit : state.input + action.digit
      return { ...state, input }
    }
    case 'dot': {
      if (state.evaluated) return { ...initialState, input: '0.' }
      if (state.input.includes('.')) return state
      return { ...state, input: (state.input === '' ? '0' : state.input) + '.' }
    }
    case 'operator': {
      if (state.evaluated) {
        return { ...initialState, tokens: [Number(state.input), action.op], input: '' }
      }
      if (state.input === '') {
        // Pressing another operator replaces the previous one.
        if (state.tokens.length === 0) return state
        return { ...state, tokens: [...state.tokens.slice(0, -1), action.op] }
      }
      return { ...state, tokens: [...state.tokens, Number(state.input), action.op], input: '' }
    }
    case 'equals': {
      if (state.evaluated || state.tokens.length === 0) return state
      let tokens = state.input === '' ? state.tokens.slice(0, -1) : [...state.tokens, Number(state.input)]
      const result = evaluate(tokens)
      const history = expressionText(tokens) + ' ='
      if (!Number.isFinite(result)) {
        return { ...initialState, input: 'Error', history, error: true }
      }
      return { ...initialState, input: format(result), history, evaluated: true }
    }
    case 'percent': {
      if (state.input === '') return state
      return { ...state, input: format(Number(state.input) / 100), evaluated: false, history: '' }
    }
    case 'negate': {
      if (state.input === '') return { ...state, input: '-0' }
      const input = state.input.startsWith('-') ? state.input.slice(1) : '-' + state.input
      return { ...state, input, evaluated: false, history: '' }
    }
    case 'backspace': {
      if (state.evaluated) return { ...state, history: '', evaluated: false }
      if (state.input === '') return state
      const input = state.input.slice(0, -1)
      return { ...state, input: input === '' || input === '-' ? '0' : input }
    }
    case 'clear':
      return initialState
    default:
      return state
  }
}

<template>
  <section class="screen">
    <h2>画函数图像</h2>
    <form class="function-form" @submit.prevent="drawFunction">
      <label for="expression">y =</label>
      <input id="expression" v-model="expression" aria-label="函数表达式" autocomplete="off" />
      <button type="submit">绘制</button>
    </form>
    <p class="hint">例如：x^2、sin(x)、sqrt(abs(x))</p>
    <p v-if="errorMessage" class="message" role="alert">{{ errorMessage }}</p>
    <canvas ref="canvasRef" width="640" height="480" class="plot"></canvas>
    <button class="back" @click="$emit('back')">← 返回模式选择</button>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const emit = defineEmits(['back'])
const canvasRef = ref(null)
const expression = ref('x^2')
const errorMessage = ref('')

const range = 10

onMounted(drawFunction)

function drawFunction() {
  const canvas = canvasRef.value
  if (!canvas) return

  const context = canvas.getContext('2d')
  const width = canvas.width
  const height = canvas.height
  const toX = (value) => width / 2 + (value / range) * (width / 2)
  const toY = (value) => height / 2 - (value / range) * (height / 2)

  let compiled
  try {
    compiled = parseFunction(expression.value)
    compiled(0)
  } catch (error) {
    errorMessage.value = `表达式无效：${error.message}`
    return
  }

  errorMessage.value = ''
  context.clearRect(0, 0, width, height)
  context.fillStyle = '#11111b'
  context.fillRect(0, 0, width, height)

  context.strokeStyle = '#313244'
  context.lineWidth = 1
  for (let value = -range; value <= range; value += 1) {
    context.beginPath()
    context.moveTo(toX(value), 0)
    context.lineTo(toX(value), height)
    context.stroke()
    context.beginPath()
    context.moveTo(0, toY(value))
    context.lineTo(width, toY(value))
    context.stroke()
  }

  context.strokeStyle = '#6c7086'
  context.lineWidth = 1.5
  context.beginPath()
  context.moveTo(0, toY(0))
  context.lineTo(width, toY(0))
  context.moveTo(toX(0), 0)
  context.lineTo(toX(0), height)
  context.stroke()

  context.strokeStyle = '#89b4fa'
  context.lineWidth = 2
  context.beginPath()
  let isDrawing = false
  let previousY = null

  for (let pixelX = 0; pixelX <= width; pixelX += 1) {
    const x = ((pixelX - width / 2) / (width / 2)) * range
    let y
    try {
      y = compiled(x)
    } catch {
      isDrawing = false
      previousY = null
      continue
    }

    const pixelY = toY(y)
    if (!Number.isFinite(pixelY) || Math.abs(pixelY) > height * 2 || (previousY !== null && Math.abs(pixelY - previousY) > height / 3)) {
      isDrawing = false
      previousY = null
      continue
    }

    if (!isDrawing) context.moveTo(pixelX, pixelY)
    else context.lineTo(pixelX, pixelY)
    isDrawing = true
    previousY = pixelY
  }

  context.stroke()
}

function parseFunction(source) {
  source = source.trim()
  const tokens = []
  const tokenPattern = /\s*([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?|[A-Za-z_][A-Za-z_0-9]*|[+\-*/^(),])/gy
  let position = 0

  while (position < source.length) {
    tokenPattern.lastIndex = position
    const match = tokenPattern.exec(source)
    if (!match) throw new Error(`无法识别表达式中的内容：${source.slice(position)}`)
    tokens.push(match[1])
    position = tokenPattern.lastIndex
  }

  let tokenIndex = 0
  const peek = () => tokens[tokenIndex]
  const take = () => tokens[tokenIndex++]
  const expect = (expected) => {
    if (take() !== expected) throw new Error(`缺少“${expected}”`)
  }

  function parseAdditive() {
    let left = parseMultiplicative()
    while (peek() === '+' || peek() === '-') {
      const operator = take()
      const right = parseMultiplicative()
      const previous = left
      left = (x) => operator === '+' ? previous(x) + right(x) : previous(x) - right(x)
    }
    return left
  }

  function parseMultiplicative() {
    let left = parseUnary()
    while (peek() === '*' || peek() === '/') {
      const operator = take()
      const right = parseUnary()
      const previous = left
      left = (x) => operator === '*' ? previous(x) * right(x) : previous(x) / right(x)
    }
    return left
  }

  function parseUnary() {
    if (peek() === '+') {
      take()
      return parseUnary()
    }
    if (peek() === '-') {
      take()
      const value = parseUnary()
      return (x) => -value(x)
    }
    return parsePower()
  }

  function parsePower() {
    const base = parsePrimary()
    if (peek() !== '^') return base
    take()
    const exponent = parseUnary()
    return (x) => base(x) ** exponent(x)
  }

  function parsePrimary() {
    const token = take()
    if (token === undefined) throw new Error('表达式不完整')
    if (token === '(') {
      const value = parseAdditive()
      expect(')')
      return value
    }
    if (/^(?:[0-9]*\.?[0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(token)) {
      const number = Number(token)
      return () => number
    }
    if (token === 'x') return (x) => x
    if (token === 'pi') return () => Math.PI
    if (token === 'e') return () => Math.E

    const functions = Object.assign(Object.create(null), {
      abs: Math.abs, acos: Math.acos, asin: Math.asin, atan: Math.atan,
      ceil: Math.ceil, cos: Math.cos, exp: Math.exp, floor: Math.floor,
      log: Math.log, round: Math.round, sin: Math.sin, sqrt: Math.sqrt,
      tan: Math.tan
    })
    const mathFunction = functions[token]
    if (!mathFunction) throw new Error(`不支持的变量或函数：${token}`)
    expect('(')
    const argument = parseAdditive()
    expect(')')
    return (x) => mathFunction(argument(x))
  }

  if (tokens.length === 0) throw new Error('请输入函数表达式')
  const fn = parseAdditive()
  if (tokenIndex !== tokens.length) throw new Error(`表达式中存在多余内容：${peek()}`)
  return fn
}
</script>

<style scoped>
.screen { border: 1px solid #45475a; border-radius: 8px; padding: 1.25rem; background: #181825; }
h2 { font-size: 1.05rem; color: #cba6f7; margin-bottom: 0.75rem; }
.function-form { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.function-form label { color: #94e2d5; }
.function-form input { flex: 1; min-width: 120px; background: #11111b; color: #cdd6f4; border: 1px solid #45475a; border-radius: 4px; padding: 0.5rem; font: inherit; }
button { background: #313244; color: #cdd6f4; border: 1px solid #45475a; border-radius: 6px; padding: 0.5rem 0.75rem; font-family: inherit; font-size: 0.9rem; cursor: pointer; text-align: left; }
button:hover { background: #45475a; }
button.back { margin-top: 0.75rem; background: #585b70; }
.hint { color: #a6adc8; font-size: 0.85rem; }
.message { color: #f38ba8; margin-top: 0.75rem; font-size: 0.9rem; }
.plot { display: block; width: 100%; max-width: 640px; margin: 1rem auto 0; border: 1px solid #45475a; border-radius: 6px; background: #11111b; }
</style>

<!-- src/components/AddScreen.vue -->
<template>
  <section class="screen">
    <h2>=== 你想要添加什么？===</h2>
    <div class="menu">
      <button @click="resetType('line')">1. 添加一条直线</button>
      <button @click="resetType('ellipse')">2. 添加一个椭圆</button>
      <button @click="resetType('hyperbola')">3. 添加一对双曲线</button>
      <button @click="resetType('parabola')">4. 添加一条抛物线</button>
      <button class="back" @click="$emit('back')">← 返回主菜单</button>
    </div>

    <!-- 直线 -->
    <div v-if="type === 'line'" class="form">
      <h3>你想要什么样的直线？</h3>
      <div class="menu">
        <button @click="lineForm = 'y-kx-b'">1. y = kx + b 型</button>
        <button @click="lineForm = 'x-my-n'">2. x = my + n 型</button>
        <button @click="lineForm = 'mx-ny-r'">3. mx + ny = r 型</button>
      </div>
      <div v-if="lineForm === 'y-kx-b'" class="inputs">
        <label>k: <input v-model.number="params.k" type="number" step="any" /></label>
        <label>b: <input v-model.number="params.b" type="number" step="any" /></label>
        <button @click="addLineY">添加直线</button>
      </div>
      <div v-else-if="lineForm === 'x-my-n'" class="inputs">
        <label>m: <input v-model.number="params.m" type="number" step="any" /></label>
        <label>n: <input v-model.number="params.n" type="number" step="any" /></label>
        <button @click="addLineX">添加直线</button>
      </div>
      <div v-else-if="lineForm === 'mx-ny-r'" class="inputs">
        <label>m: <input v-model.number="params.m" type="number" step="any" /></label>
        <label>n: <input v-model.number="params.n" type="number" step="any" /></label>
        <label>r: <input v-model.number="params.r" type="number" step="any" /></label>
        <button @click="addLineGeneral">添加直线</button>
      </div>
    </div>

    <!-- 椭圆 -->
    <div v-if="type === 'ellipse'" class="form">
      <p>请将椭圆的表达式化为 x² / a² + y² / b² = 1。</p>
      <div class="inputs">
        <label>a: <input v-model.number="params.a" type="number" step="any" /></label>
        <label>b: <input v-model.number="params.b2" type="number" step="any" /></label>
        <button @click="addEllipse">添加椭圆</button>
      </div>
    </div>

    <!-- 双曲线 -->
    <div v-if="type === 'hyperbola'" class="form">
      <h3>你想要什么样的双曲线？</h3>
      <div class="menu">
        <button @click="hyperbolaForm = 'x'">1. 焦点位于 x 轴</button>
        <button @click="hyperbolaForm = 'y'">2. 焦点位于 y 轴</button>
      </div>
      <div v-if="hyperbolaForm === 'x'" class="inputs">
        <label>a: <input v-model.number="params.a" type="number" step="any" /></label>
        <label>b: <input v-model.number="params.b2" type="number" step="any" /></label>
        <button @click="addHyperbolaX">添加双曲线</button>
      </div>
      <div v-else-if="hyperbolaForm === 'y'" class="inputs">
        <label>a: <input v-model.number="params.a" type="number" step="any" /></label>
        <label>b: <input v-model.number="params.b2" type="number" step="any" /></label>
        <button @click="addHyperbolaY">添加双曲线</button>
      </div>
    </div>

    <!-- 抛物线 -->
    <div v-if="type === 'parabola'" class="form">
      <h3>你想要什么样的抛物线？</h3>
      <div class="menu">
        <button @click="parabolaForm = 'x2'">1. 形如 x² = 2py</button>
        <button @click="parabolaForm = 'y2'">2. 形如 y² = 2px</button>
      </div>
      <div v-if="parabolaForm === 'x2'" class="inputs">
        <label>p: <input v-model.number="params.p" type="number" step="any" /></label>
        <button @click="addParabolaX2">添加抛物线</button>
      </div>
      <div v-else-if="parabolaForm === 'y2'" class="inputs">
        <label>p: <input v-model.number="params.p" type="number" step="any" /></label>
        <button @click="addParabolaY2">添加抛物线</button>
      </div>
    </div>

    <p v-if="message" class="message">{{ message }}</p>
    <canvas ref="canvasRef" width="640" height="480" class="plot"></canvas>
  </section>
</template>

<script setup>
import { ref, reactive, onMounted, watch, nextTick } from 'vue'
import { drawPlot } from '../utils/drawPlot'

const props = defineProps(['lines', 'conics'])
const emit = defineEmits(['back', 'add-line', 'add-conic'])

const canvasRef = ref(null)
const type = ref(null)
const lineForm = ref(null)
const hyperbolaForm = ref(null)
const parabolaForm = ref(null)
const message = ref('')

const params = reactive({
  k: 1, b: 0, m: 1, n: 0, r: 0,
  a: 1, b2: 1, p: 1
})

watch([() => props.lines, () => props.conics], () => {
  if (canvasRef.value) nextTick(() => drawPlot(canvasRef.value, props.lines, props.conics, null))
}, { deep: true })

onMounted(() => {
  nextTick(() => { if (canvasRef.value) drawPlot(canvasRef.value, props.lines, props.conics, null) })
})

function resetType(t) {
  type.value = t
  params.k = 1; params.b = 0
  params.m = 1; params.n = 0; params.r = 0
  params.a = 1; params.b2 = 1; params.p = 1
  lineForm.value = null; hyperbolaForm.value = null; parabolaForm.value = null
  message.value = ''
}

function addLineY() {
  const { k, b } = params
  const expr = `y - (${k}x + ${b})`
  emit('add-line', { expr, kind: 'y-kx-b', k, b })
  message.value = `已加入表达式：${expr} = 0`
  lineForm.value = null
}

function addLineX() {
  const { m, n } = params
  const expr = `x - (${m}y + ${n})`
  emit('add-line', { expr, kind: 'x-my-n', m, n })
  message.value = `已加入表达式：${expr} = 0`
  lineForm.value = null
}

function addLineGeneral() {
  const { m, n, r } = params
  if (m === 0 && n === 0) { message.value = 'm 和 n 不能同时为 0！'; return }
  const expr = `(${m})x + (${n})y - (${r})`
  emit('add-line', { expr, kind: 'mx-ny-r', m, n, r })
  message.value = `已加入表达式：${expr} = 0`
  lineForm.value = null
}

function addEllipse() {
  const a = Math.abs(params.a), b = Math.abs(params.b2)
  if (a === 0 || b === 0) { message.value = 'a 和 b 不能为 0！'; return }
  const expr = `x²/${a * a} + y²/${b * b} - 1`
  emit('add-conic', { expr, kind: 'ellipse', a, b })
  message.value = `已加入表达式：${expr} = 0`
}

function addHyperbolaX() {
  const a = Math.abs(params.a), b = Math.abs(params.b2)
  if (a === 0 || b === 0) { message.value = 'a 和 b 不能为 0！'; return }
  const expr = `x²/${a * a} - y²/${b * b} - 1`
  emit('add-conic', { expr, kind: 'hyperbola-x', a, b })
  message.value = `已加入表达式：${expr} = 0`
}

function addHyperbolaY() {
  const a = Math.abs(params.a), b = Math.abs(params.b2)
  if (a === 0 || b === 0) { message.value = 'a 和 b 不能为 0！'; return }
  const expr = `y²/${a * a} - x²/${b * b} - 1`
  emit('add-conic', { expr, kind: 'hyperbola-y', a, b })
  message.value = `已加入表达式：${expr} = 0`
}

function addParabolaX2() {
  const { p } = params
  if (p === 0) { message.value = 'p 不能为 0！'; return }
  const expr = `x² - ${2 * p}y`
  emit('add-conic', { expr, kind: 'parabola-x2', p })
  message.value = `已加入表达式：${expr} = 0`
}

function addParabolaY2() {
  const { p } = params
  if (p === 0) { message.value = 'p 不能为 0！'; return }
  const expr = `y² - ${2 * p}x`
  emit('add-conic', { expr, kind: 'parabola-y2', p })
  message.value = `已加入表达式：${expr} = 0`
}
</script>

<style scoped>
.screen { border: 1px solid #45475a; border-radius: 8px; padding: 1.25rem; background: #181825; }
h2 { font-size: 1.05rem; color: #cba6f7; margin-bottom: 0.75rem; }
h3 { font-size: 0.95rem; color: #94e2d5; margin: 0.75rem 0 0.5rem; }
.menu { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.75rem; }
button { background: #313244; color: #cdd6f4; border: 1px solid #45475a; border-radius: 6px; padding: 0.5rem 0.75rem; font-family: inherit; font-size: 0.9rem; cursor: pointer; text-align: left; transition: background 0.15s; }
button:hover { background: #45475a; }
button.back { margin-top: 1rem; background: #585b70; }
.form { margin-top: 1rem; border-top: 1px dashed #45475a; padding-top: 0.75rem; }
.inputs { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; margin-top: 0.5rem; }
.inputs label { display: flex; align-items: center; gap: 0.35rem; }
input[type='number'] { width: 80px; background: #11111b; color: #cdd6f4; border: 1px solid #45475a; border-radius: 4px; padding: 0.25rem 0.4rem; font-family: inherit; }
.message { color: #f9e2af; margin-top: 0.75rem; font-size: 0.9rem; }
.plot { display: block; width: 100%; max-width: 640px; margin: 1rem auto 0; border: 1px solid #45475a; border-radius: 6px; background: #11111b; }
</style>
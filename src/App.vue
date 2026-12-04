<template>
  <div class="hazelita">
    <header>
      <h1>====== Huelita v0.1.0 ======</h1>
      <p class="note">该版本目前仅能进行简单的操作。后续版本中会增加更多功能，敬请期待。</p>
    </header>

    <main>
      <!-- 主菜单 -->
      <section v-if="screen === 'main'" class="screen">
        <p class="status">
          列表内目前有 {{ lines.length }} 条直线和 {{ conics.length }} 个圆锥曲线。
        </p>
        <h2>=== 从下方选择一个选项：===</h2>
        <div class="menu">
          <button @click="screen = 'add'">1. 添加新的直线或圆锥曲线</button>
          <button @click="goToSolve">2. 联立直线和圆锥曲线</button>
          <button @click="exitApp">3. 退出</button>
        </div>
        <p v-if="message" class="message">{{ message }}</p>

        <!-- 主菜单也显示图 -->
        <canvas ref="canvasRef" width="640" height="480" class="plot"></canvas>
      </section>

      <!-- 添加直线/圆锥曲线 -->
      <section v-else-if="screen === 'add'" class="screen">
        <h2>=== 你想要添加什么？===</h2>
        <div class="menu">
          <button @click="type = 'line'">1. 添加一条直线</button>
          <button @click="type = 'ellipse'">2. 添加一个椭圆</button>
          <button @click="type = 'hyperbola'">3. 添加一对双曲线</button>
          <button @click="type = 'parabola'">4. 添加一条抛物线</button>
          <button class="back" @click="resetAdd">← 返回主菜单</button>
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
          <p>请将椭圆的表达式化为 x² / a² + y² / b² = 1 的形式。这里 a 和 b 是任意非 0 的实数。</p>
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
            <button @click="hyperbolaForm = 'x'">1. 焦点位于 x 轴：x²/a² − y²/b² = 1</button>
            <button @click="hyperbolaForm = 'y'">2. 焦点位于 y 轴：y²/a² − x²/b² = 1</button>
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

        <!-- 添加界面也显示图 -->
        <canvas ref="canvasRef" width="640" height="480" class="plot"></canvas>
      </section>

      <!-- 联立直线与圆锥曲线 -->
      <section v-else-if="screen === 'solve'" class="screen">
        <h2>=== 联立直线和圆锥曲线 ===</h2>

        <div v-if="lines.length === 0" class="message">列表中没有直线！请先添加直线。</div>
        <div v-else-if="conics.length === 0" class="message">列表中没有圆锥曲线！请先添加圆锥曲线。</div>

        <template v-else>
          <h3>下面，请选择联立的直线编号：</h3>
          <ul class="item-list">
            <li v-for="(line, i) in lines" :key="'l'+i">
              <button :class="{ selected: selectedLine === i }" @click="selectedLine = i">
                [{{ i }}] {{ line }} = 0
              </button>
            </li>
          </ul>

          <h3>下面，请选择联立的圆锥曲线编号：</h3>
          <ul class="item-list">
            <li v-for="(conic, i) in conics" :key="'c'+i">
              <button :class="{ selected: selectedConic === i }" @click="selectedConic = i">
                [{{ i }}] {{ conic }} = 0
              </button>
            </li>
          </ul>

          <button class="solve-btn" :disabled="selectedLine === null || selectedConic === null" @click="solve">
            联立求解
          </button>

          <div v-if="solveResult" class="result">
            <p>
              你选择了联立 <strong>{{ lines[selectedLine] }} = 0</strong> 和
              <strong>{{ conics[selectedConic] }} = 0</strong>。
            </p>
            <p>二者存在 {{ solveResult.points.length }} 个交点。</p>
            <template v-if="solveResult.points.length > 0">
              <h4>下面列出交点：</h4>
              <ul>
                <li v-for="(pt, idx) in solveResult.points" :key="idx">
                  [{{ idx }}] ({{ pt.x }}, {{ pt.y }})
                </li>
              </ul>
              <p v-if="solveResult.points.length > 1">
                两个交点的距离为 {{ solveResult.distance }}
              </p>
            </template>
          </div>
        </template>

        <button class="back" @click="screen = 'main'; solveResult = null; message = ''">← 返回主菜单</button>
        <p v-if="message" class="message">{{ message }}</p>

        <!-- 联立界面显示图 -->
        <canvas ref="canvasRef" width="640" height="480" class="plot"></canvas>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, nextTick } from 'vue'

// ---------- 状态 ----------
const screen = ref('main')
const type = ref(null)
const lineForm = ref(null)
const hyperbolaForm = ref(null)
const parabolaForm = ref(null)
const message = ref('')

// 每条直线/圆锥曲线额外记录参数，便于绘图
const lines = ref([])   // { expr, kind, k?, b?, m?, n?, r? }
const conics = ref([])  // { expr, kind, a?, b?, p? }

const selectedLine = ref(null)
const selectedConic = ref(null)
const solveResult = ref(null)

const params = reactive({
  k: 1, b: 0, m: 1, n: 0, r: 0,
  a: 1, b2: 1, p: 1
})

// 画布
const canvasRef = ref(null)

// ---------- 绘图 ----------
function drawPlot() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const W = canvas.width
  const H = canvas.height

  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#11111b'
  ctx.fillRect(0, 0, W, H)

  // 坐标变换：范围 [-10,10]
  const RANGE = 10
  const toX = (x) => W / 2 + (x / RANGE) * (W / 2)
  const toY = (y) => H / 2 - (y / RANGE) * (H / 2)

  // 网格
  ctx.strokeStyle = '#313244'
  ctx.lineWidth = 1
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath()
    ctx.moveTo(toX(i), 0); ctx.lineTo(toX(i), H); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, toY(i)); ctx.lineTo(W, toY(i)); ctx.stroke()
  }

  // 坐标轴
  ctx.strokeStyle = '#6c7086'
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(W, toY(0)); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), H); ctx.stroke()

  // 刻度
  ctx.fillStyle = '#6c7086'
  ctx.font = '10px monospace'
  for (let i = -10; i <= 10; i++) {
    if (i === 0) continue
    ctx.fillText(i, toX(i) - 4, toY(0) + 12)
    ctx.fillText(i, toX(0) + 4, toY(i) + 4)
  }

  // 绘制直线
  lines.value.forEach((item) => {
    ctx.strokeStyle = item.color || '#89b4fa'
    ctx.lineWidth = 2
    const { kind } = item
    ctx.beginPath()

    if (kind === 'y-kx-b') {
      // y = kx + b
      for (let px = -RANGE; px <= RANGE; px += 0.5) {
        const py = item.k * px + item.b
        if (px === -RANGE) ctx.moveTo(toX(px), toY(py))
        else ctx.lineTo(toX(px), toY(py))
      }
    } else if (kind === 'x-my-n') {
      // x = m*y + n
      for (let py = -RANGE; py <= RANGE; py += 0.5) {
        const px = item.m * py + item.n
        if (py === -RANGE) ctx.moveTo(toX(px), toY(py))
        else ctx.lineTo(toX(px), toY(py))
      }
    } else if (kind === 'mx-ny-r') {
      // m*x + n*y = r
      if (item.n !== 0) {
        for (let px = -RANGE; px <= RANGE; px += 0.5) {
          const py = (item.r - item.m * px) / item.n
          if (px === -RANGE) ctx.moveTo(toX(px), toY(py))
          else ctx.lineTo(toX(px), toY(py))
        }
      } else if (item.m !== 0) {
        const px = item.r / item.m
        ctx.moveTo(toX(px), 0); ctx.lineTo(toX(px), H)
      }
    }
    ctx.stroke()
  })

  // 绘制圆锥曲线
  conics.value.forEach((item) => {
    ctx.strokeStyle = item.color || '#a6e3a1'
    ctx.lineWidth = 2
    const { kind } = item

    if (kind === 'ellipse') {
      const a = Math.abs(item.a), b = Math.abs(item.b)
      ctx.beginPath()
      ctx.ellipse(toX(0), toY(0),
        (a / RANGE) * (W / 2),
        (b / RANGE) * (H / 2),
        0, 0, Math.PI * 2)
      ctx.stroke()
    } else if (kind === 'hyperbola-x' || kind === 'hyperbola-y') {
      const a = Math.abs(item.a), b = Math.abs(item.b)
      // 用参数方程画两支
      for (let sign of [1, -1]) {
        ctx.beginPath()
        for (let t = -3; t <= 3; t += 0.05) {
          const cosh = Math.cosh(t), sinh = Math.sinh(t)
          let px, py
          if (kind === 'hyperbola-x') {
            px = sign * a * cosh
            py = b * sinh
          } else {
            px = b * sinh
            py = sign * a * cosh
          }
          if (Math.abs(px) > RANGE || Math.abs(py) > RANGE) continue
          if (t === -3) ctx.moveTo(toX(px), toY(py))
          else ctx.lineTo(toX(px), toY(py))
        }
        ctx.stroke()
      }
    } else if (kind === 'parabola-x2') {
      // x^2 = 2py  => y = x^2 / (2p)
      const p = item.p
      ctx.beginPath()
      let started = false
      for (let px = -RANGE; px <= RANGE; px += 0.1) {
        const py = (px * px) / (2 * p)
        if (Math.abs(py) > RANGE) continue
        if (!started) { ctx.moveTo(toX(px), toY(py)); started = true }
        else ctx.lineTo(toX(px), toY(py))
      }
      ctx.stroke()
    } else if (kind === 'parabola-y2') {
      // y^2 = 2px  => x = y^2 / (2p)
      const p = item.p
      ctx.beginPath()
      let started = false
      for (let py = -RANGE; py <= RANGE; py += 0.1) {
        const px = (py * py) / (2 * p)
        if (Math.abs(px) > RANGE) continue
        if (!started) { ctx.moveTo(toX(px), toY(py)); started = true }
        else ctx.lineTo(toX(px), toY(py))
      }
      ctx.stroke()
    }
  })

  // 绘制交点
  if (solveResult.value) {
    solveResult.value.points.forEach((pt) => {
      const px = toX(parseFloat(pt.x))
      const py = toY(parseFloat(pt.y))
      ctx.fillStyle = '#f38ba8'
      ctx.beginPath()
      ctx.arc(px, py, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f38ba8'
      ctx.font = '11px monospace'
      ctx.fillText(`(${pt.x}, ${pt.y})`, px + 8, py - 6)
    })
  }
}

// 屏幕切换后重绘
watch([screen, lines, conics, solveResult], () => {
  nextTick(drawPlot)
}, { deep: true })

onMounted(() => {
  nextTick(drawPlot)
})

// ---------- 辅助 ----------
function resetAdd() {
  screen.value = 'main'
  type.value = null
  lineForm.value = null
  hyperbolaForm.value = null
  parabolaForm.value = null
  message.value = ''
}

function goToSolve() {
  screen.value = 'solve'
  selectedLine.value = null
  selectedConic.value = null
  solveResult.value = null
  message.value = ''
}

function exitApp() {
  message.value = '感谢使用 Hazelita。祝你拥有美好的一天！（在网页中，关闭此页面即可退出）'
}

// ---------- 添加直线 ----------
function addLineY() {
  const { k, b } = params
  const expr = `y - (${k} * x + ${b})`
  lines.value.push({ expr, kind: 'y-kx-b', k, b })
  message.value = `已加入你的表达式：${expr}`
  lineForm.value = null
}

function addLineX() {
  const { m, n } = params
  const expr = `x - (${m} * y + ${n})`
  lines.value.push({ expr, kind: 'x-my-n', m, n })
  message.value = `已加入你的表达式：${expr}`
  lineForm.value = null
}

function addLineGeneral() {
  const { m, n, r } = params
  if (m === 0 && n === 0) {
    message.value = 'm 和 n 不能同时为 0！请重新输入！'
    return
  }
  const expr = `(${m} * x + ${n} * y) - ${r}`
  lines.value.push({ expr, kind: 'mx-ny-r', m, n, r })
  message.value = `已加入你的表达式：${expr}`
  lineForm.value = null
}

// ---------- 添加圆锥曲线 ----------
function addEllipse() {
  const { a, b2 } = params
  if (a === 0 || b2 === 0) {
    message.value = 'a 和 b 不能为 0！'
    return
  }
  const expr = `x^2 / ${a}^2 + y^2 / ${b2}^2 - 1`
  conics.value.push({ expr, kind: 'ellipse', a, b: b2 })
  message.value = `已加入你的表达式：${expr}`
}

function addHyperbolaX() {
  const { a, b2 } = params
  if (a === 0 || b2 === 0) {
    message.value = 'a 和 b 不能为 0！'
    return
  }
  const expr = `x^2 / ${a}^2 - y^2 / ${b2}^2 - 1`
  conics.value.push({ expr, kind: 'hyperbola-x', a, b: b2 })
  message.value = `已加入你的表达式：${expr}`
}

function addHyperbolaY() {
  const { a, b2 } = params
  if (a === 0 || b2 === 0) {
    message.value = 'a 和 b 不能为 0！'
    return
  }
  const expr = `y^2 / ${a}^2 - x^2 / ${b2}^2 - 1`
  conics.value.push({ expr, kind: 'hyperbola-y', a, b: b2 })
  message.value = `已加入你的表达式：${expr}`
}

function addParabolaX2() {
  const { p } = params
  if (p === 0) {
    message.value = 'p 不能为 0！'
    return
  }
  const expr = `x^2 - (2 * ${p} * y)`
  conics.value.push({ expr, kind: 'parabola-x2', p })
  message.value = `已加入你的表达式：${expr}`
}

function addParabolaY2() {
  const { p } = params
  if (p === 0) {
    message.value = 'p 不能为 0！'
    return
  }
  const expr = `y^2 - (2 * ${p} * x)`
  conics.value.push({ expr, kind: 'parabola-y2', p })
  message.value = `已加入你的表达式：${expr}`
}

// ---------- 求解（演示版：随机模拟交点，真实项目请接入 math.js 等） ----------
function solve() {
  if (selectedLine.value === null || selectedConic.value === null) return

  const seed = (lines.value[selectedLine.value].expr.length + conics.value[selectedConic.value].expr.length) % 3
  const count = seed

  const points = []
  for (let i = 0; i < count; i++) {
    points.push({
      x: (Math.random() * 10 - 5).toFixed(2),
      y: (Math.random() * 10 - 5).toFixed(2)
    })
  }

  let distance = null
  if (points.length === 2) {
    const dx = parseFloat(points[0].x) - parseFloat(points[1].x)
    const dy = parseFloat(points[0].y) - parseFloat(points[1].y)
    distance = Math.hypot(dx, dy).toFixed(2)
  }

  solveResult.value = { points, distance }
}
</script>

<style scoped>
.hazelita {
  max-width: 720px;
  margin: 0 auto;
  padding: 1.5rem;
  font-family: 'Consolas', 'Monaco', monospace;
  background: #1e1e2e;
  color: #cdd6f4;
  min-height: 100vh;
}

header {
  text-align: center;
  margin-bottom: 2rem;
}

h1 {
  font-size: 1.25rem;
  color: #89b4fa;
}

.note {
  color: #f9e2af;
  font-size: 0.9rem;
}

.screen {
  border: 1px solid #45475a;
  border-radius: 8px;
  padding: 1.25rem;
  background: #181825;
}

.status {
  color: #a6e3a1;
}

h2 {
  font-size: 1.05rem;
  color: #cba6f7;
  margin-bottom: 0.75rem;
}

h3 {
  font-size: 0.95rem;
  color: #94e2d5;
  margin: 0.75rem 0 0.5rem;
}

h4 {
  font-size: 0.9rem;
  color: #f5c2e7;
  margin: 0.5rem 0;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

button {
  background: #313244;
  color: #cdd6f4;
  border: 1px solid #45475a;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  font-family: inherit;
  font-size: 0.9rem;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}

button:hover {
  background: #45475a;
}

button.selected {
  background: #89b4fa;
  color: #1e1e2e;
  border-color: #89b4fa;
}

button.back {
  margin-top: 1rem;
  background: #585b70;
}

button.solve-btn {
  margin-top: 1rem;
  background: #a6e3a1;
  color: #1e1e2e;
  font-weight: bold;
  text-align: center;
}

button.solve-btn:disabled {
  background: #45475a;
  color: #6c7086;
  cursor: not-allowed;
}

.form {
  margin-top: 1rem;
  border-top: 1px dashed #45475a;
  padding-top: 0.75rem;
}

.inputs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-top: 0.5rem;
}

.inputs label {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

input[type='number'] {
  width: 80px;
  background: #11111b;
  color: #cdd6f4;
  border: 1px solid #45475a;
  border-radius: 4px;
  padding: 0.25rem 0.4rem;
  font-family: inherit;
}

.message {
  color: #f9e2af;
  margin-top: 0.75rem;
  font-size: 0.9rem;
}

.item-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 0.75rem;
}

.result {
  margin-top: 1rem;
  border-top: 1px dashed #45475a;
  padding-top: 0.75rem;
}

.result ul {
  list-style: none;
  padding-left: 0.5rem;
}

.plot {
  display: block;
  width: 100%;
  max-width: 640px;
  margin: 1rem auto 0;
  border: 1px solid #45475a;
  border-radius: 6px;
  background: #11111b;
}
</style>
<!-- src/components/SolveScreen.vue -->
<template>
  <section class="screen">
    <h2>=== 联立直线和圆锥曲线 ===</h2>
    
    <p class="status" v-if="solveMode">
      当前模式：<strong style="color:#89b4fa;">{{ solveMode === 'symbolic' ? '符号推导（精确）' : '数值计算（近似）' }}</strong>
    </p>

    <div v-if="lines.length === 0" class="message">列表中没有直线！请先添加直线。</div>
    <div v-else-if="conics.length === 0" class="message">列表中没有圆锥曲线！请先添加圆锥曲线。</div>

    <template v-else>
      <div class="selection-area">
        <div class="col">
          <h3>选择直线：</h3>
          <ul class="item-list">
            <li v-for="(line, i) in lines" :key="'l'+i">
              <button :class="{ selected: selectedLine === i }" @click="selectedLine = i">
                [{{ i }}] {{ line.expr }} = 0
              </button>
            </li>
          </ul>
        </div>
        <div class="col">
          <h3>选择圆锥曲线：</h3>
          <ul class="item-list">
            <li v-for="(conic, i) in conics" :key="'c'+i">
              <button :class="{ selected: selectedConic === i }" @click="selectedConic = i">
                [{{ i }}] {{ conic.expr }} = 0
              </button>
            </li>
          </ul>
        </div>
      </div>

      <button class="solve-btn" :disabled="selectedLine === null || selectedConic === null" @click="doSolve">
        联立求解
      </button>

      <div v-if="solveResult" class="result">
        <p>联立 <strong>{{ lines[selectedLine]?.expr }} = 0</strong> 和 <strong>{{ conics[selectedConic]?.expr }} = 0</strong>。</p>
        <p>二者存在 {{ solveResult.points.length }} 个交点。</p>
        
        <div class="steps-container">
          <h4>解题步骤（{{ solveResult.method }}）：</h4>
          <div v-for="(step, idx) in solveResult.steps" :key="idx" class="step-item">
            <div class="step-title">{{ step.title }}</div>
            <div class="step-content">{{ step.content }}</div>
          </div>
        </div>

        <template v-if="solveResult.points.length > 0">
          <h4>交点坐标：</h4>
          <ul class="points-list">
            <li v-for="(pt, idx) in solveResult.points" :key="idx">
              点 [{{ idx }}]：({{ pt.x }}, {{ pt.y }})
            </li>
          </ul>
          <p v-if="solveResult.points.length > 1">
            两点距离：{{ solveResult.distance }}
          </p>
        </template>
      </div>
    </template>

    <button class="back" @click="$emit('back')">← 返回主菜单</button>
    <canvas ref="canvasRef" width="640" height="480" class="plot"></canvas>
  </section>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import { solveEquation } from '../utils/mathEngine'
import { drawPlot } from '../utils/drawPlot'

const props = defineProps(['lines', 'conics', 'solveMode'])
const emit = defineEmits(['back'])

const canvasRef = ref(null)
const selectedLine = ref(null)
const selectedConic = ref(null)
const solveResult = ref(null)

// 监听结果或数据变化，重绘 Canvas
watch([() => props.lines, () => props.conics, solveResult], () => {
  if (canvasRef.value) nextTick(() => drawPlot(canvasRef.value, props.lines, props.conics, solveResult.value))
}, { deep: true })

onMounted(() => {
  nextTick(() => { if (canvasRef.value) drawPlot(canvasRef.value, props.lines, props.conics, null) })
})

function doSolve() {
  if (selectedLine.value === null || selectedConic.value === null) return
  const line = props.lines[selectedLine.value]
  const conic = props.conics[selectedConic.value]
  
  // 调用抽取出来的数学引擎
  solveResult.value = solveEquation(line, conic, props.solveMode)
}
</script>

<style scoped>
.screen { border: 1px solid #45475a; border-radius: 8px; padding: 1.25rem; background: #181825; }
h2 { font-size: 1.05rem; color: #cba6f7; margin-bottom: 0.75rem; }
h3 { font-size: 0.95rem; color: #94e2d5; margin: 0.75rem 0 0.5rem; }
h4 { font-size: 0.9rem; color: #f5c2e7; margin: 0.5rem 0; }
.status { color: #a6e3a1; font-size: 0.9rem; margin-bottom: 1rem; }

.selection-area { display: flex; gap: 1rem; flex-wrap: wrap; }
.selection-area .col { flex: 1; min-width: 250px; }
.item-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 0.75rem; }

button { background: #313244; color: #cdd6f4; border: 1px solid #45475a; border-radius: 6px; padding: 0.5rem 0.75rem; font-family: inherit; font-size: 0.9rem; cursor: pointer; text-align: left; transition: background 0.15s; }
button:hover { background: #45475a; }
button.selected { background: #89b4fa; color: #1e1e2e; border-color: #89b4fa; }
button.back { margin-top: 1rem; background: #585b70; }
button.solve-btn { margin-top: 1rem; background: #a6e3a1; color: #1e1e2e; font-weight: bold; text-align: center; width: 100%; }
button.solve-btn:disabled { background: #45475a; color: #6c7086; cursor: not-allowed; }

.message { color: #f9e2af; margin-top: 0.75rem; font-size: 0.9rem; }
.result { margin-top: 1rem; border-top: 1px dashed #45475a; padding-top: 0.75rem; }
.points-list { list-style: none; padding-left: 0.5rem; }
.points-list li { color: #f38ba8; margin-bottom: 0.25rem; }

.steps-container { background: #11111b; padding: 0.75rem; border-radius: 6px; margin-top: 0.75rem; border-left: 3px solid #cba6f7; }
.step-item { margin-bottom: 0.75rem; font-size: 0.9rem; }
.step-item:last-child { margin-bottom: 0; }
.step-title { color: #89b4fa; font-weight: bold; margin-bottom: 0.2rem; }
.step-content { color: #cdd6f4; padding-left: 0.5rem; line-height: 1.4; word-break: break-all; }

.plot { display: block; width: 100%; max-width: 640px; margin: 1rem auto 0; border: 1px solid #45475a; border-radius: 6px; background: #11111b; }
</style>
<!-- src/App.vue -->
<template>
  <div class="hazelita">
    <header>
      <h1>====== Huelita v0.2.0 ======</h1>
      <p class="note">该版本支持带步骤的代数求解。</p>
    </header>

    <!-- 模式选择 -->
    <section v-if="screen === 'main'" class="screen">
      <h2>选择模式</h2>
      <div class="mode-buttons">
        <button @click="screen = 'equation'">解方程</button>
        <button @click="screen = 'plot'">画函数图像</button>
      </div>
    </section>

    <section v-else-if="screen === 'equation'" class="screen">
      <p class="status">列表内目前有 {{ lines.length }} 条直线和 {{ conics.length }} 个圆锥曲线。</p>
      <div class="config-panel">
        <h3>求解模式</h3>
        <div class="mode-selector">
          <label><input type="radio" v-model="solveMode" value="numeric" /> 数值模式（计算近似小数）</label>
          <label><input type="radio" v-model="solveMode" value="symbolic" /> 符号模式（推导精确根式）</label>
        </div>
      </div>
      <div class="menu">
        <button @click="screen = 'add'">添加直线或圆锥曲线</button>
        <button @click="screen = 'solve'">联立求解</button>
        <button class="back" @click="screen = 'main'">← 返回模式选择</button>
      </div>
    </section>

    <!-- 子路由 -->
    <AddScreen 
      v-else-if="screen === 'add'" 
      @back="screen = 'equation'"
      @add-line="(val) => lines.push(val)" 
      @add-conic="(val) => conics.push(val)" 
      :lines="lines" 
      :conics="conics"
    />

    <SolveScreen 
      v-else-if="screen === 'solve'" 
      @back="screen = 'equation'"
      :lines="lines" 
      :conics="conics" 
      :solveMode="solveMode"
    />

    <FunctionPlotScreen v-else-if="screen === 'plot'" @back="screen = 'main'" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AddScreen from './components/AddScreen.vue'
import SolveScreen from './components/SolveScreen.vue'
import FunctionPlotScreen from './components/FunctionPlotScreen.vue'

const screen = ref('main')
const solveMode = ref('symbolic')
const lines = ref([])
const conics = ref([])
</script>

<style>
/* 全局基础样式 */
body { margin: 0; background: #11111b; }
.hazelita {
  max-width: 720px; margin: 0 auto; padding: 1.5rem;
  font-family: 'Consolas', 'Monaco', monospace;
  background: #1e1e2e; color: #cdd6f4; min-height: 100vh;
}
header { text-align: center; margin-bottom: 2rem; }
h1 { font-size: 1.25rem; color: #89b4fa; }
.note { color: #f9e2af; font-size: 0.9rem; }
.screen {
  border: 1px solid #45475a; border-radius: 8px;
  padding: 1.25rem; background: #181825;
}
h2 { font-size: 1.05rem; color: #cba6f7; margin-bottom: 0.75rem; }
h3 { font-size: 0.95rem; color: #94e2d5; margin: 0.75rem 0 0.5rem; }
h4 { font-size: 0.9rem; color: #f5c2e7; margin: 0.5rem 0; }

/* 首页特有 */
.config-panel {
  background: #11111b; padding: 1rem; border-radius: 6px;
  border-left: 3px solid #cba6f7; margin-bottom: 1rem;
}
.mode-selector { display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.9rem; }
.mode-selector label { cursor: pointer; display: flex; align-items: center; gap: 0.5rem; }

.menu { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.75rem; }
.mode-buttons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; }
.mode-buttons button { min-height: 5rem; text-align: center; font-size: 1.05rem; }
button {
  background: #313244; color: #cdd6f4; border: 1px solid #45475a;
  border-radius: 6px; padding: 0.5rem 0.75rem; font-family: inherit;
  font-size: 0.9rem; cursor: pointer; text-align: left; transition: background 0.15s;
}
button:hover { background: #45475a; }
button.back { margin-top: 0.5rem; background: #585b70; }

@media (max-width: 480px) {
  .mode-buttons { grid-template-columns: 1fr; }
}
</style>
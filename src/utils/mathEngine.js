// src/utils/mathEngine.js
export const EPS = 1e-9

export function fmt(n) {
  if (!isFinite(n)) return 'NaN'
  const r = Math.round(n * 1e6) / 1e6
  if (Math.abs(r) < EPS) return '0'
  return String(r)
}

export function lineToParam(line) {
  const { kind } = line
  if (kind === 'y-kx-b') return { p0: { x: 0, y: line.b }, d: { x: 1, y: line.k }, param: 'x' }
  if (kind === 'x-my-n') return { p0: { x: line.n, y: 0 }, d: { x: line.m, y: 1 }, param: 'y' }
  if (kind === 'mx-ny-r') {
    if (Math.abs(line.n) > EPS) return { p0: { x: 0, y: line.r / line.n }, d: { x: 1, y: -line.m / line.n }, param: 'x' }
    return { p0: { x: line.r / line.m, y: 0 }, d: { x: 0, y: 1 }, param: 'y' }
  }
}

export function conicToQuadraticForm(conic) {
  const { kind } = conic
  if (kind === 'ellipse') return { A: conic.b * conic.b, B: conic.a * conic.a, C: 0, D: 0, E: -conic.a * conic.a * conic.b * conic.b }
  if (kind === 'hyperbola-x') return { A: conic.b * conic.b, B: -conic.a * conic.a, C: 0, D: 0, E: -conic.a * conic.a * conic.b * conic.b }
  if (kind === 'hyperbola-y') return { A: -conic.b * conic.b, B: conic.a * conic.a, C: 0, D: 0, E: -conic.a * conic.a * conic.b * conic.b }
  if (kind === 'parabola-x2') return { A: 1, B: 0, C: 0, D: -2 * conic.p, E: 0 }
  if (kind === 'parabola-y2') return { A: 0, B: 1, C: -2 * conic.p, D: 0, E: 0 }
}

// 符号求解推导（保留根号）
export function buildSymbolicQuadratic(A, B, C) {
  const D = B * B - 4 * A * C
  if (D < -EPS) return { roots: [], type: 'no-real' }
  if (Math.abs(D) < EPS) return { roots: [{ str: `${-B} / ${2 * A}`, num: -B / (2 * A) }], type: 'tangent' }

  function gcd(a, b) { return b === 0 ? Math.abs(a) : gcd(b, a % b) }
  const g = gcd(gcd(Math.abs(A), Math.abs(B)), gcd(Math.abs(C), gcd(Math.abs(D), 1)))
  
  let a = A / g, b = B / g, d = D / (g * g)
  
  let outside = 1, inside = Math.abs(d)
  for (let i = Math.floor(Math.sqrt(inside)); i >= 2; i--) {
    if (inside % (i * i) === 0) {
      outside = i; inside = inside / (i * i); break
    }
  }

  const sqStr = inside === 1 ? String(outside) : (outside === 1 ? `√${inside}` : `${outside}√${inside}`)
  const base = `${-b} / ${2 * a}`
  
  return {
    roots: [
      { str: `(${base}) - (${sqStr} / ${2 * a})`, num: (-B - Math.sqrt(D)) / (2 * A) },
      { str: `(${base}) + (${sqStr} / ${2 * a})`, num: (-B + Math.sqrt(D)) / (2 * A) }
    ],
    type: 'two-roots'
  }
}

// 主求解函数
export function solveEquation(line, conic, solveMode) {
  const { p0, d, param } = lineToParam(line)
  const { A, B, C, D, E } = conicToQuadraticForm(conic)
  
  const a = A * d.x * d.x + B * d.y * d.y
  const b = 2 * A * p0.x * d.x + 2 * B * p0.y * d.y + C * d.x + D * d.y
  const c = A * p0.x * p0.x + B * p0.y * p0.y + C * p0.x + D * p0.y + E

  const steps = [
    { title: '第一步：联立方程', content: `直线 ${line.expr} = 0，圆锥曲线 ${conic.expr} = 0` },
    { title: '第二步：代入消元', content: `将直线参数化并代入曲线，得到关于 ${param} 的一元二次方程：` },
    { title: '化简结果', content: `${fmt(a)}${param}² + ${fmt(b)}${param} + ${fmt(c)} = 0` }
  ]

  let finalPoints = []
  let distance = null
  let method = ""

  if (Math.abs(a) < EPS) {
    if (Math.abs(b) > EPS) {
      const root = -c / b
      steps.push({ title: '第三步：求解', content: `退化为一次方程，解得 ${param} = ${fmt(root)}` })
      const pt = { x: p0.x + d.x * root, y: p0.y + d.y * root }
      finalPoints = [{ x: fmt(pt.x), y: fmt(pt.y), rawX: pt.x, rawY: pt.y }]
      method = "代数法（退化）"
    } else {
      steps.push({ title: '第三步：求解', content: `方程无意义或恒成立，无唯一交点。` })
    }
  } else if (solveMode === 'numeric') {
    const disc = b * b - 4 * a * c
    steps.push({ title: '第三步：计算判别式', content: `Δ = b² - 4ac = ${fmt(disc)}` })
    if (disc < -EPS) {
      steps.push({ title: '结论', content: 'Δ < 0，无实数交点。' })
    } else if (Math.abs(disc) < EPS) {
      const root = -b / (2 * a)
      steps.push({ title: '结论', content: `Δ = 0，相切。求得 ${param} = ${fmt(root)}` })
      const pt = { x: p0.x + d.x * root, y: p0.y + d.y * root }
      finalPoints = [{ x: fmt(pt.x), y: fmt(pt.y), rawX: pt.x, rawY: pt.y }]
    } else {
      const sq = Math.sqrt(disc)
      const r1 = (-b - sq) / (2 * a)
      const r2 = (-b + sq) / (2 * a)
      steps.push({ title: '求根公式', content: `${param}₁ = ${fmt(r1)}，${param}₂ = ${fmt(r2)}` })
      finalPoints = [
        { x: fmt(p0.x + d.x * r1), y: fmt(p0.y + d.y * r1), rawX: p0.x + d.x * r1, rawY: p0.y + d.y * r1 },
        { x: fmt(p0.x + d.x * r2), y: fmt(p0.y + d.y * r2), rawX: p0.x + d.x * r2, rawY: p0.y + d.y * r2 }
      ]
    }
    method = "数值计算法"
  } else {
    const symbolResult = buildSymbolicQuadratic(a, b, c)
    const disc = b * b - 4 * a * c
    steps.push({ title: '第三步：计算判别式', content: `Δ = ${fmt(disc)}` })
    
    if (symbolResult.type === 'no-real') {
      steps.push({ title: '结论', content: 'Δ < 0，无实数交点。' })
    } else if (symbolResult.type === 'tangent') {
      steps.push({ title: '结论', content: `Δ = 0，相切。根为 ${param} = ${symbolResult.roots[0].str}` })
      const r = symbolResult.roots[0].num
      finalPoints = [{ x: fmt(p0.x + d.x * r), y: fmt(p0.y + d.y * r), rawX: p0.x + d.x * r, rawY: p0.y + d.y * r }]
    } else {
      steps.push({ title: '求根公式（精确解）', content: `${param} = ${symbolResult.roots[0].str} 或 ${symbolResult.roots[1].str}` })
      const r1 = symbolResult.roots[0].num
      const r2 = symbolResult.roots[1].num
      finalPoints = [
        { x: fmt(p0.x + d.x * r1), y: fmt(p0.y + d.y * r1), rawX: p0.x + d.x * r1, rawY: p0.y + d.y * r1 },
        { x: fmt(p0.x + d.x * r2), y: fmt(p0.y + d.y * r2), rawX: p0.x + d.x * r2, rawY: p0.y + d.y * r2 }
      ]
    }
    method = "符号推导法"
  }

  if (finalPoints.length === 2) {
    const dx = finalPoints[0].rawX - finalPoints[1].rawX
    const dy = finalPoints[0].rawY - finalPoints[1].rawY
    distance = fmt(Math.hypot(dx, dy))
  }

  return { points: finalPoints, distance, method, steps }
}
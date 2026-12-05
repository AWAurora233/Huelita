// src/utils/drawPlot.js
export function drawPlot(canvas, lines, conics, solveResult) {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width, H = canvas.height
    const RANGE = 10
    const toX = (x) => W / 2 + (x / RANGE) * (W / 2)
    const toY = (y) => H / 2 - (y / RANGE) * (H / 2)
  
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#11111b'
    ctx.fillRect(0, 0, W, H)
  
    // 网格与坐标轴
    ctx.strokeStyle = '#313244'
    ctx.lineWidth = 1
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath(); ctx.moveTo(toX(i), 0); ctx.lineTo(toX(i), H); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(0, toY(i)); ctx.lineTo(W, toY(i)); ctx.stroke()
    }
    ctx.strokeStyle = '#6c7086'
    ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(W, toY(0)); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), H); ctx.stroke()
  
    // 画直线
    lines.forEach((item) => {
      ctx.strokeStyle = item.color || '#89b4fa'
      ctx.lineWidth = 2
      ctx.beginPath()
      const { kind } = item
      if (kind === 'y-kx-b') {
        for (let px = -RANGE; px <= RANGE; px += 0.5) {
          const py = item.k * px + item.b
          if (px === -RANGE) ctx.moveTo(toX(px), toY(py)); else ctx.lineTo(toX(px), toY(py))
        }
      } else if (kind === 'x-my-n') {
        for (let py = -RANGE; py <= RANGE; py += 0.5) {
          const px = item.m * py + item.n
          if (py === -RANGE) ctx.moveTo(toX(px), toY(py)); else ctx.lineTo(toX(px), toY(py))
        }
      } else if (kind === 'mx-ny-r') {
        if (item.n !== 0) {
          for (let px = -RANGE; px <= RANGE; px += 0.5) {
            const py = (item.r - item.m * px) / item.n
            if (px === -RANGE) ctx.moveTo(toX(px), toY(py)); else ctx.lineTo(toX(px), toY(py))
          }
        } else {
          const px = item.r / item.m
          ctx.moveTo(toX(px), 0); ctx.lineTo(toX(px), H)
        }
      }
      ctx.stroke()
    })
  
    // 画圆锥曲线
    conics.forEach((item) => {
      ctx.strokeStyle = item.color || '#a6e3a1'
      ctx.lineWidth = 2
      const { kind } = item
      if (kind === 'ellipse') {
        const a = Math.abs(item.a), b = Math.abs(item.b)
        ctx.beginPath()
        ctx.ellipse(toX(0), toY(0), (a / RANGE) * (W / 2), (b / RANGE) * (H / 2), 0, 0, Math.PI * 2)
        ctx.stroke()
      } else if (kind === 'hyperbola-x' || kind === 'hyperbola-y') {
        const a = Math.abs(item.a), b = Math.abs(item.b)
        for (let sign of [1, -1]) {
          const pts = []
          for (let t = -4; t <= 4; t += 0.05) {
            const cosh = Math.cosh(t), sinh = Math.sinh(t)
            let px, py
            if (kind === 'hyperbola-x') { px = sign * a * cosh; py = b * sinh }
            else { px = b * sinh; py = sign * a * cosh }
            if (Math.abs(px) > RANGE || Math.abs(py) > RANGE) continue
            pts.push({ px, py })
          }
          if (pts.length < 2) continue
          ctx.beginPath(); ctx.moveTo(toX(pts[0].px), toY(pts[0].py))
          for (let i = 1; i < pts.length; i++) ctx.lineTo(toX(pts[i].px), toY(pts[i].py))
          ctx.stroke()
        }
      } else if (kind === 'parabola-x2') {
        ctx.beginPath(); let started = false
        for (let px = -RANGE; px <= RANGE; px += 0.1) {
          const py = (px * px) / (2 * item.p)
          if (Math.abs(py) > RANGE) continue
          if (!started) { ctx.moveTo(toX(px), toY(py)); started = true }
          else ctx.lineTo(toX(px), toY(py))
        }
        ctx.stroke()
      } else if (kind === 'parabola-y2') {
        ctx.beginPath(); let started = false
        for (let py = -RANGE; py <= RANGE; py += 0.1) {
          const px = (py * py) / (2 * item.p)
          if (Math.abs(px) > RANGE) continue
          if (!started) { ctx.moveTo(toX(px), toY(py)); started = true }
          else ctx.lineTo(toX(px), toY(py))
        }
        ctx.stroke()
      }
    })
  
    // 画交点
    if (solveResult && solveResult.points) {
      solveResult.points.forEach((pt) => {
        const px = toX(parseFloat(pt.rawX ?? pt.x))
        const py = toY(parseFloat(pt.rawY ?? pt.y))
        ctx.fillStyle = '#f38ba8'
        ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill()
        ctx.font = '11px monospace'
        ctx.fillText(`(${pt.x}, ${pt.y})`, px + 8, py - 6)
      })
    }
  }
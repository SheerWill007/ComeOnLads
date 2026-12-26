/*
 * Turns a photo into a pen drawing: outlines that follow the shapes, and
 * hatching where it's dark. It runs in the browser, on the owner's computer,
 * once for each photo. See worker.ts.
 *
 * The outlines are Kang and Winnemöller's "coherent line drawing": look for
 * edges across the shape, then smooth them along it. The hatching is thousands
 * of separate strokes, each a little uneven, as a hand would make them.
 */
const INK = '58, 55, 52'

type Plane = Float32Array

/** The same photo gives the same drawing every time. */
function randomiser(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function blur(from: Plane, w: number, h: number, sigma: number): Plane {
  const reach = Math.ceil(sigma * 2.6)
  const weights = Array.from({ length: reach + 1 }, (_, i) => Math.exp((-i * i) / (2 * sigma * sigma)))
  const total = weights.reduce((sum, weight, i) => sum + weight * (i ? 2 : 1), 0)
  const across = new Float32Array(from.length)
  const out = new Float32Array(from.length)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = from[y * w + x]! * weights[0]!
      for (let i = 1; i <= reach; i++) {
        sum += (from[y * w + Math.max(0, x - i)]! + from[y * w + Math.min(w - 1, x + i)]!) * weights[i]!
      }
      across[y * w + x] = sum / total
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = across[y * w + x]! * weights[0]!
      for (let i = 1; i <= reach; i++) {
        sum += (across[Math.max(0, y - i) * w + x]! + across[Math.min(h - 1, y + i) * w + x]!) * weights[i]!
      }
      out[y * w + x] = sum / total
    }
  }
  return out
}

/** How light each spot is, stretched so that every photo uses the whole range. */
function lightness({ data, width, height }: ImageData): Plane {
  const light = new Float32Array(width * height)
  const counts = new Uint32Array(256)
  for (let i = 0; i < light.length; i++) {
    const value = data[i * 4]! * 0.299 + data[i * 4 + 1]! * 0.587 + data[i * 4 + 2]! * 0.114
    light[i] = value
    counts[value | 0]!++
  }
  const at = (share: number) => {
    let left = share * light.length
    return counts.findIndex((count) => (left -= count) <= 0)
  }
  const dark = at(0.02)
  const range = Math.max(40, at(0.97) - dark)
  for (let i = 0; i < light.length; i++) light[i] = Math.min(1, Math.max(0, (light[i]! - dark) / range))
  return light
}

/** Which way the shapes run at each spot, and how clearly. */
function directions(light: Plane, w: number, h: number, scale: number) {
  const soft = blur(light, w, h, 1.1 * scale)
  const [xx, xy, yy] = [new Float32Array(w * h), new Float32Array(w * h), new Float32Array(w * h)]
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const gx = soft[i + 1]! - soft[i - 1]! + (soft[i - w + 1]! - soft[i - w - 1]! + soft[i + w + 1]! - soft[i + w - 1]!) / 2
      const gy = soft[i + w]! - soft[i - w]! + (soft[i + w - 1]! - soft[i - w - 1]! + soft[i + w + 1]! - soft[i - w + 1]!) / 2
      xx[i] = gx * gx
      xy[i] = gx * gy
      yy[i] = gy * gy
    }
  }
  const spread = 3 * scale
  const [a, b, c] = [blur(xx, w, h, spread), blur(xy, w, h, spread), blur(yy, w, h, spread)]
  const alongX = new Float32Array(w * h)
  const alongY = new Float32Array(w * h)
  const clarity = new Float32Array(w * h)
  for (let i = 0; i < alongX.length; i++) {
    const angle = 0.5 * Math.atan2(2 * b[i]!, a[i]! - c[i]!) + Math.PI / 2
    alongX[i] = Math.cos(angle)
    alongY[i] = Math.sin(angle)
    clarity[i] = Math.hypot(a[i]! - c[i]!, 2 * b[i]!) / (a[i]! + c[i]! + 1e-4)
  }
  return { alongX, alongY, clarity }
}

/** The ink in the outlines, from 0 to 1. */
function outlines(light: Plane, flow: ReturnType<typeof directions>, w: number, h: number, scale: number): Plane {
  const { alongX, alongY } = flow
  const soft = blur(light, w, h, 0.7 * scale)
  const read = (plane: Plane, x: number, y: number) => {
    const cx = Math.min(w - 1.001, Math.max(0, x))
    const cy = Math.min(h - 1.001, Math.max(0, y))
    const [x0, y0] = [cx | 0, cy | 0]
    const [fx, fy] = [cx - x0, cy - y0]
    const i = y0 * w + x0
    return (
      (plane[i]! * (1 - fx) + plane[i + 1]! * fx) * (1 - fy) + (plane[i + w]! * (1 - fx) + plane[i + w + 1]! * fx) * fy
    )
  }

  const narrow = 1.15 * scale
  const wide = narrow * 1.6
  const reach = Math.ceil(wide * 2.4)
  const bell = (x: number, sigma: number) => Math.exp((-x * x) / (2 * sigma * sigma)) / (sigma * 2.5066)
  const across = Array.from({ length: reach * 2 + 1 }, (_, i) => bell(i - reach, narrow) - 0.988 * bell(i - reach, wide))
  const edge = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      let sum = 0
      for (let k = -reach; k <= reach; k++) sum += read(soft, x - alongY[i]! * k, y + alongX[i]! * k) * across[k + reach]!
      edge[i] = sum
    }
  }

  const steps = Math.ceil(7 * scale)
  const ink = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = edge[y * w + x]!
      let total = 1
      for (const way of [1, -1]) {
        let [px, py] = [x, y]
        let [dx, dy] = [alongX[y * w + x]! * way, alongY[y * w + x]! * way]
        for (let step = 1; step <= steps; step++) {
          px += dx
          py += dy
          if (px < 0 || py < 0 || px >= w - 1 || py >= h - 1) break
          const j = (py | 0) * w + (px | 0)
          const weight = Math.exp((-step * step) / (2 * (3.2 * scale) ** 2))
          sum += edge[j]! * weight
          total += weight
          // Directions have no front or back, so keep going the way we were.
          const turn = alongX[j]! * dx + alongY[j]! * dy < 0 ? -1 : 1
          dx = alongX[j]! * turn
          dy = alongY[j]! * turn
        }
      }
      const value = sum / total
      ink[y * w + x] = Math.min(1, Math.max(0, (0.0005 - value) / 0.011))
    }
  }
  return ink
}

/** How dark a spot has to be to fall in the darkest `share` of the drawing. */
function darkest(tone: Plane, share: number) {
  const some = tone.filter((_, i) => i % 97 === 0).sort()
  return some[Math.floor(some.length * share)]!
}

export function drawInk(photo: ImageData): OffscreenCanvas {
  const { width: w, height: h } = photo
  const scale = Math.max(w, h) / 1100
  const random = randomiser(w * 31 + h)
  const light = lightness(photo)
  const flow = directions(light, w, h, scale)
  const ink = outlines(light, flow, w, h, scale)
  const tone = blur(light, w, h, 3.2 * scale)

  // Drawings don't stop dead at the edge of the paper.
  const ragged = Array.from({ length: 64 }, random)
  const margin = Math.min(w, h) * 0.045
  const inside = (x: number, y: number) => {
    const near = Math.min(x, y, w - x, h - y)
    const at = ((x + y * 1.7) / (Math.min(w, h) * 0.05)) % 64
    const bump = ragged[at | 0]! + (ragged[((at | 0) + 1) % 64]! - ragged[at | 0]!) * (at % 1)
    return Math.min(1, Math.max(0, (near - margin * bump * 1.5) / (margin * 0.35)))
  }

  const canvas = new OffscreenCanvas(w, h)
  const pen = canvas.getContext('2d')!
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, w, h)
  pen.lineCap = 'round'

  /** One pass of strokes, wherever it's darker than `below`. */
  function hatch(gap: number, below: number, length: number, weight: number, lean: number) {
    for (let gy = 0; gy < h; gy += gap) {
      for (let gx = 0; gx < w; gx += gap) {
        let x = gx + (random() - 0.5) * gap
        let y = gy + (random() - 0.5) * gap
        if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue
        const i = (y | 0) * w + (x | 0)
        const depth = (below - tone[i]!) / below
        if (depth <= 0 || random() > 0.25 + depth * 1.1 || random() > inside(x, y)) continue

        // Mostly one slant, as a hand does it, bending with a clear shape.
        let [dx, dy] = [Math.cos(lean), Math.sin(lean)]
        const sway = flow.clarity[i]! > 0.5 ? 0.75 : 0.15
        const turn = flow.alongX[i]! * dx + flow.alongY[i]! * dy < 0 ? -1 : 1
        dx += flow.alongX[i]! * turn * sway + (random() - 0.5) * 0.22
        dy += flow.alongY[i]! * turn * sway + (random() - 0.5) * 0.22
        const size = Math.hypot(dx, dy)
        const reach = length * (0.45 + random() * 0.8) * (0.6 + depth * 0.6)
        const bend = (random() - 0.5) * 0.16

        pen.beginPath()
        pen.moveTo(x, y)
        const start = tone[i]!
        for (let done = 0; done < reach; done += 3 * scale) {
          x += (dx / size) * 3 * scale - (dy / size) * bend * done * 0.1
          y += (dy / size) * 3 * scale + (dx / size) * bend * done * 0.1
          if (x < 0 || y < 0 || x >= w || y >= h) break
          const here = tone[(y | 0) * w + (x | 0)]!
          if (here > below * 1.12 || here - start > 0.14) break
          pen.lineTo(x, y)
        }
        pen.lineWidth = weight * scale * (0.6 + random() * 0.7)
        pen.strokeStyle = `rgba(${INK}, ${0.72 + random() * 0.28})`
        pen.stroke()
      }
    }
  }
  // Mostly paper: even a dark photo gets only so much shading, and little black.
  hatch(8 * scale, Math.min(0.4, darkest(tone, 0.3)), 26 * scale, 0.95, -1.02)
  hatch(5.4 * scale, Math.min(0.22, darkest(tone, 0.12)), 22 * scale, 1.3, -0.9)
  hatch(3.3 * scale, Math.min(0.1, darkest(tone, 0.035)), 14 * scale, 2.2, -1.1)

  const lines = new ImageData(w, h)
  const [r, g, b] = INK.split(',').map(Number) as [number, number, number]
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      lines.data[i * 4] = r
      lines.data[i * 4 + 1] = g
      lines.data[i * 4 + 2] = b
      lines.data[i * 4 + 3] = ink[i]! * inside(x, y) * 255
    }
  }
  const outline = new OffscreenCanvas(w, h)
  outline.getContext('2d')!.putImageData(lines, 0, 0)
  pen.drawImage(outline, 0, 0)
  return canvas
}

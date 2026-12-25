import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
} from 'three'

/*
 * A three-masted ship, built from scratch. The bow points along +x, the yards
 * run along z, and y = 0 is the waterline.
 */

const LENGTH = 9
const wood = new MeshLambertMaterial({ color: '#4a2e1b' })
const canvas = new MeshLambertMaterial({
  color: '#e9d9b4',
  emissive: '#6b4a22',
  emissiveIntensity: 0.55,
  side: DoubleSide,
})

const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Half the width of the hull, and the height of its rail, from stern (0) to bow (1). */
const beam = (u: number) =>
  1.12 *
  (u < 0.55
    ? mix(0.7, 1, Math.sin((u / 0.55) * (Math.PI / 2)))
    : Math.cos(((u - 0.55) / 0.45) * (Math.PI / 2)) ** 0.7)
const rail = (u: number) => 1.05 + 1.05 * (1 - u) ** 3 + 0.5 * u ** 4
const along = (u: number, y: number) => (u - 0.5) * LENGTH + Math.max(0, y) * 0.75 * u ** 6

function hull() {
  const rows = 110
  const ribs = 28
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const black = new Color('#17110d')
  const ochre = new Color('#c79a55')
  const copper = new Color('#5e3320')

  for (let i = 0; i <= rows; i++) {
    const u = i / rows
    const keel = -1.1 + 0.95 * u ** 8
    for (let j = 0; j <= ribs; j++) {
      const angle = (Math.PI * j) / ribs
      const y = mix(rail(u), keel, Math.sin(angle) ** 0.55)
      const x = along(u, y)
      positions.push(x, y, -Math.cos(angle) * beam(u))

      // Black sides, a painted band, and gun ports cut into it.
      const height = y / rail(u)
      const inBand = height > 0.5 && height < 0.82
      const port = Math.abs(((x * 1.5 + 100) % 1) - 0.5) < 0.2 && height > 0.56 && height < 0.76
      const color = y < 0.08 ? copper : inBand && !port ? ochre : black
      colors.push(color.r, color.g, color.b)

      if (i < rows && j < ribs) {
        const a = i * (ribs + 1) + j
        const b = a + ribs + 1
        indices.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }

  // Close the stern.
  const centre = positions.length / 3
  positions.push(along(0, 0), 0.9, 0)
  colors.push(ochre.r, ochre.g, ochre.b)
  for (let j = 0; j < ribs; j++) indices.push(centre, j + 1, j)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new Mesh(geometry, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }))
}

function deck() {
  const positions: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= 40; i++) {
    const u = i / 40
    const y = rail(u) - 0.16
    positions.push(along(u, y), y, -beam(u) * 0.98, along(u, y), y, beam(u) * 0.98)
    if (i < 40) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new Mesh(geometry, new MeshLambertMaterial({ color: '#8a6540', side: DoubleSide }))
}

/** A spar between two points, thicker at the first. */
function spar(from: number[], to: number[], thick: number, thin = thick * 0.6) {
  const [ax, ay, az] = from as [number, number, number]
  const [bx, by, bz] = to as [number, number, number]
  const length = Math.hypot(bx - ax, by - ay, bz - az)
  const mesh = new Mesh(new CylinderGeometry(thin, thick, length, 7), wood)
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2)
  mesh.lookAt(bx, by, bz)
  mesh.rotateX(Math.PI / 2)
  return mesh
}

/** A square sail hanging from its yard, so furling it is just scaling it up to the yard. */
function squareSail(top: number, bottom: number, height: number) {
  const geometry = new PlaneGeometry(1, 1, 12, 10)
  const position = geometry.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i) + 0.5
    const down = 0.5 - position.getY(i)
    const belly = Math.sin(Math.PI * across) ** 0.8 * Math.sin(Math.PI * (0.12 + 0.74 * down))
    const foot = Math.sin(Math.PI * across) * 0.14 * down
    position.setXYZ(
      i,
      belly * height * 0.34,
      -(down * height) + foot,
      (across - 0.5) * mix(top, bottom, down),
    )
  }
  geometry.computeVertexNormals()
  return new Mesh(geometry, canvas)
}

/** A triangular or four-cornered sail set along the length of the ship. */
function staySail(corners: number[][], belly: number) {
  const [a, b, c, d] = corners as [number[], number[], number[], number[]]
  const geometry = new PlaneGeometry(1, 1, 8, 8)
  const position = geometry.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const s = position.getX(i) + 0.5
    const t = position.getY(i) + 0.5
    const at = (axis: number) =>
      mix(mix(a[axis]!, b[axis]!, s), mix(d[axis]!, c[axis]!, s), t)
    position.setXYZ(i, at(0), at(1), at(2) + belly * Math.sin(Math.PI * s) * Math.sin(Math.PI * t))
  }
  geometry.computeVertexNormals()
  return new Mesh(geometry, canvas)
}

export function buildShip() {
  const ship = new Group()
  ship.add(hull(), deck())

  const lines: number[] = []
  const rope = (from: number[], to: number[]) => lines.push(...from, ...to)

  const masts = [
    { x: 2.35, foot: 1, height: 7.2, spread: 3.5 },
    { x: -0.25, foot: 1, height: 8.1, spread: 3.9 },
    { x: -2.85, foot: 1.3, height: 6.5, spread: 2.9 },
  ]
  // [how far up the mast, how far down it hangs, width] for each square sail.
  const plan = [
    { at: 0.42, drop: 0.29, width: 1 },
    { at: 0.68, drop: 0.24, width: 0.86 },
    { at: 0.86, drop: 0.16, width: 0.66 },
    { at: 0.985, drop: 0.11, width: 0.48 },
  ]
  const square: Mesh[][] = []

  for (const { x, foot, height, spread } of masts) {
    ship.add(spar([x, foot - 0.4, 0], [x - 0.15, height, 0], 0.1, 0.035))
    for (const side of [-1, 1]) {
      for (const reach of [-0.75, -0.4, 0]) {
        rope([x - 0.08, height * 0.66, 0], [x + reach, rail((x + reach) / LENGTH + 0.5), side])
        rope([x - 0.12, height * 0.9, 0], [x + reach * 1.2, rail(0.5), side * 0.95])
      }
    }

    const yards = new Group()
    yards.position.set(x + 0.08, 0, 0)
    yards.rotation.y = 0.42
    square.push(
      plan.map(({ at, drop, width }, level) => {
        const wide = spread * width
        const y = height * at
        yards.add(spar([0, y, -wide / 2], [0, y, wide / 2], 0.045, 0.045))
        const sail = squareSail(wide * 0.9, spread * (plan[level - 1]?.width ?? 1.02) * 0.92, height * drop)
        sail.position.set(0.05, y - 0.03, 0)
        yards.add(sail)
        return sail
      }),
    )
    ship.add(yards)
  }

  // Bowsprit, the headsails on it, and the spanker over the stern.
  const nose = [6.9, 2.75, 0]
  ship.add(spar([4.1, 1.45, 0], nose, 0.09, 0.03))
  const foreTop = [2.2, 6.6, 0]
  const heads = [
    staySail([[6.7, 2.7, 0], [2.6, 2.1, 0.4], foreTop, foreTop], 0.45),
    staySail([[5.7, 2.35, 0], [2.6, 1.8, 0.4], [2.25, 5, 0], [2.25, 5, 0]], 0.4),
  ]
  const spanker = staySail([[-3, 1.9, 0], [-5.4, 2.35, 0.3], [-4.7, 4.6, 0.2], [-3, 3.9, 0]], 0.35)
  ship.add(...heads, spanker)
  ship.add(spar([-3, 1.85, 0], [-5.5, 2.3, 0.3], 0.05), spar([-3, 3.9, 0], [-4.8, 4.7, 0.2], 0.045))

  rope(foreTop, nose)
  rope([2.2, 7.1, 0], nose)
  rope([-0.35, 7.8, 0], [2.3, 5.2, 0])
  rope([-2.95, 6.3, 0], [-0.25, 4.6, 0])
  rope([-2.95, 6.3, 0], [-4.5, 2, 0])
  const rigging = new BufferGeometry()
  rigging.setAttribute('position', new BufferAttribute(new Float32Array(lines), 3))
  ship.add(new LineSegments(rigging, new LineBasicMaterial({ color: '#2b1c12' })))

  const pennant = new Mesh(
    new PlaneGeometry(1.9, 0.3, 14, 1),
    new MeshLambertMaterial({ color: '#8e1c1c', emissive: '#4a0b0b', side: DoubleSide }),
  )
  pennant.position.set(-0.4, 8.2, 0)
  ship.add(pennant)

  // The order a crew would set them in: topsails first, the royals last.
  const [fore, main, mizzen] = square as [Mesh[], Mesh[], Mesh[]]
  const order = [
    main[1], fore[1], mizzen[1], heads[0], main[0], fore[0], spanker, heads[1],
    main[2], fore[2], mizzen[0], mizzen[2], main[3], fore[3], mizzen[3],
  ] as Mesh[]
  const squares = new Set(square.flat())
  const set = order.map(() => 1)

  return {
    ship,
    /** Moves the sails and the pennant along. `done` runs from 0 to 1. */
    update(time: number, done: number, step: number) {
      const wanted = 5 + done * (order.length - 5)
      order.forEach((sail, index) => {
        const target = Math.min(1, Math.max(0, wanted - index))
        set[index]! += (target - set[index]!) * step
        const amount = Math.max(0.07, set[index]!)
        if (squares.has(sail)) sail.scale.set(mix(0.25, 1, amount), amount, 1)
        else sail.visible = amount > 0.5
      })

      const cloth = pennant.geometry.getAttribute('position')
      for (let i = 0; i < cloth.count; i++) {
        const s = (i % 15) / 14
        cloth.setX(i, -s * 1.9)
        cloth.setY(i, (i < 15 ? 0.15 : -0.15) * (1 - s * 0.85) + Math.sin(s * 7 - time * 6) * 0.13 * s)
      }
      cloth.needsUpdate = true
    },
  }
}

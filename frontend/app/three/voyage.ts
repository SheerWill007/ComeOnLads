import {
  BackSide,
  Color,
  DirectionalLight,
  HalfFloatType,
  HemisphereLight,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { buildShip } from './ship'

/*
 * A tall ship at sea, rendered small and then repainted with brushstrokes.
 * It runs at a hand-painted film's pace, not the screen's, which suits the look
 * and leaves the scrolling smooth.
 */
const FRAMES_PER_SECOND = 14
/** Widths to paint at. It drops to a smaller one if the screen can't keep up. */
const CANVASES = [820, 640, 500]

/** Each wave: direction x, direction z, height, length, speed. */
const WAVES = [
  [0.94, 0.34, 0.34, 15, 1.5],
  [0.7, -0.71, 0.2, 9, 1.35],
  [-0.35, 0.94, 0.13, 5.6, 1.2],
  [0.98, -0.2, 0.08, 3.1, 1.15],
] as const

const swell = (x: number, z: number, time: number) =>
  WAVES.reduce((height, [dx, dz, size, length, speed]) => {
    const phase = ((dx * x + dz * z) * Math.PI * 2) / length - time * speed
    return height + size * (2 * (0.5 + 0.5 * Math.sin(phase)) ** 1.6 - 1)
  }, 0)

const NOISE = /* glsl */ `
  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float sum = 0., size = .5;
    for (int i = 0; i < 3; i++) { sum += size * noise(p); p = p * 2.13 + 17.; size *= .5; }
    return sum * 1.1;
  }
`

const SWELL = /* glsl */ `
  float swell(vec2 p) {
    float height = 0., phase;
    ${WAVES.map(
      ([dx, dz, size, length, speed]) => /* glsl */ `
    phase = dot(vec2(${dx.toFixed(3)}, ${dz.toFixed(3)}), p) * ${((Math.PI * 2) / length).toFixed(5)} - time * ${speed.toFixed(3)};
    height += ${size.toFixed(3)} * (2. * pow(.5 + .5 * sin(phase), 1.6) - 1.);`,
    ).join('')}
    return height;
  }
`

const SKY = /* glsl */ `
  uniform vec3 zenith, haze, glow, sun;
  vec3 sky(vec3 dir) {
    float up = max(dir.y, 0.);
    vec3 color = mix(haze, zenith, smoothstep(0., .42, up));
    float near = max(dot(dir, sun), 0.);
    color = mix(color, glow, pow(near, 5.) * .8 * (1. - smoothstep(.1, .55, up)));
    return color + glow * pow(near, 90.) * .5;
  }
`

export function createVoyage(canvas: HTMLCanvasElement) {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, powerPreference: 'low-power' })
  } catch {
    return null // No WebGL here: the painted backdrop behind the canvas stays.
  }

  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 200)
  const time = { value: 0 }
  const shared = {
    time,
    zenith: { value: new Color('#26474f') },
    haze: { value: new Color('#a9b7a4') },
    glow: { value: new Color('#f3c88c') },
    sun: { value: new Vector3(0.36, 0.13, -0.92).normalize() },
  }

  const heavens = new Mesh(
    new SphereGeometry(120, 32, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: shared,
      vertexShader: /* glsl */ `
        varying vec3 dir;
        void main() {
          dir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform float time;
        varying vec3 dir;
        ${NOISE} ${SKY}
        void main() {
          vec3 d = normalize(dir);
          vec3 color = sky(d);
          vec2 p = d.xz / (d.y + .16) * .62 + vec2(time * .006, 0.);
          float body = fbm(p * 1.5 + fbm(p * 2.2) * .9);
          float cover = smoothstep(.4, .74, body) * smoothstep(.015, .14, d.y);
          float lit = smoothstep(.35, .85, fbm(p * 1.5 + sun.xz * .32 + 3.)) ;
          float toSun = pow(max(dot(d, sun), 0.), 3.);
          vec3 cloud = mix(zenith * .8, haze * 1.12, lit);
          cloud = mix(cloud, glow * 1.12, toSun * .75 + lit * .16);
          gl_FragColor = vec4(mix(color, cloud, cover * .92), 1.);
        }`,
    }),
  )

  const water = new PlaneGeometry(130, 150, 240, 260).rotateX(-Math.PI / 2).translate(0, 0, -26)
  const hullAt = { value: new Vector3() } // x, z and heading of the ship
  const reach = { value: 26 } // how far the painter stands from the ship
  const sea = new Mesh(
    water,
    new ShaderMaterial({
      uniforms: {
        ...shared,
        hullAt,
        reach,
        deep: { value: new Color('#08272b') },
        shallow: { value: new Color('#2f7a72') },
        foam: { value: new Color('#e6e6d2') },
      },
      vertexShader: /* glsl */ `
        uniform float time;
        varying vec3 world;
        ${SWELL}
        void main() {
          world = position;
          world.y += swell(position.xz);
          gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform float time, reach;
        uniform vec3 deep, shallow, foam, hullAt;
        varying vec3 world;
        ${NOISE} ${SWELL} ${SKY}
        void main() {
          vec2 p = world.xz;
          float e = .12;
          float chop = fbm(p * 1.4 + vec2(time * .35, time * .12));
          float h = swell(p);
          float hx = swell(p + vec2(e, 0.)) + .16 * fbm((p + vec2(e, 0.)) * 1.4 + vec2(time * .35, time * .12));
          float hz = swell(p + vec2(0., e)) + .16 * fbm((p + vec2(0., e)) * 1.4 + vec2(time * .35, time * .12));
          float here = h + .16 * chop;
          vec3 normal = normalize(vec3(here - hx, e, here - hz));
          vec3 view = normalize(cameraPosition - world);

          float rise = smoothstep(-.6, .75, h);
          vec3 color = mix(deep, shallow, rise * .75 + chop * .22);
          float edge = pow(1. - max(dot(normal, view), 0.), 4.);
          vec3 bounce = reflect(-view, normal);
          color = mix(color, sky(vec3(bounce.x, abs(bounce.y), bounce.z)), edge * .62);
          color += glow * pow(max(dot(bounce, sun), 0.), 42.) * .9;

          float crest = smoothstep(.5, .86, h + chop * .36) * smoothstep(.42, .7, fbm(p * 2.6 - time * .22));
          // White water along the hull, and the wake trailing behind it.
          vec2 q = p - hullAt.xy;
          float c = cos(hullAt.z), s = sin(hullAt.z);
          q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
          float side = 1.1 + max(0., -q.x - 3.) * .2;
          float wash = smoothstep(side + .9, side - .2, abs(q.y)) * smoothstep(5.4, 4.2, q.x) * smoothstep(-17., -4., q.x);
          crest = max(crest, wash * smoothstep(.34, .62, fbm(p * 3.1 - vec2(time * .5, 0.))));
          float close = smoothstep(reach * .4, reach * .85, length(world - cameraPosition));
          color = mix(color, foam, clamp(crest, 0., 1.) * mix(.3, .84, close));

          float far = smoothstep(reach, reach + 54., length(world - cameraPosition));
          gl_FragColor = vec4(mix(color, haze * .86, far * .85), 1.);
        }`,
    }),
  )

  const { ship, update } = buildShip()
  const sunlight = new DirectionalLight('#ffd9a0', 2.6)
  sunlight.position.set(6, 7, 3)
  const front = new DirectionalLight('#cfe0d8', 1.1)
  front.position.set(-7, 5, 10)
  scene.add(heavens, sea, ship, sunlight, front, new HemisphereLight('#c8d6cf', '#17322f', 1.1))

  // The brush: every point takes the colour of its calmest neighbouring patch,
  // and the patches lie along the shapes, the way a painter pulls the paint.
  const picture = new WebGLRenderTarget(1, 1, { samples: 2, type: HalfFloatType })
  const texel = { value: new Vector2() }
  const easel = new Scene()
  easel.add(
    new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: { picture: { value: picture.texture }, texel, time },
        vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: /* glsl */ `
          uniform sampler2D picture;
          uniform vec2 texel;
          uniform float time;
          varying vec2 at;
          ${NOISE}
          vec3 tone(vec3 c) { return c / (c + .62) * 1.42; }
          vec3 read(vec2 p) { return tone(textureLod(picture, p, 0.).rgb); }
          float light(vec2 p) { return dot(read(p), vec3(.3, .59, .11)); }
          void main() {
            vec2 uv = at + (vec2(noise(at * 90.), noise(at * 90. + 40.)) - .5) * texel * 5.;
            vec2 t = texel * 2.6;
            vec2 slope = vec2(light(uv + vec2(t.x, 0.)) - light(uv - vec2(t.x, 0.)),
                              light(uv + vec2(0., t.y)) - light(uv - vec2(0., t.y)));
            float turn = length(slope) > .015
              ? atan(slope.y, slope.x) + 1.5708
              : noise(at * 7.) * 2.4;
            mat2 brush = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));

            vec3 best = vec3(0.);
            float total = 0.;
            for (int k = 0; k < 4; k++) {
              vec2 corner = vec2(k == 0 || k == 3 ? -1. : 1., k < 2 ? -1. : 1.);
              vec3 sum = vec3(0.), squares = vec3(0.);
              for (int j = 0; j < 3; j++) for (int i = 0; i < 5; i++) {
                vec3 c = read(uv + brush * (vec2(float(i) * 1.45, float(j) * 1.1) * corner) * texel);
                sum += c; squares += c * c;
              }
              sum /= 15.;
              vec3 spread = abs(squares / 15. - sum * sum);
              float restless = spread.r + spread.g + spread.b;
              // The calmest patch wins, but softly, so edges stay whole.
              float weight = 1. / (1e-5 + pow(restless, 2.5));
              best += sum * weight; total += weight;
            }

            best /= total;

            // Ridges of paint, varnish that has yellowed a little, and darker corners.
            float ridge = noise(brush * at * vec2(260., 70.)) - .5;
            best *= 1. + ridge * .09;
            best = mix(best, best * vec3(1.05, 1., .86), .6);
            best *= 1. - .5 * smoothstep(.45, 1., length(at - .5) * 1.35);
            gl_FragColor = vec4(pow(clamp(best, 0., 1.), vec3(1. / 2.1)), 1.);
          }`,
      }),
    ),
  )
  const viewer = new OrthographicCamera(-1, 1, 1, -1, 0, 1)

  let done = 0
  let anchor = 0
  let canvasSize = 0
  function resize() {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    const aspect = clientWidth / clientHeight
    const width = Math.round(CANVASES[canvasSize]! * (aspect > 1 ? 1 : 0.62))
    const height = Math.round(width / aspect)
    renderer.setSize(width, height, false)
    picture.setSize(width, height)
    texel.value.set(1 / width, 1 / height)

    // Tall screens step back far enough to fit the ship, and look lower.
    const tall = aspect < 1.15
    const distance = tall ? 11.6 / (2 * Math.tan((16 * Math.PI) / 180) * aspect) : 26
    reach.value = distance
    anchor = tall ? 0.3 : 0.5
    camera.aspect = aspect
    camera.position.set(0, tall ? 4 : 2.6, distance)
    camera.lookAt(0, tall ? 0.6 : 1.55, 0)
    camera.updateProjectionMatrix()
  }

  function paint(step = 0.09) {
    const now = time.value
    const heading = Math.PI + 0.5
    const [x, z] = [anchor, -1]
    const half = 2.6
    const bow = swell(x - half, z, now)
    const stern = swell(x + half, z, now)
    const near = swell(x, z + 1, now)
    const far = swell(x, z - 1, now)
    ship.position.set(x, ((bow + stern) / 2) * 0.7 - 0.42, z)
    ship.rotation.set((near - far) * 0.12 - 0.05, heading, (bow - stern) * 0.07, 'YXZ')
    hullAt.value.set(x, z, heading)
    update(now, done, step)

    renderer.setRenderTarget(picture)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(easel, viewer)
  }

  let request = 0
  let last = 0
  let frames = 0
  let since = 0
  function loop(now: number) {
    request = requestAnimationFrame(loop)

    // Every second and a half, check the page is still smooth.
    if (!since) since = now
    frames++
    if (now - since > 1500) {
      const smooth = (frames * 1000) / (now - since) > 46
      if (!smooth && canvasSize < CANVASES.length - 1) {
        canvasSize++
        resize()
      }
      frames = 0
      since = now
    }

    if (now - last < 1000 / FRAMES_PER_SECOND) return
    // After a pause, carry on from where it stopped instead of jumping.
    time.value += Math.min((now - last) / 1000, 0.15)
    last = now
    paint()
  }

  const resizer = new ResizeObserver(() => {
    resize()
    paint(request ? 0.09 : 1)
  })
  time.value = 4
  resize()
  resizer.observe(canvas)

  return {
    /** How much of the list is sorted, from 0 to 1. She sets more sail to match. */
    setDone(value: number) {
      done = value
      if (!request) paint(1)
    },
    play() {
      if (!request) request = requestAnimationFrame(loop)
    },
    pause() {
      cancelAnimationFrame(request)
      request = frames = since = 0
    },
    dispose() {
      this.pause()
      resizer.disconnect()
      for (const root of [scene, easel]) {
        root.traverse((object) => {
          if (!('geometry' in object)) return
          const mesh = object as Mesh
          mesh.geometry.dispose()
          for (const material of [mesh.material].flat()) material.dispose()
        })
      }
      picture.dispose()
      renderer.dispose()
    },
  }
}

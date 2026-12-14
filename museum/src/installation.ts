import {
  AmbientLight,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three'
import { halls } from './architecture'
import { bay, distance, lintel } from './plan'
import { reduced } from './ui'

// All measurements use the gallery's 200 units per metre.
const hues = ['#f03748', '#047fb9', '#00bc84', '#a16bff', '#ff8126']
const plane = new PlaneGeometry()
function texture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}
function decal(
  parent: Group,
  map: CanvasTexture,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  opacity = 1,
) {
  const mesh = new Mesh(plane, new MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity }))
  mesh.position.set(x, y, z)
  mesh.scale.set(w, h, 1)
  parent.add(mesh)
  return mesh
}
function pigment(color: string, seed: number) {
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  return texture(512, 768, (c) => {
    c.translate(256, 315)
    const blot = (x: number, y: number, size: number, ink: string) => {
      c.save()
      c.translate(x, y)
      c.scale(size, size)
      c.rotate(-0.52)
      const g = c.createLinearGradient(-100, -130, 120, 150)
      g.addColorStop(0, '#' + new Color(ink).lerp(new Color('white'), 0.32).getHexString())
      g.addColorStop(0.42, ink)
      g.addColorStop(1, '#' + new Color(ink).multiplyScalar(0.43).getHexString())
      c.fillStyle = g
      c.beginPath()
      for (let j = 0; j < 150; j++) {
        const angle = (j * Math.PI) / 75,
          r = 0.7 + rand() * 0.33 + (rand() > 0.87 ? rand() * 1.16 : 0)
        const px = Math.cos(angle) * 87 * r,
          py = Math.sin(angle) * 139 * r
        c.quadraticCurveTo(px, py, px * 0.82, py * 0.84)
      }
      c.closePath()
      c.fill()
      for (let j = 0; j < 330; j++) {
        const angle = rand() * 6.283,
          reach = rand() ** 0.7
        const px = 161 * Math.cos(angle) * reach,
          py = 278 * Math.sin(angle) * reach
        c.beginPath()
        c.ellipse(px, py, 1 + rand() ** 5 * 10, 1 + rand() ** 4 * 12, angle, 0, 6.284)
        c.fill()
      }
      c.restore()
    }
    blot(-43, 75, 0.79, '#ffbb39')
    blot(25, -25, 1, color)
    blot(-35, -90, 0.42, '#fff4cf')
  })
}
function trail(color: string) {
  return texture(512, 768, (c) => {
    c.fillStyle = color
    for (let j = 0; j < 6; j++) {
      c.save()
      c.translate(240 + Math.sin(j * 2) * 53, 680 - j * 113)
      c.rotate(0.29 + (j % 2 ? 0.13 : -0.17))
      c.scale(j % 2 ? -1 : 1, 1)
      c.globalAlpha = 0.86 - j * 0.1
      for (let k = 0; k < 11; k++) {
        const y = k * 8 - 48
        if (k === 7) continue
        const w = k < 7 ? 22 * Math.sqrt(1 - ((k - 3) / 4) ** 2) : 15
        for (const d of [-1, 1]) {
          c.beginPath()
          c.moveTo(0, y)
          c.lineTo(w * d, y - 5)
          c.lineTo(w * d, y)
          c.lineTo(0, y + 5)
          c.fill()
        }
      }
      c.restore()
    }
  })
}
function supplies(parent: Group, color: string, x: number, z: number, scale: number, shadow: CanvasTexture) {
  const group = new Group()
  parent.add(group)
  group.position.set(x, 0, z)
  group.scale.setScalar(scale)
  const mat = (color: string, shine = 35) =>
    new MeshPhongMaterial({ color, shininess: shine, specular: 0x777777 })
  const steel = mat('#a99e8d', 70),
    paint = mat(color, 55),
    dark = mat('#251d19')
  function pail(x: number, z: number, size: number, ink: typeof paint) {
    const p = new Group()
    group.add(p)
    p.position.set(x, 0, z)
    p.scale.setScalar(size)
    decal(p, shadow, 180, 154, 9, 0.8, 0, 0.94).rotation.x = -Math.PI / 2
    function tube(rt: number, rb: number, h: number, y: number, m: typeof paint, root = p) {
      const obj = new Mesh(new CylinderGeometry(rt, rb, h, 36), m)
      obj.position.y = y
      root.add(obj)
      return obj
    }
    tube(35, 30, 69, 35, steel)
    tube(34.6, 31, 47, 33, mat('#28232a'))
    tube(34, 33.6, 6, 44, ink)
    tube(34, 34, 2, 70, dark)
    tube(32, 32, 1, 71, ink)
    for (const y of [4, 72]) {
      const rim = new Mesh(new TorusGeometry(y === 4 ? 30 : 35, 2, 8, 48), steel)
      rim.rotation.x = Math.PI / 2
      rim.position.y = y
      p.add(rim)
    }
    const handle = new Mesh(new TorusGeometry(36, 1, 8, 32, Math.PI), steel)
    handle.position.y = 57
    handle.rotation.x = 2.28
    p.add(handle)
    for (let i = 0; i < 4; i++) {
      const drop = new Mesh(new SphereGeometry(1, 12, 10), ink)
      drop.scale.set(3, 6 + i * 3, 2)
      drop.position.set(35 * Math.sin(i * 0.27), 69 - i * 2, 35 * Math.cos(i * 0.27))
      p.add(drop)
    }
    if (size < 1) return
    for (let i = 0; i < 4; i++) {
      const brush = new Group()
      p.add(brush)
      brush.position.set(i * 9 - 14, 66, 8 - i * 5)
      brush.rotation.z = 0.48 - i * 0.31
      brush.rotation.x = 0.15 - i * 0.1
      const h = [87, 110, 73, 95][i]
      tube(4, 2, h, h / 2, mat(i % 2 ? '#a35623' : '#342029'), brush)
      tube(7, 4, 22, h + 10, steel, brush)
      tube(7, 7, 2, h + 16, dark, brush)
      tube(5, 7, 21, h + 31, mat('#cd975d'), brush)
      tube(4, 5.5, 9, h + 44, i % 2 ? ink : mat('#ffb327'), brush)
    }
  }
  pail(0, 0, 1, paint)
  pail(49, 24, 0.61, mat('#ffb327'))
}
export function installation(gl: WebGL2RenderingContext, wake: () => void) {
  const renderer = new WebGLRenderer({ context: gl, canvas: gl.canvas as HTMLCanvasElement })
  renderer.autoClear = false
  const camera = new PerspectiveCamera()
  camera.matrixAutoUpdate = false
  const logo = new Image()
  logo.src = '/studio/4ever-yung-logo-transparent.png'
  const font = new FontFace('Allura', 'url(/museum/Allura-Regular.ttf)')
  const variants: Group[][] = []
  function lettering(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const m = texture(w, h, () => {})
    logo.decode().then(() => {
      draw(m.image.getContext('2d')!)
      m.needsUpdate = true
      wake()
    })
    return m
  }
  const emblem = (crop: boolean, glow: boolean) =>
    lettering(768, crop ? 210 : 512, (c) => {
      c.drawImage(logo, 0, crop ? -276 : 0, 768, 512)
      c.globalCompositeOperation = 'source-in'
      c.fillStyle = glow ? '#ffc166' : '#fff5cd'
      c.fillRect(0, 0, 768, 512)
      if (glow) {
        c.globalCompositeOperation = 'source-over'
        c.filter = 'blur(23px)'
        c.drawImage(c.canvas, 0, 0)
        c.filter = 'none'
      }
    })
  const full = emblem(false, false),
    light = emblem(false, true),
    word = emblem(true, false),
    halo = emblem(true, true)
  const autograph = texture(768, 160, () => {})
  font.load().then((f) => {
    document.fonts.add(f)
    const c = autograph.image.getContext('2d')!
    c.font = '100px Allura'
    c.textAlign = 'center'
    c.fillStyle = '#ffedbf'
    c.fillText('Percy Mathebula', 384, 106, 740)
    autograph.needsUpdate = true
    wake()
  })
  const shadow = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#100704')
    g.addColorStop(0.45, '#100704a0')
    g.addColorStop(1, '#10070400')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const drips: { mesh: Mesh; y: number; h: number }[][] = []
  const scenes = halls.map(({ L, R, H, mounts }, i) => {
    const scene = new Scene(),
      sun = new DirectionalLight('#fff0d2', 2.4)
    sun.position.set(-4, 8, 5)
    scene.add(sun, new AmbientLight('#ffe9dd', 1.14))
    const front = new Group(),
      side = new Group()
    scene.add(front, side)
    front.position.z = -distance
    side.rotation.y = -Math.PI / 2
    side.position.x = R
    const hue = hues[i],
      splash = pigment(hue, 912 + i * 732),
      drops = (drips[i] = [] as (typeof drips)[number])
    const stream = texture(32, 512, (c) => {
      const g = c.createLinearGradient(5, 0, 27, 0)
      g.addColorStop(0, '#0005')
      g.addColorStop(0.22, '#fff7')
      g.addColorStop(0.5, '#fff0')
      g.addColorStop(1, '#0006')
      c.beginPath()
      c.moveTo(6, 0)
      c.bezierCurveTo(15, 155, 13, 452, 4, 485)
      c.bezierCurveTo(-2, 522, 34, 522, 28, 485)
      c.bezierCurveTo(19, 452, 19, 155, 26, 0)
      c.fillStyle = hue
      c.fill()
      c.fillStyle = g
      c.fill()
    })
    function spill(root: Group, x: number, y: number, w: number) {
      decal(root, splash, w, w * 1.5, x, y, 1, 0.92).rotation.z = Math.sin(x) * 0.45
      for (let j = 0; j < 6; j++) {
        const mesh = decal(root, stream, 3 + (j % 3) * 2, 1, x + w * (j - 2.5) * 0.046, y, 1.3)
        drops.push({ mesh, y: y + w * 0.09, h: w * (0.34 + ((j * 13 + i) % 7) * 0.083) })
      }
    }
    function sign(root: Group, x: number, y: number, w: number, small = false, depth = 3) {
      const h = w * (small ? 0.273 : 2 / 3),
        face = small ? word : full
      decal(root, small ? halo : light, w * 1.07, h * 1.07, x, y, depth, 0.85)
      for (let j = 1; j <= 4; j++) {
        const layer = decal(root, face, w, h, x, y - 4 + j, depth + j)
        if (j < 4) layer.material.color.set(j === 3 ? '#ce9046' : '#653919')
      }
    }
    const dir = i === 1 || i === 2 ? -1 : 1
    const end = dir < 0 ? L : R,
      edge = mounts[0].center.x + (dir * mounts[0].width) / 2
    const x = (end + edge) / 2,
      w = Math.min(226, Math.abs(end - edge) * 0.84)
    const wide = new Group(),
      narrow = new Group()
    front.add(wide, narrow)
    variants.push([wide, narrow])
    spill(wide, x, 357, w * 1.23)
    sign(wide, x, 377, w * 0.88)
    const m0 = mounts[0],
      top0 = m0.center.y + m0.height / 2
    const size = Math.min(209, (H - top0) * 2.78)
    sign(narrow, m0.center.x, top0 + (H - top0) * 0.51, size, true)
    for (const d of [-1, 1]) spill(narrow, m0.center.x + d * (m0.width / 2 + 67), d === dir ? 350 : 230, 157)
    supplies(narrow, hue, 111, 479, 0.75, shadow)
    decal(
      narrow,
      autograph,
      186,
      39,
      m0.center.x + dir * (m0.width / 2 + 76),
      dir === 1 ? 249 : 133,
      7,
    ).scale.x = 125
    const echo = decal(narrow, word, 215, 95, -80, 1.5, 470, 0.29)
    echo.rotation.x = Math.PI / 2
    echo.material.side = 2

    decal(wide, autograph, w * 1.08, w * 0.225, x, 377 - w * 0.43, 9)
    const reflection = decal(wide, full, w * 0.97, 210, x - 80, 1.2, 166, 0.37)
    reflection.rotation.x = Math.PI / 2
    reflection.material.side = 2
    const print = decal(front, trail(hue), 380, 510, x * 0.4, 1, 240, 0.96)
    print.rotation.x = -Math.PI / 2
    print.rotation.z = -dir * 0.46
    supplies(wide, hue, x - 40, 118, 0.86, shadow)
    for (const [slot, z] of [
      [1, -820],
      [2, 0],
    ]) {
      const m = mounts[slot],
        top = m.center.y + m.height / 2
      sign(side, z, top + (H - top) * 0.49, Math.min(172, (H - top) * 2.6), true)
      const offset = ((m.width / 2 + 320) / 2) * (slot === 1 ? -1 : 1)
      spill(side, z + offset, slot === 1 ? 270 : 370, Math.min(208, (315 - m.width / 2) * 1.12))
      decal(side, autograph, 194, 40, z, Math.max(31, m.center.y - m.height / 2 - 40), 4)
    }
    sign(side, bay, lintel + 26, 134, true, 19)
    supplies(side, hue, 241, 110, 0.73, shadow)
    const track = decal(side, trail(hue), 305, 497, 530, 1, 311, 0.6)
    track.rotation.x = -Math.PI / 2
    track.rotation.z = -0.62
    return scene
  })
  let timer = 0
  return (i: number, view: Matrix4, world: Matrix4) => {
    const portrait = gl.drawingBufferWidth / gl.drawingBufferHeight < 0.91
    variants[i][0].visible = !portrait
    variants[i][1].visible = portrait
    const time = performance.now() / 1000
    drips[i].forEach(({ mesh, h, y }, j) => {
      const t = reduced.matches ? 0.8 : (time / (7 + (j % 5)) + j * 0.381) % 1
      const len = h * (0.14 + 0.86 * t * t)
      mesh.scale.y = len
      mesh.position.y = y - len / 2
      ;(mesh.material as MeshBasicMaterial).opacity = Math.min(1, (1 - t) * 10)
    })
    if (!timer && !reduced.matches && !document.querySelector('.at-desk:not(.crossing)'))
      timer = window.setTimeout(
        () => {
          timer = 0
          wake()
        },
        document.querySelector('dialog[open]') ? 700 : 66,
      )
    camera.matrix.copy(world)
    camera.updateMatrixWorld(true)
    camera.projectionMatrix.multiplyMatrices(view, world)
    renderer.resetState()
    renderer.setViewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    renderer.render(scenes[i], camera)
    renderer.resetState()
  }
}

import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import atlas from '../garden-atlas.json'
import { heightAt, PATH_POINTS } from '../world/terrain'

const STATIONS = [
  { pathIndex: 1, side: -1, tint: '#d99aa8', photoUrl: '/photos/warrior.jpeg', label: 'PHOTO GARDEN' },
  { pathIndex: 3, side: 1, tint: '#d8a7bf', photoUrl: '/photos/warrior.jpeg', label: 'BLOOM PORTRAIT' },
  { pathIndex: 5, side: -1, tint: '#a9c7a1', photoUrl: '/photos/warrior.jpeg', label: 'GARDEN MOMENT' },
  { pathIndex: 6, side: 1, tint: '#c7a4d8', photoUrl: '/photos/warrior.jpeg', label: 'MEMORY FRAME' },
  { pathIndex: 10, side: -1, tint: '#d9b68d', photoUrl: '/photos/warrior.jpeg', label: 'FLOWER WALK' },
]

function makePhotoTexture(tint) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 768
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height)
  sky.addColorStop(0, '#b9d8d1')
  sky.addColorStop(0.58, '#f3dfbd')
  sky.addColorStop(1, '#86a66f')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#668b58'
  ctx.beginPath()
  ctx.moveTo(0, 430)
  ctx.quadraticCurveTo(150, 330, 300, 430)
  ctx.quadraticCurveTo(420, 350, 512, 430)
  ctx.lineTo(512, 768)
  ctx.lineTo(0, 768)
  ctx.fill()

  // understated visitor silhouettes keep the station ready for a people-photo scene
  // until real guest photos are supplied.
  ctx.fillStyle = '#53685a'
  const drawVisitor = (cx, base, scale) => {
    ctx.beginPath()
    ctx.arc(cx, base - 150 * scale, 27 * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(cx - 48 * scale, base)
    ctx.quadraticCurveTo(cx - 42 * scale, base - 90 * scale, cx - 32 * scale, base - 122 * scale)
    ctx.quadraticCurveTo(cx, base - 145 * scale, cx + 32 * scale, base - 122 * scale)
    ctx.quadraticCurveTo(cx + 42 * scale, base - 90 * scale, cx + 48 * scale, base)
    ctx.closePath()
    ctx.fill()
  }
  drawVisitor(205, 690, 0.88)
  drawVisitor(322, 690, 1)

  ctx.fillStyle = tint
  for (let i = 0; i < 26; i++) {
    const x = (i * 83 + 41) % 512
    const y = 560 + (i * 47 % 190)
    ctx.globalAlpha = 0.45 + (i % 3) * 0.12
    ctx.beginPath()
    ctx.arc(x, y, 8 + (i % 4) * 3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  ctx.fillStyle = '#fffaf0'
  ctx.font = 'italic 44px Georgia'
  ctx.textAlign = 'center'
  ctx.fillText('a moment', 256, 175)
  ctx.font = '28px Georgia'
  ctx.fillStyle = '#ffffff'
  ctx.fillText('in bloom', 256, 215)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const SPRITES = Object.fromEntries(atlas.sprites.map((sprite) => [sprite.name, sprite]))

function AtlasDecoration({ texture, name, position, size = 0.5, rotation = [0, 0, 0] }) {
  const sprite = SPRITES[name]
  const spriteTexture = useMemo(() => {
    const clone = texture.clone()
    clone.needsUpdate = true
    clone.wrapS = clone.wrapT = THREE.ClampToEdgeWrapping
    clone.offset.set(sprite.x / atlas.width, 1 - (sprite.y + sprite.h) / atlas.height)
    clone.repeat.set(sprite.w / atlas.width, sprite.h / atlas.height)
    return clone
  }, [texture, sprite])
  if (!sprite) return null
  const width = size * (sprite.w / sprite.h)
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, size]} />
      <meshBasicMaterial map={spriteTexture} transparent alphaTest={0.08} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  )
}

function PhotoStation({ station, stationIndex }) {
  const texture = useLoader(THREE.TextureLoader, '/garden/atlas.webp')
  const photo = useLoader(THREE.TextureLoader, station.photoUrl)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 16
  photo.colorSpace = THREE.SRGBColorSpace
  photo.anisotropy = 16
  const wood = '#75533a'
  const accent = '#f1dfc7'
  const point = PATH_POINTS[station.pathIndex]
  const before = PATH_POINTS[Math.max(0, station.pathIndex - 1)]
  const after = PATH_POINTS[Math.min(PATH_POINTS.length - 1, station.pathIndex + 1)]
  const tangent = new THREE.Vector3(after.x - before.x, 0, after.z - before.z).normalize()
  const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).multiplyScalar(station.side)
  const position = new THREE.Vector3(point.x + normal.x * 6.2, heightAt(point.x + normal.x * 6.2, point.z + normal.z * 6.2), point.z + normal.z * 6.2)
  const target = new THREE.Vector3(point.x, heightAt(point.x, point.z), point.z)
  const flowers = ['poppy_coral', 'poppy_red', 'cosmos_pink', 'cosmos_magenta', 'cosmos_white', 'cosmos_lavender', 'poppy_crimson_gold']
  const sides = [-1.34, 1.34].flatMap((x) =>
    [0.78, 1.28, 1.78, 2.28, 2.78, 3.28].map((y, i) => [x + (i % 2 ? 0.08 : -0.08), y, flowers[(i + (x > 0 ? 2 : 0)) % flowers.length], i % 3 === 0 ? 0.72 : 0.58])
  )
  const top = [-1.05, -0.66, -0.27, 0.12, 0.51, 0.9].map((x, i) => [x, 3.68 + (i % 2 ? 0.08 : -0.04), flowers[(i + 3) % flowers.length], i % 2 ? 0.62 : 0.72])
  const bottom = [-1.12, -0.74, -0.35, 0.04, 0.43, 0.82, 1.12].map((x, i) => [x, 0.62 + (i % 2 ? 0.1 : -0.03), flowers[(i + 1) % flowers.length], i % 3 === 0 ? 0.72 : 0.58])
  const leaves = [-1.42, 1.42].flatMap((x) =>
    [0.96, 1.48, 2.02, 2.56, 3.1].map((y, i) => [x + (i % 2 ? 0.14 : -0.12), y, i % 2 ? 'leaf_broad' : 'leaf_cosmos'])
  )
  const crown = [
    [-1.42, 3.92, 'poppy_red', 0.72, -0.12],
    [-1.12, 4.22, 'cosmos_magenta', 0.66, 0.08],
    [-0.78, 4.52, 'poppy_coral', 0.78, -0.05],
    [-0.42, 4.68, 'cosmos_white', 0.68, 0.06],
    [-0.08, 4.78, 'poppy_crimson_gold', 0.76, -0.03],
    [0.28, 4.72, 'cosmos_lavender', 0.68, 0.08],
    [0.62, 4.56, 'poppy_coral', 0.78, -0.06],
    [0.96, 4.28, 'cosmos_pink', 0.68, 0.05],
    [1.26, 3.98, 'poppy_red', 0.72, -0.08],
    [1.48, 3.72, 'cosmos_white', 0.62, 0.08],
  ]
  const extraFlowers = stationIndex >= 2 ? [
    [-1.42, 1.02, 'cosmos_white', 0.88, 0.12],
    [-1.08, 1.22, 'poppy_coral', 0.84, -0.08],
    [-0.68, 1.08, 'cosmos_pink', 0.78, 0.08],
    [0.68, 1.08, 'cosmos_lavender', 0.78, -0.08],
    [1.08, 1.22, 'poppy_crimson_gold', 0.84, 0.08],
    [1.42, 1.02, 'cosmos_white', 0.88, -0.12],
  ] : []

  return (
    <group position={position} onUpdate={(group) => group.lookAt(target)}>
      <mesh position={[0, 0.24, 0]} receiveShadow>
        <cylinderGeometry args={[1.75, 2.05, 0.48, 32]} />
        <meshStandardMaterial color="#8c7964" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.88, 0.10]}>
        <planeGeometry args={[2.38, 3.50]} />
        <meshBasicMaterial map={photo} toneMapped={false} />
      </mesh>
      {[-1.28, 1.28].map((x) => (
        <mesh key={x} position={[x, 1.88, 0.16]} castShadow>
          <boxGeometry args={[0.18, 3.55, 0.18]} />
          <meshStandardMaterial color={wood} roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[0, 3.66, 0.16]} castShadow>
        <boxGeometry args={[2.82, 0.18, 0.18]} />
        <meshStandardMaterial color={wood} roughness={0.75} />
      </mesh>
      <mesh position={[0, 3.66, 0.12]} rotation={[0, 0, 0]} castShadow>
        <torusGeometry args={[1.38, 0.09, 12, 32, Math.PI]} />
        <meshStandardMaterial color={wood} roughness={0.75} />
      </mesh>
      {leaves.map(([x, y, name], i) => (
        <AtlasDecoration key={`leaf-${i}`} texture={texture} name={name} position={[x, y, 0.38]} size={0.74} rotation={[0, 0, i % 2 ? -0.42 : 0.42]} />
      ))}
      {[...sides, ...top, ...bottom].map(([x, y, name, size], i) => (
        <AtlasDecoration key={`photo-bloom-${i}`} texture={texture} name={name} position={[x, y, 0.46]} size={size} rotation={[0, 0, (i % 5 - 2) * 0.08]} />
      ))}
      <AtlasDecoration texture={texture} name="poppy_coral" position={[-1.32, 0.48, 0.5]} size={0.95} />
      <AtlasDecoration texture={texture} name="cosmos_pink" position={[1.28, 0.52, 0.5]} size={0.82} />
      <AtlasDecoration texture={texture} name="poppy_crimson_gold" position={[-1.22, 3.58, 0.5]} size={0.82} />
      <AtlasDecoration texture={texture} name="cosmos_lavender" position={[1.18, 3.54, 0.5]} size={0.78} />
      {[-1.42, -1.12, -0.82, -0.52, -0.22, 0.08, 0.38, 0.68, 0.98, 1.28].map((x, i) => (
        <AtlasDecoration
          key={`base-bloom-${i}`}
          texture={texture}
          name={i % 3 === 0 ? 'poppy_coral' : i % 3 === 1 ? 'cosmos_pink' : 'poppy_crimson_gold'}
          position={[x, 0.18 + (i % 2 ? 0.12 : 0), 0.62]}
          size={i % 3 === 0 ? 0.82 : 0.66}
          rotation={[0, 0, (i % 4 - 1.5) * 0.12]}
        />
      ))}
      {[-1.38, -1.02, -0.66, -0.30, 0.06, 0.42, 0.78, 1.14, 1.38].map((x, i) => (
        <AtlasDecoration
          key={`base-leaf-${i}`}
          texture={texture}
          name={i % 2 ? 'leaf_broad' : 'leaf_cosmos'}
          position={[x, 0.08 + (i % 2 ? 0.10 : 0), 0.58]}
          size={0.78}
          rotation={[0, 0, i % 2 ? -0.55 : 0.55]}
        />
      ))}
      {[-1.34, -0.96, -0.58, -0.2, 0.18, 0.56, 0.94, 1.32].map((x, i) => (
        <AtlasDecoration
          key={`crown-leaf-${i}`}
          texture={texture}
          name={i % 2 ? 'leaf_broad' : 'leaf_cosmos'}
          position={[x, 3.98 + (1 - Math.abs(x / 1.34)) * 0.58, 0.30]}
          size={0.62}
          rotation={[0, 0, i % 2 ? -0.58 : 0.58]}
        />
      ))}
      {crown.map(([x, y, name, size, rotation], i) => (
        <AtlasDecoration
          key={`crown-bloom-${i}`}
          texture={texture}
          name={name}
          position={[x, y, 0.34]}
          size={size}
          rotation={[0, 0, rotation]}
        />
      ))}
      {extraFlowers.map(([x, y, name, size, rotation], i) => (
        <AtlasDecoration
          key={`extra-bloom-${i}`}
          texture={texture}
          name={name}
          position={[x, y, 0.72]}
          size={size}
          rotation={[0, 0, rotation]}
        />
      ))}
      <mesh position={[0, 0.78, 0.31]} castShadow>
        <boxGeometry args={[2.1, 0.38, 0.12]} />
        <meshStandardMaterial color={accent} roughness={0.8} />
      </mesh>
    </group>
  )
}

export default function PhotoStations() {
  return (
    <group>
      {STATIONS.map((station, i) => (
        <PhotoStation key={i} station={station} stationIndex={i} />
      ))}
    </group>
  )
}

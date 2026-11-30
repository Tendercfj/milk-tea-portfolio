import { useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentRef, RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from '@react-three/drei'
import {
  CanvasTexture,
  Color,
  FrontSide,
  LatheGeometry,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  type Group,
} from 'three'

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>

export type TeaFlavor = 'oolong' | 'matcha' | 'berry'
export type SceneView = 'studio' | 'cup' | 'screens'

export interface HeroSceneProps {
  active: boolean
  flavor: TeaFlavor
  view: SceneView
  onSelectScreen?: (screenId: string) => void
  onError?: () => void
  onReady?: () => void
}

const FLAVOR_CONFIG: Record<
  TeaFlavor,
  {
    name: string
    en: string
    note: string
    tea: string
    foam: string
    rim: string
    straw: string
    sleeveAccent: string
  }
> = {
  oolong: {
    name: '桂花乌龙',
    en: 'OSMANTHUS OOLONG',
    note: '少冰 · 五分糖 · 珍珠',
    tea: '#c88e4b',
    foam: '#f4ead8',
    rim: '#eab56b',
    straw: '#7b9c83',
    sleeveAccent: '#a87139',
  },
  matcha: {
    name: '抹茶轻乳',
    en: 'MATCHA LATTE',
    note: '少冰 · 不另外加糖',
    tea: '#6b8e5e',
    foam: '#eef2e4',
    rim: '#95be82',
    straw: '#4c6d56',
    sleeveAccent: '#2b4c38',
  },
  berry: {
    name: '莓果云顶',
    en: 'BERRY CLOUD',
    note: '绵密奶盖 · 季节限定',
    tea: '#c87586',
    foam: '#f7ecee',
    rim: '#e595a6',
    straw: '#bd7684',
    sleeveAccent: '#8e4252',
  },
}

const CAMERA_PRESETS: Record<
  SceneView,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  studio: {
    position: [0.35, 0.72, 6.45],
    target: [0.1, -0.06, 0],
  },
  cup: {
    position: [-1.25, 0.44, 3.85],
    target: [-0.75, -0.04, 0.14],
  },
  screens: {
    position: [1.55, 0.38, 4.35],
    target: [1.05, 0.08, -0.15],
  },
}

const PEARLS: [number, number, number, number][] = [
  [-0.43, -1.08, 0.25, 0.088],
  [-0.18, -1.14, 0.42, 0.095],
  [0.14, -1.13, 0.43, 0.092],
  [0.41, -1.07, 0.25, 0.088],
  [-0.31, -1.09, -0.22, 0.09],
  [0.03, -1.14, -0.34, 0.092],
  [0.32, -1.08, -0.22, 0.088],
  [-0.49, -0.92, 0.14, 0.09],
  [-0.26, -0.94, 0.46, 0.096],
  [0.02, -0.96, 0.51, 0.095],
  [0.29, -0.94, 0.44, 0.092],
  [0.48, -0.9, 0.14, 0.088],
  [-0.18, -0.91, -0.38, 0.089],
  [0.2, -0.92, -0.37, 0.091],
  [-0.35, -0.74, 0.34, 0.09],
  [-0.04, -0.76, 0.5, 0.096],
  [0.26, -0.74, 0.38, 0.092],
  [0.43, -0.73, -0.05, 0.086],
  [-0.41, -0.75, -0.14, 0.087],
]

const ICE_CUBES: {
  pos: [number, number, number]
  rot: [number, number, number]
  phase: number
}[] = [
  { pos: [-0.28, 0.9, 0.2], rot: [0.24, 0.42, -0.16], phase: 0 },
  { pos: [0.26, 0.93, 0.26], rot: [-0.2, -0.5, 0.22], phase: 1.4 },
  { pos: [-0.04, 0.94, -0.26], rot: [0.28, 0.9, 0.14], phase: 2.7 },
  { pos: [0.16, 0.87, -0.08], rot: [-0.14, 0.22, -0.24], phase: 4.1 },
]

function useLocalTexture(url: string) {
  const [texture, setTexture] = useState<Texture | null>(null)

  useEffect(() => {
    let active = true
    let loaded: Texture | null = null
    const loader = new TextureLoader()
    loader.load(
      url,
      (tex) => {
        if (!active) {
          tex.dispose()
          return
        }
        tex.colorSpace = SRGBColorSpace
        tex.anisotropy = 4
        loaded = tex
        setTexture(tex)
      },
      undefined,
      () => {
        if (active) setTexture(null)
      },
    )
    return () => {
      active = false
      loaded?.dispose()
    }
  }, [url])

  return texture
}

function createSleeveTexture(flavor: TeaFlavor) {
  const info = FLAVOR_CONFIG[flavor]
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 768
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#f3f0e6'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = '#d7d1c3'
    ctx.lineWidth = 4
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56)

    ctx.fillStyle = info.sleeveAccent
    ctx.fillRect(430, 88, 164, 8)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#1b2b22'
    ctx.font = '600 184px "Songti SC", "STSong", "PingFang SC", serif'
    ctx.fillText('沏时', 512, 315)

    ctx.fillStyle = '#4f5d54'
    ctx.font = '600 34px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.letterSpacing = '10px'
    ctx.fillText('TEA TIME', 512, 392)

    ctx.strokeStyle = '#cfc9ba'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(280, 456)
    ctx.lineTo(744, 456)
    ctx.stroke()

    ctx.letterSpacing = '4px'
    ctx.fillStyle = info.sleeveAccent
    ctx.font = '600 32px "PingFang SC", sans-serif'
    ctx.fillText(info.name, 512, 535)

    ctx.letterSpacing = '6px'
    ctx.fillStyle = '#757d76'
    ctx.font = '500 20px sans-serif'
    ctx.fillText(info.en, 512, 590)

    ctx.letterSpacing = '2px'
    ctx.fillStyle = '#8b918b'
    ctx.font = '400 18px sans-serif'
    ctx.fillText('虚构品牌 · 概念视觉展示', 512, 666)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function createOrderTicketTexture(flavor: TeaFlavor) {
  const info = FLAVOR_CONFIG[flavor]
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 300
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#19201c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = '#334037'
    ctx.lineWidth = 4
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16)

    ctx.fillStyle = info.rim
    ctx.beginPath()
    ctx.arc(46, 56, 8, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#a5b0a8'
    ctx.font = '500 22px monospace'
    ctx.fillText('DEMO-001  ·  制作中', 70, 64)

    ctx.fillStyle = '#f4f5f0'
    ctx.font = '700 68px monospace'
    ctx.fillText('A018', 38, 166)

    ctx.fillStyle = '#d3dbd4'
    ctx.font = '500 28px "PingFang SC", sans-serif'
    ctx.fillText(`${info.name} × 2`, 38, 224)

    ctx.fillStyle = '#88948b'
    ctx.font = '400 22px "PingFang SC", sans-serif'
    ctx.fillText(info.note, 38, 262)

    ctx.textAlign = 'right'
    ctx.fillStyle = info.rim
    ctx.font = '600 32px monospace'
    ctx.fillText('¥42', 598, 160)
    ctx.fillStyle = '#88948b'
    ctx.font = '400 20px "PingFang SC", sans-serif'
    ctx.fillText('到店自取', 598, 224)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function SculptedTeaCup({ flavor }: { flavor: TeaFlavor }) {
  const cupGroup = useRef<Group>(null)
  const iceRefs = useRef<(Group | null)[]>([])
  const teaMatRef = useRef<MeshPhysicalMaterial>(null)
  const foamMatRef = useRef<MeshPhysicalMaterial>(null)
  const strawMatRef = useRef<MeshStandardMaterial>(null)

  const targetTea = useMemo(() => new Color(), [])
  const targetFoam = useMemo(() => new Color(), [])
  const targetStraw = useMemo(() => new Color(), [])

  const sleeveTexture = useMemo(() => createSleeveTexture(flavor), [flavor])
  useEffect(() => () => sleeveTexture.dispose(), [sleeveTexture])

  const geometries = useMemo(() => {
    const glassProfile = [
      new Vector2(0.0, -1.32),
      new Vector2(0.5, -1.31),
      new Vector2(0.59, -1.26),
      new Vector2(0.63, -1.16),
      new Vector2(0.81, 1.05),
      new Vector2(0.84, 1.09),
    ]
    const glassGeo = new LatheGeometry(glassProfile, 64)

    const teaProfile = [
      new Vector2(0.0, -1.25),
      new Vector2(0.47, -1.24),
      new Vector2(0.55, -1.18),
      new Vector2(0.585, -1.1),
      new Vector2(0.745, 0.72),
      new Vector2(0.0, 0.72),
    ]
    const teaGeo = new LatheGeometry(teaProfile, 48)

    const foamProfile = [
      new Vector2(0.0, 0.7),
      new Vector2(0.742, 0.7),
      new Vector2(0.766, 0.91),
      new Vector2(0.71, 0.95),
      new Vector2(0.0, 0.945),
    ]
    const foamGeo = new LatheGeometry(foamProfile, 48)

    const lidProfile = [
      new Vector2(0.0, 1.18),
      new Vector2(0.78, 1.18),
      new Vector2(0.81, 1.24),
      new Vector2(0.88, 1.24),
      new Vector2(0.895, 1.14),
      new Vector2(0.87, 1.06),
      new Vector2(0.81, 1.05),
    ]
    const lidGeo = new LatheGeometry(lidProfile, 64)

    return { glassGeo, teaGeo, foamGeo, lidGeo }
  }, [])

  useEffect(() => {
    return () => {
      geometries.glassGeo.dispose()
      geometries.teaGeo.dispose()
      geometries.foamGeo.dispose()
      geometries.lidGeo.dispose()
    }
  }, [geometries])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const cfg = FLAVOR_CONFIG[flavor]
    targetTea.set(cfg.tea)
    targetFoam.set(cfg.foam)
    targetStraw.set(cfg.straw)

    const colorStep = Math.min(delta * 5, 1)
    teaMatRef.current?.color.lerp(targetTea, colorStep)
    foamMatRef.current?.color.lerp(targetFoam, colorStep)
    strawMatRef.current?.color.lerp(targetStraw, colorStep)

    if (cupGroup.current) {
      cupGroup.current.position.y = Math.sin(t * 0.8) * 0.045 - 0.14
      cupGroup.current.rotation.z = -0.07 + Math.sin(t * 0.5) * 0.015
    }

    ICE_CUBES.forEach((cube, index) => {
      const mesh = iceRefs.current[index]
      if (!mesh) return
      mesh.position.y = cube.pos[1] + Math.sin(t * 1.1 + cube.phase) * 0.018
      mesh.rotation.x = cube.rot[0] + Math.sin(t * 0.7 + cube.phase) * 0.04
    })
  })

  return (
    <group
      ref={cupGroup}
      position={[-0.78, -0.14, 0.14]}
      rotation={[0.05, 0.24, -0.07]}
    >
      {/* Caramelized tapioca pearls (rendered before translucent tea) */}
      {PEARLS.map(([x, y, z, r], index) => (
        <mesh key={index} position={[x, y, z]} renderOrder={1}>
          <sphereGeometry args={[r, 18, 14]} />
          <meshPhysicalMaterial
            color={index % 2 === 0 ? '#1b110c' : '#2a1a12'}
            roughness={0.14}
            metalness={0.06}
            clearcoat={0.92}
            clearcoatRoughness={0.08}
          />
        </mesh>
      ))}

      {/* Translucent tea liquid */}
      <mesh geometry={geometries.teaGeo} renderOrder={2}>
        <meshPhysicalMaterial
          ref={teaMatRef}
          color={FLAVOR_CONFIG.oolong.tea}
          transparent
          opacity={0.76}
          depthWrite={false}
          roughness={0.22}
          metalness={0.02}
          clearcoat={0.32}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Milk foam layer */}
      <mesh geometry={geometries.foamGeo} renderOrder={2}>
        <meshPhysicalMaterial
          ref={foamMatRef}
          color={FLAVOR_CONFIG.oolong.foam}
          roughness={0.36}
          metalness={0.0}
          clearcoat={0.22}
          clearcoatRoughness={0.28}
        />
      </mesh>

      {/* Ice cubes */}
      {ICE_CUBES.map((cube, index) => (
        <group
          key={index}
          ref={(el) => {
            iceRefs.current[index] = el
          }}
          position={cube.pos}
          rotation={cube.rot}
        >
          <RoundedBox args={[0.25, 0.21, 0.24]} radius={0.045} smoothness={3} renderOrder={3}>
            <meshPhysicalMaterial
              color="#eef5f0"
              transparent
              opacity={0.62}
              roughness={0.08}
              metalness={0.02}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </RoundedBox>
        </group>
      ))}

      {/* Outer translucent glass shell */}
      <mesh geometry={geometries.glassGeo} renderOrder={3}>
        <meshPhysicalMaterial
          color="#e8f0ea"
          transparent
          opacity={0.18}
          roughness={0.06}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.05}
          ior={1.49}
          reflectivity={0.95}
          envMapIntensity={1.65}
          depthWrite={false}
          side={FrontSide}
        />
      </mesh>

      {/* Glass rim ring */}
      <mesh position={[0, 1.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.825, 0.024, 16, 64]} />
        <meshPhysicalMaterial
          color="#d9e3db"
          transparent
          opacity={0.52}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      {/* Brand paper sleeve */}
      <mesh position={[0, -0.04, 0]} renderOrder={4}>
        <cylinderGeometry
          args={[
            0.785,
            0.706,
            0.94,
            64,
            1,
            true,
            -Math.PI * 0.36,
            Math.PI * 0.72,
          ]}
        />
        <meshStandardMaterial
          map={sleeveTexture}
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>

      {/* Sculpted cup lid */}
      <mesh geometry={geometries.lidGeo}>
        <meshStandardMaterial
          color="#dfe4dc"
          roughness={0.28}
          metalness={0.08}
        />
      </mesh>

      {/* Lid inner gasket ring */}
      <mesh position={[0, 1.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.77, 0.018, 12, 64]} />
        <meshStandardMaterial color="#b4bfb4" roughness={0.35} />
      </mesh>

      {/* Straw plug */}
      <mesh position={[0.25, 1.195, -0.06]}>
        <cylinderGeometry args={[0.088, 0.088, 0.035, 24]} />
        <meshStandardMaterial color="#b2bdb2" roughness={0.4} />
      </mesh>

      {/* Straw */}
      <group position={[0.29, 1.68, -0.06]} rotation={[0, 0, -0.095]}>
        <mesh>
          <cylinderGeometry args={[0.058, 0.058, 1.48, 28]} />
          <meshStandardMaterial
            ref={strawMatRef}
            color={FLAVOR_CONFIG.oolong.straw}
            roughness={0.28}
            metalness={0.06}
          />
        </mesh>
        <mesh position={[0, 0.742, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.038, 0.058, 24]} />
          <meshBasicMaterial color="#18221b" />
        </mesh>
      </group>
    </group>
  )
}

function SpatialScreens({
  flavor,
  onSelectScreen,
}: {
  flavor: TeaFlavor
  onSelectScreen?: (screenId: string) => void
}) {
  const base = import.meta.env.BASE_URL
  const mobileTex = useLocalTexture(`${base}assets/screenshots/customer-menu-thumb.webp`)
  const adminTex = useLocalTexture(`${base}assets/screenshots/admin-overview-thumb.webp`)
  const ticketTex = useMemo(() => createOrderTicketTexture(flavor), [flavor])

  useEffect(() => () => ticketTex.dispose(), [ticketTex])

  return (
    <group>
      {/* Floating 3D Desktop Admin Frame */}
      <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.14}>
        <group
          position={[1.66, 0.24, -0.78]}
          rotation={[0.03, -0.22, 0.02]}
          onClick={(e) => {
            if (e.delta <= 5) {
              e.stopPropagation()
              onSelectScreen?.('admin-overview')
            }
          }}
        >
          <RoundedBox args={[2.52, 1.62, 0.07]} radius={0.05} smoothness={4}>
            <meshStandardMaterial
              color="#252c28"
              roughness={0.32}
              metalness={0.72}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.037]}>
            <planeGeometry args={[2.4, 1.5]} />
            <meshBasicMaterial
              key={adminTex ? adminTex.uuid : 'admin-loading'}
              map={adminTex ?? undefined}
              color={adminTex ? '#ffffff' : '#edf1ea'}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.039]}>
            <planeGeometry args={[2.4, 1.5]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.06}
              roughness={0.08}
              clearcoat={1}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Float>

      {/* Floating 3D Mobile Customer Device */}
      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.18}>
        <group
          position={[0.88, -0.02, 0.54]}
          rotation={[0.04, -0.32, -0.03]}
          onClick={(e) => {
            if (e.delta <= 5) {
              e.stopPropagation()
              onSelectScreen?.('customer-menu')
            }
          }}
        >
          <RoundedBox args={[0.96, 1.98, 0.078]} radius={0.09} smoothness={4}>
            <meshStandardMaterial
              color="#1d221f"
              roughness={0.26}
              metalness={0.78}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.041]}>
            <planeGeometry args={[0.86, 1.86]} />
            <meshBasicMaterial
              key={mobileTex ? mobileTex.uuid : 'mobile-loading'}
              map={mobileTex ?? undefined}
              color={mobileTex ? '#ffffff' : '#f4f6f0'}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.043]}>
            <planeGeometry args={[0.86, 1.86]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.06}
              roughness={0.08}
              clearcoat={1}
              depthWrite={false}
            />
          </mesh>
          {/* Dynamic island pill */}
          <RoundedBox
            args={[0.22, 0.05, 0.015]}
            radius={0.02}
            position={[0, 0.86, 0.044]}
          >
            <meshBasicMaterial color="#101211" />
          </RoundedBox>
        </group>
      </Float>

      {/* 3D Order Ticket Plaque */}
      <Float speed={1.25} rotationIntensity={0.07} floatIntensity={0.12}>
        <group
          position={[-1.62, -0.84, 0.8]}
          rotation={[-0.08, 0.36, 0.03]}
          onClick={(e) => {
            if (e.delta <= 5) {
              e.stopPropagation()
              onSelectScreen?.('customer-order')
            }
          }}
        >
          <RoundedBox args={[1.22, 0.57, 0.045]} radius={0.04} smoothness={3}>
            <meshStandardMaterial
              color="#212824"
              roughness={0.35}
              metalness={0.55}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[1.16, 0.52]} />
            <meshBasicMaterial
              key={ticketTex.uuid}
              map={ticketTex}
              toneMapped={false}
            />
          </mesh>
        </group>
      </Float>
    </group>
  )
}

function StudioPlinth({ flavor }: { flavor: TeaFlavor }) {
  const accentColor = FLAVOR_CONFIG[flavor].rim
  return (
    <group position={[0.16, -1.64, -0.05]}>
      <mesh>
        <cylinderGeometry args={[2.55, 2.66, 0.09, 64]} />
        <meshStandardMaterial
          color="#171d19"
          roughness={0.5}
          metalness={0.42}
        />
      </mesh>
      <mesh position={[0, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.54, 0.009, 12, 96]} />
        <meshStandardMaterial
          color={accentColor}
          roughness={0.3}
          metalness={0.7}
          emissive={accentColor}
          emissiveIntensity={0.18}
        />
      </mesh>
    </group>
  )
}

function CameraRig({
  view,
  controlsRef,
}: {
  view: SceneView
  controlsRef: RefObject<OrbitControlsHandle | null>
}) {
  const { camera, size } = useThree()
  const goalPos = useMemo(() => new Vector3(), [])
  const goalTarget = useMemo(() => new Vector3(), [])
  const isAnimating = useRef(true)
  const lastView = useRef<SceneView>(view)

  useEffect(() => {
    if (lastView.current !== view) {
      lastView.current = view
      isAnimating.current = true
    }
  }, [view])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const stopAnimation = () => {
      isAnimating.current = false
    }
    controls.addEventListener('start', stopAnimation)
    return () => {
      controls.removeEventListener('start', stopAnimation)
    }
  }, [controlsRef])

  useFrame((_, delta) => {
    if (!isAnimating.current) return
    const preset = CAMERA_PRESETS[view]
    const aspect = size.width / Math.max(size.height, 1)
    const zoomFactor = aspect < 1 ? 1.28 : 1

    goalPos.set(
      preset.position[0],
      preset.position[1],
      preset.position[2] * zoomFactor,
    )
    goalTarget.set(preset.target[0], preset.target[1], preset.target[2])

    const step = Math.min(delta * 4.2, 1)
    camera.position.lerp(goalPos, step)
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalTarget, step)
      controlsRef.current.update()
    }

    if (camera.position.distanceTo(goalPos) < 0.02) {
      isAnimating.current = false
    }
  })

  return null
}

export default function HeroScene({
  active,
  flavor,
  view,
  onSelectScreen,
  onError,
  onReady,
}: HeroSceneProps) {
  const controlsRef = useRef<OrbitControlsHandle | null>(null)
  const removeContextListener = useRef<(() => void) | null>(null)
  const rimLightColor = FLAVOR_CONFIG[flavor].rim

  useEffect(() => () => removeContextListener.current?.(), [])

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0.35, 0.72, 6.25], fov: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        const handleContextLost = (event: Event) => {
          event.preventDefault()
          onError?.()
        }
        gl.domElement.addEventListener('webglcontextlost', handleContextLost)
        removeContextListener.current = () =>
          gl.domElement.removeEventListener(
            'webglcontextlost',
            handleContextLost,
          )
        gl.setClearColor('#000000', 0)
        onReady?.()
      }}
    >
      <ambientLight intensity={0.42} color="#e7efe8" />
      <directionalLight position={[4, 5, 4]} intensity={2.2} color="#fff7eb" />
      <directionalLight
        position={[-4.5, 2.2, 2.5]}
        intensity={1.6}
        color="#d7e4dc"
      />
      <directionalLight
        position={[3.5, 1.5, -3.5]}
        intensity={2.4}
        color={rimLightColor}
      />

      {/* Offline procedural studio reflection environment */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#fff7ea"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#ffffff"
          position={[-2.4, 0.4, 4.5]}
          rotation={[0, 0.35, 0]}
          scale={[0.45, 5.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#d2e0d7"
          position={[-5, 1.5, -1]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f4d8ad"
          position={[5, 2, -2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 6, 1]}
        />
      </Environment>

      <SculptedTeaCup flavor={flavor} />
      <SpatialScreens flavor={flavor} onSelectScreen={onSelectScreen} />
      <StudioPlinth flavor={flavor} />

      <ContactShadows
        position={[0.16, -1.59, -0.05]}
        opacity={0.55}
        scale={7.2}
        blur={2.2}
        far={3.2}
        frames={1}
        color="#040705"
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.56}
        minAzimuthAngle={-Math.PI * 0.45}
        maxAzimuthAngle={Math.PI * 0.45}
      />
      <CameraRig view={view} controlsRef={controlsRef} />
    </Canvas>
  )
}

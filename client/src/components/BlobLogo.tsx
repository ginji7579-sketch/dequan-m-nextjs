import React, { useMemo, useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'

// 依德全 LOGO 輪廓建模：綠色 C 型環 + 橘色雙圓連接體，擠出成 3D 立體
const TEAL = '#3d7e78'
const ORANGE = '#f8931f'

const EXTRUDE: THREE.ExtrudeGeometryOptions = {
  depth: 0.5,
  bevelEnabled: true,
  bevelThickness: 0.07,
  bevelSize: 0.06,
  bevelSegments: 6,
  curveSegments: 96,
}

function cShape(): THREE.Shape {
  const outer = 1.15
  const inner = 0.62
  const mid = (outer + inner) / 2
  const capR = (outer - inner) / 2
  const top = THREE.MathUtils.degToRad(38) // C 上端開口角度
  const bottom = THREE.MathUtils.degToRad(-42) // C 下端開口角度
  const s = new THREE.Shape()
  // 外圈：由上端逆時針繞左側到下端
  s.absarc(0, 0, outer, top, bottom, false)
  // 下端圓角端帽：外圈接到內圈
  s.absarc(
    Math.cos(bottom) * mid,
    Math.sin(bottom) * mid,
    capR,
    bottom,
    bottom + Math.PI,
    false,
  )
  // 內圈：由下端順時針繞回上端
  s.absarc(0, 0, inner, bottom, top, true)
  // 上端圓角端帽：內圈接回外圈
  s.absarc(
    Math.cos(top) * mid,
    Math.sin(top) * mid,
    capR,
    top + Math.PI,
    top + Math.PI * 2,
    false,
  )
  return s
}

function orangeShape(): THREE.Shape {
  // 內圓（在 C 裡面）與外圓（右上方），中間以收腰曲線相連
  const a = new THREE.Vector2(-0.12, -0.12)
  const ra = 0.42
  const b = new THREE.Vector2(1.16, 0.74)
  const rb = 0.4
  const dir = b.clone().sub(a)
  const ang = Math.atan2(dir.y, dir.x)
  const upper = ang + Math.PI / 2
  const lower = ang - Math.PI / 2
  const aUp = a.clone().add(new THREE.Vector2(Math.cos(upper), Math.sin(upper)).multiplyScalar(ra))
  const bUp = b.clone().add(new THREE.Vector2(Math.cos(upper), Math.sin(upper)).multiplyScalar(rb))
  const aLow = a.clone().add(new THREE.Vector2(Math.cos(lower), Math.sin(lower)).multiplyScalar(ra))
  const bLow = b.clone().add(new THREE.Vector2(Math.cos(lower), Math.sin(lower)).multiplyScalar(rb))
  const midPt = a.clone().add(b).multiplyScalar(0.5)
  // 控制點往中心軸收，做出 LOGO 的收腰感
  const ctrlUp = midPt.clone().add(new THREE.Vector2(Math.cos(upper), Math.sin(upper)).multiplyScalar(-0.12))
  const ctrlLow = midPt.clone().add(new THREE.Vector2(Math.cos(lower), Math.sin(lower)).multiplyScalar(-0.12))

  const s = new THREE.Shape()
  s.moveTo(aUp.x, aUp.y)
  s.quadraticCurveTo(ctrlUp.x, ctrlUp.y, bUp.x, bUp.y)
  s.absarc(b.x, b.y, rb, upper, lower, true)
  s.quadraticCurveTo(ctrlLow.x, ctrlLow.y, aLow.x, aLow.y)
  s.absarc(a.x, a.y, ra, lower, upper, true)
  return s
}

const BlobLogo = () => {
  const group = useRef<THREE.Group>(null)

  const cGeo = useMemo(() => new THREE.ExtrudeGeometry(cShape(), EXTRUDE), [])
  const orangeGeo = useMemo(() => new THREE.ExtrudeGeometry(orangeShape(), EXTRUDE), [])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (!group.current) return
    // 輕微漂浮 + 左右擺動，並跟著滑鼠微微傾斜
    group.current.position.y = Math.sin(t * 1.2) * 0.07
    const targetY = Math.sin(t * 0.6) * 0.35 + state.pointer.x * 0.35
    const targetX = Math.cos(t * 0.5) * 0.08 - state.pointer.y * 0.25
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.05
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.05
  })

  return (
    <group ref={group} position={[-0.18, -0.05, 0]}>
      <mesh geometry={cGeo} position={[0, 0, -0.25]} castShadow>
        <meshPhysicalMaterial color={TEAL} roughness={0.28} clearcoat={1} clearcoatRoughness={0.25} />
      </mesh>
      <mesh geometry={orangeGeo} position={[0, 0, -0.25]} castShadow>
        <meshPhysicalMaterial color={ORANGE} roughness={0.25} clearcoat={1} clearcoatRoughness={0.25} />
      </mesh>
    </group>
  )
}

export default function BlobLogoScene({ className = "w-[300px] h-[300px] md:w-[500px] md:h-[500px]" }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 6.2]} fov={42} />
        <ambientLight intensity={0.55} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} />
        <directionalLight position={[4, 6, 8]} intensity={1.2} />

        <Suspense fallback={null}>
          <BlobLogo />
        </Suspense>

        <OrbitControls enablePan={false} enableZoom={false} />
      </Canvas>
    </div>
  )
}

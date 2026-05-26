import { useState, useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, Html, Grid, useTexture } from '@react-three/drei'
import * as THREE from 'three' 

// The Posters 
function LinkPoster({ position, rotation = [0, 0, 0], url, label, imageUrl }) {
  const [hovered, setHover] = useState(false)
  
  const texture = useTexture(imageUrl)

  const handleClick = () => window.open(url, '_blank')
  const handlePointerOver = (e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }
  const handlePointerOut = () => { setHover(false); document.body.style.cursor = 'auto' }

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow onClick={handleClick} onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
        <planeGeometry args={[1.5, 2]} />
        <meshStandardMaterial map={texture} emissive={hovered ? "#ffffff" : "#000000"} emissiveIntensity={hovered ? 0.2 : 0} />
      </mesh>
      
      <Text 
        position={[0, 0, 0.02]} 
        fontSize={0.25} 
        color="white" 
        outlineWidth={0.02} 
        outlineColor="#000000"
        letterSpacing={0.1}
        anchorX="center" 
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

// The Portal
function PortalLink({ position, url }) {
  const [hovered, setHover] = useState(false)
  const portalRef = useRef() 

  useFrame((state, delta) => {
    if (!portalRef.current) return 
    const spinSpeed = hovered ? 4 : 0.5;
    portalRef.current.rotation.z += delta * spinSpeed; 
    portalRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1 + 0.5
  })

  const handleClick = () => window.open(url, '_blank')
  const handlePointerOver = (e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }
  const handlePointerOut = () => { setHover(false); document.body.style.cursor = 'auto' }

  return (
    <group position={position} scale={hovered ? 1.1 : 1}>
      <Text position={[0, 2, 0]} fontSize={0.3} color={hovered ? "#00ffff" : "white"} outlineWidth={0.015} outlineColor="#000000" letterSpacing={0.1} anchorX="center" anchorY="middle">
        Click on any poster
      </Text>
      <pointLight color={hovered ? "#00ffff" : "#0055ff"} intensity={hovered ? 40 : 20} distance={5} castShadow />
      <mesh ref={portalRef} castShadow onClick={handleClick} onPointerOver={handlePointerOver} onPointerOut={handlePointerOut} position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.15, 8, 30]} />
        <meshStandardMaterial color={hovered ? "#ffffff" : "#0055ff"} emissive={hovered ? "#00ffff" : "#002288"} emissiveIntensity={hovered ? 4 : 2} />
      </mesh>
    </group>
  )
}

//The Gold & Silver Particle System
function SparkleEnvironment() {
  const count = 1500 // 1,500 individual particles!
  const pointsRef = useRef()

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    
    for (let i = 0; i < count; i++) {
      // Randomize positions around the room
      positions[i * 3] = (Math.random() - 0.5) * 15     // X spread
      positions[i * 3 + 1] = Math.random() * 10 - 2     // Y spread 
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15 // Z spread

      // 50/50 chance for a particle to be Gold or Silver
      const isGold = Math.random() > 0.5
      const color = isGold ? new THREE.Color('#FFD700') : new THREE.Color('#E0E0E0')
      
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    return { positions, colors }
  }, [count])

  //  the entire galaxy of particles
  useFrame((state) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.03
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.5
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={particles.positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={particles.colors} itemSize={3} />
      </bufferGeometry>

      <pointsMaterial size={0.05} vertexColors transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}

// The Balanced Room
function RoomLayout() {
  return (
    <group>
      <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} /> 
        <meshStandardMaterial color="#1a1a1a" /> 
      </mesh>
      <Grid position={[0, -1.99, 0]} args={[10, 10]} cellSize={0.5} cellThickness={0.5} cellColor="#444444" sectionSize={2} sectionThickness={1} sectionColor="#FFD700" fadeDistance={15} fadeStrength={1.5} />
      <mesh position={[0, 0.5, -5]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      <mesh position={[-5, 0.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      <mesh position={[5, 0.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
    </group>
  )
}

// UI
function ProfileUI() {
  return (
    <Html position={[0, 3.5, -4.9]} center>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&display=swap');`}</style>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '450px', fontFamily: "'Orbitron', sans-serif", color: 'white', pointerEvents: 'none' }}>
        <img src="sassy-cat.jpeg" alt="Profile" style={{ width: '100px', height: '100px', borderRadius: '50%', border: '3px solid #FFD700', boxShadow: '0 0 20px rgba(255, 215, 0, 0.4)' }} />
        <h1 style={{ margin: '15px 0 5px 0', fontSize: '36px', fontWeight: 'bold', textShadow: '0 4px 10px rgba(0,0,0,1)' }}>Sumit</h1>
        <p style={{ margin: 0, fontSize: '14px', letterSpacing: '2px', color: '#FFD700', textShadow: '0 2px 5px rgba(0,0,0,0.8)' }}>CONTACT ME HOWEVER YOU LIKE ☺️✨</p>
      </div>
    </Html>
  )
}

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#050505' }}>
      <Canvas shadows camera={{ position: [0, 2, 8], fov: 50 }}>
        
        <Suspense fallback={null}>
          <ambientLight intensity={1.5} />
          <pointLight position={[0, 5, 0]} intensity={10} color="#ffffff" />
          <spotLight position={[2, 8, 5]} angle={0.6} penumbra={1} intensity={120} castShadow />

          <RoomLayout />
          
          //PARTICLE ENVIRONMENT 
          <SparkleEnvironment />

          <ProfileUI />
          
          <LinkPoster position={[-4.9, 0, -2]} rotation={[0, Math.PI / 2, 0]} url="https://www.instagram.com/ilysumit/" label="Instagram" imageUrl="insta-logo-glow.jpeg" /> 
          <LinkPoster position={[-1.5, 0, -4.9]} url="https://www.youtube.com/@Sumit-ssas" label="YouTube" imageUrl="yt-logo.jpeg"/>
          
          <LinkPoster position={[1.5, 0, -4.9]} url="Sumit_Singh_CV.pdf" label="Portfolio" imageUrl="suit-pic.jpeg" />
          <LinkPoster position={[4.9, 0, -2]} rotation={[0, -Math.PI / 2, 0]} url="https://github.com/mitsusss" label="GitHub" imageUrl="github-logo.jpeg" />

          <PortalLink position={[0, -2, -2]} url="https://linktr.ee" />

          <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2} minDistance={3} maxDistance={12} />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default App
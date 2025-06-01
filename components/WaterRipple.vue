<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import * as THREE from 'three'

const container = ref<HTMLElement | null>(null)
let scene: THREE.Scene
let camera: THREE.OrthographicCamera
let renderer: THREE.WebGLRenderer
let waterTexture: THREE.DataTexture
let backgroundMaterial: THREE.ShaderMaterial
let clock: THREE.Clock
let waterBuffers: { current: Float32Array; previous: Float32Array }
let mouseThrottleTime = 0
let lastMousePosition = { x: 0, y: 0 }
let frameCount = 0
let autoDropsInterval: NodeJS.Timeout

const settings = {
  damping: 0.97,
  tension: 0.024,
  resolution: 1024,
  rippleStrength: 1.3,
  mouseIntensity: 0.5,
  clickIntensity: 2.0,
  rippleRadius: 16,
  autoDrops: true,
  autoDropInterval: 3000,
  autoDropIntensity: 1.0,
  performanceMode: true
}

const gradientPresets = {
  "Realistic Milky": {
        colorA1: [0.98, 0.98, 1.0], // Pure White with slight blue tint
        colorA2: [0.92, 0.92, 0.95], // Very Light Gray with blue tint
        colorB1: [0.95, 0.95, 0.98], // Almost White
        colorB2: [0.85, 0.85, 0.9] // Light Gray
  },
  "Mysterious": {
    colorA1: [0.1, 0.05, 0.2], // Dark Purple
    colorA2: [0.3, 0.1, 0.4], // Purple
    colorB1: [0.05, 0.1, 0.2], // Dark Blue
    colorB2: [0.2, 0.3, 0.5] // Blue
  }
}

const init = () => {
  if (!container.value || !process.client) return

  // Initialize renderer
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  container.value.appendChild(renderer.domElement)

  // Initialize scene and camera
  scene = new THREE.Scene()
  camera = new THREE.OrthographicCamera(
    -window.innerWidth / 2,
    window.innerWidth / 2,
    window.innerHeight / 2,
    -window.innerHeight / 2,
    0.1,
    1000
  )
  camera.position.z = 10

  // Initialize clock
  clock = new THREE.Clock()

  // Initialize water simulation
  initWaterRipple()
  createBackground()

  // Add event listeners
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('touchmove', onTouchMove, { passive: false })
  window.addEventListener('resize', onResize)
  window.addEventListener('click', (e) => {
    const rect = renderer.domElement.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    addRipple(x, y, settings.clickIntensity)
  })

  // Setup auto drops
  setupAutoDrops()

  // Start animation loop
  tick()
}

const initWaterRipple = () => {
  const resolution = settings.resolution

  waterBuffers = {
    current: new Float32Array(resolution * resolution),
    previous: new Float32Array(resolution * resolution)
  }

  waterTexture = new THREE.DataTexture(
    waterBuffers.current,
    resolution,
    resolution,
    THREE.RedFormat,
    THREE.FloatType
  )
  waterTexture.minFilter = THREE.LinearFilter
  waterTexture.magFilter = THREE.LinearFilter
  waterTexture.needsUpdate = true
}

const createBackground = () => {
  const preset = gradientPresets["Realistic Milky"]

  const backgroundShader = {
    uniforms: {
      waterTexture: { value: waterTexture },
      rippleStrength: { value: settings.rippleStrength },
      resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      time: { value: 0 },
      colorA1: { value: new THREE.Vector3(preset.colorA1[0], preset.colorA1[1], preset.colorA1[2]) },
      colorA2: { value: new THREE.Vector3(preset.colorA2[0], preset.colorA2[1], preset.colorA2[2]) },
      colorB1: { value: new THREE.Vector3(preset.colorB1[0], preset.colorB1[1], preset.colorB1[2]) },
      colorB2: { value: new THREE.Vector3(preset.colorB2[0], preset.colorB2[1], preset.colorB2[2]) }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D waterTexture;
      uniform float rippleStrength;
      uniform vec2 resolution;
      uniform float time;
      uniform vec3 colorA1;
      uniform vec3 colorA2;
      uniform vec3 colorB1;
      uniform vec3 colorB2;
      varying vec2 vUv;
      
      float S(float a, float b, float t) {
        return smoothstep(a, b, t);
      }
      
      mat2 Rot(float a) {
        float s = sin(a);
        float c = cos(a);
        return mat2(c, -s, s, c);
      }
      
      float noise(vec2 p) {
        vec2 ip = floor(p);
        vec2 fp = fract(p);
        float a = fract(sin(dot(ip, vec2(12.9898, 78.233))) * 43758.5453);
        float b = fract(sin(dot(ip + vec2(1.0, 0.0), vec2(12.9898, 78.233))) * 43758.5453);
        float c = fract(sin(dot(ip + vec2(0.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453);
        float d = fract(sin(dot(ip + vec2(1.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453);
        
        fp = fp * fp * (3.0 - 2.0 * fp);
        
        return mix(mix(a, b, fp.x), mix(c, d, fp.x), fp.y);
      }
      
      void main() {
        float waterHeight = texture2D(waterTexture, vUv).r;
        
        float step = 1.0 / resolution.x;
        vec2 distortion = vec2(
          texture2D(waterTexture, vec2(vUv.x + step, vUv.y)).r - texture2D(waterTexture, vec2(vUv.x - step, vUv.y)).r,
          texture2D(waterTexture, vec2(vUv.x, vUv.y + step)).r - texture2D(waterTexture, vec2(vUv.x, vUv.y - step)).r
        ) * rippleStrength * 5.0;
        
        vec2 tuv = vUv + distortion;
        tuv -= 0.5;
        
        float ratio = resolution.x / resolution.y;
        tuv.y *= 1.0/ratio;
        
        vec3 layer1 = mix(colorA1, colorA2, S(-0.3, 0.2, (tuv*Rot(radians(-5.0))).x));
        vec3 layer2 = mix(colorB1, colorB2, S(-0.3, 0.2, (tuv*Rot(radians(-5.0))).x));
        vec3 finalComp = mix(layer1, layer2, S(0.5, -0.3, tuv.y));
        
        float noiseValue = noise(tuv * 20.0 + time * 0.1) * 0.03;
        finalComp += vec3(noiseValue);
        
        float vignette = 1.0 - smoothstep(0.5, 1.5, length(tuv * 1.5));
        finalComp *= mix(0.95, 1.0, vignette);
        
        gl_FragColor = vec4(finalComp, 1.0);
      }
    `
  }

  const geometry = new THREE.PlaneGeometry(window.innerWidth, window.innerHeight)
  backgroundMaterial = new THREE.ShaderMaterial({
    uniforms: backgroundShader.uniforms,
    vertexShader: backgroundShader.vertexShader,
    fragmentShader: backgroundShader.fragmentShader
  })

  const mesh = new THREE.Mesh(geometry, backgroundMaterial)
  scene.add(mesh)
}

const setupAutoDrops = () => {
  if (autoDropsInterval) {
    clearInterval(autoDropsInterval)
  }

  if (settings.autoDrops) {
    autoDropsInterval = setInterval(() => {
      if (!settings.autoDrops) return
      const x = Math.random() * window.innerWidth
      const y = Math.random() * window.innerHeight
      addRipple(x, y, settings.autoDropIntensity)
    }, settings.autoDropInterval)
  }
}

const addRipple = (x: number, y: number, strength = 1.0) => {
  const { resolution, rippleRadius } = settings
  const normalizedX = x / window.innerWidth
  const normalizedY = 1.0 - y / window.innerHeight
  const texX = Math.floor(normalizedX * resolution)
  const texY = Math.floor(normalizedY * resolution)
  const radius = rippleRadius
  const radiusSquared = radius * radius

  for (let i = -radius; i <= radius; i++) {
    for (let j = -radius; j <= radius; j++) {
      const distanceSquared = i * i + j * j
      if (distanceSquared <= radiusSquared) {
        const posX = texX + i
        const posY = texY + j
        if (posX >= 0 && posX < resolution && posY >= 0 && posY < resolution) {
          const index = posY * resolution + posX
          const distance = Math.sqrt(distanceSquared)
          const rippleValue = Math.cos(((distance / radius) * Math.PI) / 2) * strength
          waterBuffers.previous[index] += rippleValue
        }
      }
    }
  }
}

const onMouseMove = (ev: MouseEvent) => {
  const rect = renderer.domElement.getBoundingClientRect()
  const x = ev.clientX - rect.left
  const y = ev.clientY - rect.top

  const now = performance.now()
  if (now - mouseThrottleTime < 16) return
  mouseThrottleTime = now

  const dx = x - lastMousePosition.x
  const dy = y - lastMousePosition.y
  const distSquared = dx * dx + dy * dy

  if (distSquared > 5) {
    addRipple(x, y, settings.mouseIntensity)
    lastMousePosition.x = x
    lastMousePosition.y = y
  }
}

const onTouchMove = (ev: TouchEvent) => {
  ev.preventDefault()
  const rect = renderer.domElement.getBoundingClientRect()
  const touch = ev.touches[0]
  const x = touch.clientX - rect.left
  const y = touch.clientY - rect.top

  const now = performance.now()
  if (now - mouseThrottleTime < 16) return
  mouseThrottleTime = now

  const dx = x - lastMousePosition.x
  const dy = y - lastMousePosition.y
  const distSquared = dx * dx + dy * dy

  if (distSquared > 5) {
    addRipple(x, y, settings.mouseIntensity)
    lastMousePosition.x = x
    lastMousePosition.y = y
  }
}

const onResize = () => {
  const width = window.innerWidth
  const height = window.innerHeight

  camera.left = -width / 2
  camera.right = width / 2
  camera.top = height / 2
  camera.bottom = -height / 2
  camera.updateProjectionMatrix()

  renderer.setSize(width, height)

  if (backgroundMaterial) {
    backgroundMaterial.uniforms.resolution.value.set(width, height)
  }

  if (scene.children[0] instanceof THREE.Mesh) {
    scene.children[0].geometry.dispose()
    scene.children[0].geometry = new THREE.PlaneGeometry(width, height)
  }
}

const updateWaterSimulation = () => {
  const { current, previous } = waterBuffers
  const { damping, tension, resolution } = settings
  const safeTension = Math.min(tension, 0.05)
  const chunkSize = 256

  for (let chunkY = 1; chunkY < resolution - 1; chunkY += chunkSize) {
    const endY = Math.min(chunkY + chunkSize, resolution - 1)
    for (let chunkX = 1; chunkX < resolution - 1; chunkX += chunkSize) {
      const endX = Math.min(chunkX + chunkSize, resolution - 1)
      for (let i = chunkY; i < endY; i++) {
        for (let j = chunkX; j < endX; j++) {
          const index = i * resolution + j
          const top = previous[index - resolution]
          const bottom = previous[index + resolution]
          const left = previous[index - 1]
          const right = previous[index + 1]
          current[index] = (top + bottom + left + right) / 2 - current[index]
          current[index] = current[index] * damping + previous[index] * (1 - damping)
          current[index] += (0 - previous[index]) * safeTension
          current[index] = Math.max(-1.0, Math.min(1.0, current[index]))
        }
      }
    }
  }

  [waterBuffers.current, waterBuffers.previous] = [waterBuffers.previous, waterBuffers.current]
  waterTexture.image.data = waterBuffers.current
  waterTexture.needsUpdate = true
}

const render = () => {
  updateWaterSimulation()

  if (backgroundMaterial) {
    backgroundMaterial.uniforms.rippleStrength.value = settings.rippleStrength
    backgroundMaterial.uniforms.time.value += clock.getDelta()
  }

  renderer.render(scene, camera)
}

const tick = () => {
  frameCount = (frameCount || 0) + 1
  render()
  requestAnimationFrame(tick)
}

onMounted(() => {
  if (process.client) {
    init()
  }
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('resize', onResize)
    if (autoDropsInterval) {
      clearInterval(autoDropsInterval)
    }
    if (container.value) {
      container.value.removeChild(renderer.domElement)
    }
    renderer.dispose()
  }
})
</script>

<template>
  <div ref="container" class="fixed top-0 left-0 w-full h-full pointer-events-none"></div>
</template>

<style scoped>
canvas {
  @apply fixed top-0 left-0 w-full h-full -z-10;
}
</style> 
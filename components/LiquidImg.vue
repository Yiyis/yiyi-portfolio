<template>
    <div class="container">
      <div class="canvas-container mx-auto w-[600px] h-[400px]" ref="canvasContainer"></div>
      <button @click="handlePrev">Prev</button>
      <button @click="handleNext">Next</button>
    </div>
</template>
  
<script setup>
import { onMounted, ref } from 'vue'
import HoverEffect from 'hover-effect'


const currentIndex = ref(0)

const canvasContainer = ref(null)
let myAnimation = null

const image1Src = '/image1.jpg'
const image2Src = '/image2.jpg'


const displacementSrc = '/displacement.jpg' 

onMounted(() => {
myAnimation = new HoverEffect({
    parent: canvasContainer.value,
    image1: image1Src,
    image2: image2Src,
    displacementImage: displacementSrc,
    intensity1: 0.4,
    intensity2: 0.4,
    angle1: -1,
    angle2: -1
})
})

const handlePrev = () => {
myAnimation?.previous?.()
}
const handleNext = () => {
myAnimation?.next?.()
}
</script>
  
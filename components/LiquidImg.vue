<template>
    <div class="container">
      <div class="canvas-container mx-auto w-[600px] h-[400px]" ref="canvasContainer"></div>
      <button @click="handlePrev">Prev</button>
      <button @click="handleNext">Next</button>
    </div>
</template>
  
<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import HoverEffect from 'hover-effect'
import type { SanityDocument } from "@sanity/client"
import imageUrlBuilder from "@sanity/image-url"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"
import { useSanity } from '#imports'

const props = defineProps<{
  posts: SanityDocument[]
}>()

const sanity = useSanity()
const imageBuilder = imageUrlBuilder({
  projectId: '6eizuiyn',
  dataset: 'production'
})
const urlFor = (source: SanityImageSource) => 
  imageBuilder.image(source)
    .auto('format')
    .fit('max')
    .url()

const currentIndex = ref(0)
const canvasContainer = ref<HTMLElement | null>(null)
let myAnimation: HoverEffect | null = null

const displacementSrc = '/displacement.jpg'

const currentImage = computed(() => {
  const post = props.posts[currentIndex.value]
  return post?.image ? urlFor(post.image) || '' : ''
})

const nextImage = computed(() => {
  const post = props.posts[currentIndex.value + 1]
  return post?.image ? urlFor(post.image) || '' : ''
})

onMounted(() => {
  if (!canvasContainer.value) return
  
  myAnimation = new HoverEffect({
    parent: canvasContainer.value,
    image1: currentImage.value || '/placeholder.png',
    image2: nextImage.value || '/placeholder.png',
    displacementImage: displacementSrc,
    intensity1: 0.4,
    intensity2: 0.4,
    angle1: -1,
    angle2: -1
  })
})

const handlePrev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
    myAnimation?.previous?.()
  }
}

const handleNext = () => {
  if (currentIndex.value < props.posts.length - 1) {
    currentIndex.value++
    myAnimation?.next?.()
  }
}
</script>
  
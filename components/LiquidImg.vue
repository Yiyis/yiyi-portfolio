<template>
    <div class="w-full max-w-4xl mx-auto h-[600px] relative overflow-hidden">
        <div class="canvas-container mx-auto w-full h-full" ref="canvasContainer"></div>
    </div>
    <div class="w-full max-w-4xl mx-auto mt-8">
        <nav class="flex justify-between items-center gap-4">
        <button
            @click="handlePrev"
            class="text-black px-5 py-2 transition-opacity"
        >
            Prev
        </button>
        <button
            @click="handleNext"
            class="text-black px-5 py-2 transition-opacity"
        >
            Next
        </button>
        </nav>
    </div>
</template>
  
<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import HoverEffect from 'hover-effect'
import type { SanityDocument } from "@sanity/client"
import imageUrlBuilder from "@sanity/image-url"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"

const props = defineProps<{
  posts: SanityDocument[]
}>()

const imageBuilder = imageUrlBuilder({
  projectId: '6eizuiyn',
  dataset: 'production'
})
const urlFor = (source: SanityImageSource) => 
  imageBuilder.image(source)
    .auto('format')
    .fit('clip')
    .width(896)
    .height(600)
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
    hover: false,
    intensity: 0.3,
    imagesRatio: 600 / 868,
  })
})

const handlePrev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
  } else {
    currentIndex.value = props.posts.length - 1
  }
  myAnimation?.previous?.()
}

const handleNext = () => {
  if (currentIndex.value < props.posts.length - 1) {
    currentIndex.value++
  } else {
    currentIndex.value = 0
  }
  myAnimation?.next?.()
}
</script>
  
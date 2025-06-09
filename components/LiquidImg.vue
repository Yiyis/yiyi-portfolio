<template>
    <div class="fixed top-1/2 -translate-y-1/2 left-10 z-10">
        <TransitionGroup 
            name="fade" 
            tag="div" 
            class="relative"
        >
            <div 
                v-for="(post, index) in posts" 
                :key="post._id"
                v-show="currentIndex === index"
                class="absolute inset-0 flex flex-col gap-4"
            >
                <div class="text-2xl font-light">{{ post.projectType }}</div>
                <div class="text-8xl font-medium uppercase">{{ post.title }}</div>
                
            </div>
        </TransitionGroup>
    </div>
    
    <div class="w-full max-w-4xl mx-auto h-[600px] relative overflow-hidden">
        <div class="canvas-container mx-auto w-full h-full liquid-image" ref="canvasContainer"></div>
    </div>

    <div class="w-full max-w-4xl mx-auto mt-8">
        <nav class="flex justify-between items-center gap-4">
        <button
            @click="handlePrev"
            class="relative inline-block px-5 py-2 text-black transition-all duration-700 ease-out hover:text-black/75 focus:after:w-full after:content-[''] after:absolute after:top-1/2 after:left-0 after:h-[1px] after:w-0 after:bg-black after:transition-all after:duration-700 after:ease-out hover:after:w-full"
        >
            Previous Project
        </button>
        <button
            @click="handleNext"
            class="relative inline-block px-5 py-2 text-black transition-all duration-700 ease-out hover:text-black/75 focus:after:w-full after:content-[''] after:absolute after:top-1/2 after:left-0 after:h-[1px] after:w-0 after:bg-black after:transition-all after:duration-700 after:ease-out hover:after:w-full"
        >
            Next Project
        </button>
        </nav>
    </div>
</template>
  
<script setup lang="ts">
import { onMounted, ref, computed, watch } from 'vue'
import HoverEffect from 'hover-effect'
import type { SanityDocument } from "@sanity/client"
import imageUrlBuilder from "@sanity/image-url"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"
import { useSanity } from '#imports'

const props = defineProps<{
  posts: SanityDocument[]
}>()

const { projectId, dataset } = useSanity().client.config()
const imageBuilder = imageUrlBuilder({
  projectId: projectId || '',
  dataset: dataset || ''
})

const urlFor = (source: SanityImageSource) => {
  if (!source) return ''
  return imageBuilder.image(source)
    .auto('format')
    .fit('clip')
    .width(896)
    .height(600)
    .url()
}

const currentIndex = ref(0)
const canvasContainer = ref<HTMLElement | null>(null)
let myAnimation: HoverEffect | null = null

const displacementSrc = '/displacement.jpg'

const currentImage = computed(() => {
  const post = props.posts[currentIndex.value]
  const imageUrl = post?.image?.url || ''
  console.log('Current image URL:', imageUrl)
  return imageUrl
})

const nextImage = computed(() => {
  const nextIndex = currentIndex.value + 1 >= props.posts.length ? 0 : currentIndex.value + 1
  const post = props.posts[nextIndex]
  const imageUrl = post?.image?.url || ''
  console.log('Next image URL:', imageUrl)
  return imageUrl
})

const initHoverEffect = () => {
  if (!canvasContainer.value) return
  
  if (myAnimation) {
    const oldCanvas = canvasContainer.value.querySelector('canvas')
    if (oldCanvas) {
      oldCanvas.remove()
    }
  }
  
  myAnimation = new HoverEffect({
    parent: canvasContainer.value,
    image1: currentImage.value || '/placeholder.png',
    image2: nextImage.value || '/placeholder.png',
    displacementImage: displacementSrc,
    hover: false,
    intensity: 0.3,
    imagesRatio: 600 / 868,
  })
}

onMounted(() => {
  initHoverEffect()
})

watch([currentImage, nextImage], () => {
  initHoverEffect()
})

const handlePrev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
  } else {
    currentIndex.value = props.posts.length - 1
  }
}

const handleNext = () => {
  if (currentIndex.value < props.posts.length - 1) {
    currentIndex.value++
  } else {
    currentIndex.value = 0
  }
}
</script>
  
<style scoped>
@keyframes liquid-shape {
  0% {
    border-radius: 55% 45% 35% 65% / 55% 35% 65% 45%;
  }
  25% {
    border-radius: 45% 55% 65% 35% / 45% 55% 35% 55%;
  }
  50% {
    border-radius: 50% 50% 40% 60% / 40% 60% 40% 60%;
  }
  75% {
    border-radius: 45% 55% 65% 35% / 55% 45% 35% 65%;
  }
  100% {
    border-radius: 55% 45% 35% 65% / 55% 35% 65% 45%;
  }
}

.liquid-image {
  animation: liquid-shape 12s ease-in-out infinite;
  overflow: hidden;
  -webkit-mask-image: radial-gradient(ellipse at center, white 65%, transparent 75%);
  mask-image: radial-gradient(ellipse at center, white 65%, transparent 75%);
  -webkit-mask-size: 120% 120%;
  mask-size: 120% 120%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  transform-origin: center;
  transition: all 0.3s ease;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
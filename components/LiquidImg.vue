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
        <div 
            class="canvas-container mx-auto w-full h-full transition-all duration-1000 ease-out" 
            ref="canvasContainer"
            :class="{
                'distortion-active': isTransitioning,
                'distortion-next': transitionDirection === 'next',
                'distortion-prev': transitionDirection === 'prev'
            }"
        ></div>
    </div>

    <div class="w-full max-w-4xl mx-auto mt-8">
        <nav class="flex justify-between items-center gap-4">
        <button
            @click="handlePrev"
            :disabled="isTransitioning"
            class="relative inline-block px-5 py-2 text-black transition-all duration-700 ease-out hover:text-black/75 focus:after:w-full after:content-[''] after:absolute after:top-1/2 after:left-0 after:h-[1px] after:w-0 after:bg-black after:transition-all after:duration-700 after:ease-out hover:after:w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
            Previous Project
        </button>
        <button
            @click="handleNext"
            :disabled="isTransitioning"
            class="relative inline-block px-5 py-2 text-black transition-all duration-700 ease-out hover:text-black/75 focus:after:w-full after:content-[''] after:absolute after:top-1/2 after:left-0 after:h-[1px] after:w-0 after:bg-black after:transition-all after:duration-700 after:ease-out hover:after:w-full disabled:opacity-50 disabled:cursor-not-allowed"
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
const isTransitioning = ref(false)
const transitionDirection = ref<'next' | 'prev' | null>(null)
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
    intensity: 0.7,
    imagesRatio: 600 / 868,
  })
}

const performTransition = async (direction: 'next' | 'prev') => {
  if (isTransitioning.value) return
  
  isTransitioning.value = true
  transitionDirection.value = direction
  
  // Get the correct image pair BEFORE updating the index
  let startImage, endImage
  
  if (direction === 'next') {
    // For next: start from current, go to next
    startImage = currentImage.value || '/placeholder.png'
    endImage = nextImage.value || '/placeholder.png'
  } else {
    // For previous: start from current, go to previous
    startImage = currentImage.value || '/placeholder.png'
    // Get the previous image in the sequence
    const prevIndex = currentIndex.value > 0 ? currentIndex.value - 1 : props.posts.length - 1
    const prevPost = props.posts[prevIndex]
    endImage = prevPost?.image?.url || '/placeholder.png'
  }
  
  // Start the distortion animation with the correct image pair
  if (myAnimation) {
    // Create a temporary HoverEffect with the correct images for this transition
    const tempAnimation = new HoverEffect({
      parent: canvasContainer.value!,
      image1: startImage,
      image2: endImage,
      displacementImage: displacementSrc,
      hover: false,
      intensity: 0.7,
      imagesRatio: 600 / 868,
    })
    
    // Start the transition
    tempAnimation.next()
    
    // Let the HoverEffect complete naturally
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Clean up the temporary animation
    const oldCanvas = canvasContainer.value?.querySelector('canvas')
    if (oldCanvas) {
      oldCanvas.remove()
    }
    
    // Update myAnimation reference
    myAnimation = tempAnimation
  }
  
  // Update the index AFTER the animation completes
  if (direction === 'next') {
    if (currentIndex.value < props.posts.length - 1) {
      currentIndex.value++
    } else {
      currentIndex.value = 0
    }
  } else {
    if (currentIndex.value > 0) {
      currentIndex.value--
    } else {
      currentIndex.value = props.posts.length - 1
    }
  }
  
  // Reset transition state
  isTransitioning.value = false
  transitionDirection.value = null
  
  // Reinitialize the hover effect with new images for the next transition
  initHoverEffect()
}

const updateHoverEffectImages = () => {
  if (!myAnimation || !canvasContainer.value) return
  
  try {
    // Since HoverEffect doesn't have updateImages method, we'll use a smoother reinitialization
    // Keep the old canvas until the new one is ready to prevent blank state
    
    // For HoverEffect: image1 should be the starting image (currently visible), 
    // image2 should be the destination image (what we're transitioning to)
    let image1, image2
    
    if (transitionDirection.value === 'prev') {
      // For previous: we're transitioning FROM current image TO the image that comes BEFORE current
      // So image1 should be current (starting), image2 should be the previous image in sequence
      image1 = currentImage.value || '/placeholder.png'
      
      // Get the image that comes BEFORE the current one in the sequence
      // If we're going previous, we want to show the image that was before the current one
      const currentPost = props.posts[currentIndex.value]
      const currentImageUrl = currentPost?.image?.url || '/placeholder.png'
      
      // Find the previous image in the sequence (the one we want to transition TO)
      const prevIndex = currentIndex.value > 0 ? currentIndex.value - 1 : props.posts.length - 1
      const prevPost = props.posts[prevIndex]
      const prevImageUrl = prevPost?.image?.url || '/placeholder.png'
      
      // For previous: start from current, transition to previous
      image1 = currentImageUrl  // Starting image (current)
      image2 = prevImageUrl     // Destination image (previous)
    } else {
      // For next: we're transitioning FROM current image TO next image
      // So image1 should be current (starting), image2 should be next (destination)
      image1 = currentImage.value || '/placeholder.png'
      image2 = nextImage.value || '/placeholder.png'
    }
    
    // Create new instance first
    const newAnimation = new HoverEffect({
      parent: canvasContainer.value,
      image1: image1,
      image2: image2,
      displacementImage: displacementSrc,
      hover: false,
      intensity: 0.7,
      imagesRatio: 600 / 868,
    })
    
    // Only remove old canvas after new one is ready
    const oldCanvas = canvasContainer.value.querySelector('canvas')
    if (oldCanvas && newAnimation) {
      // Small delay to ensure new canvas is fully rendered
      setTimeout(() => {
        oldCanvas.remove()
      }, 50)
    }
    
    myAnimation = newAnimation
  } catch (error) {
    console.warn('Failed to create new HoverEffect, falling back to reinitialization:', error)
    // Fallback to original method if creation fails
    initHoverEffect()
  }
}

onMounted(() => {
  initHoverEffect()
})

watch([currentImage, nextImage], () => {
  if (!isTransitioning.value) {
    initHoverEffect()
  }
})

const handlePrev = () => {
  performTransition('prev')
}

const handleNext = () => {
  performTransition('next')
}
</script>
  
<style scoped>
@keyframes distortion-wave {
  0% {
    transform: scale(1) rotate(0deg);
  }
  25% {
    transform: scale(1.02) rotate(0.5deg);
  }
  50% {
    transform: scale(1.05) rotate(1deg);
  }
  75% {
    transform: scale(1.02) rotate(0.5deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
  }
}

.canvas-container {
  position: relative;
  background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  -webkit-mask-image: radial-gradient(ellipse at center, white 60%, transparent 85%);
  mask-image: radial-gradient(ellipse at center, white 60%, transparent 85%);
  -webkit-mask-size: 200% 200%;
  mask-size: 200% 200%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  transform-origin: center;
  transition: all 0.5s ease-out;
}

.distortion-active {
  animation: distortion-wave 1s ease-out;
}

.distortion-next {
  animation: distortion-wave 1s ease-out;
}

.distortion-prev {
  animation: distortion-wave 1s ease-out reverse;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Enhanced button states during transition */
button:disabled {
  transform: scale(0.95);
  transition: all 0.3s ease;
}
</style>
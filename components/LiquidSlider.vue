<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { SanityDocument } from "@sanity/client"
import imageUrlBuilder from "@sanity/image-url"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"

const props = defineProps<{
  posts: SanityDocument[]
}>()

const { projectId, dataset } = useSanity().client.config()
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null

const currentIndex = ref(0)

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % props.posts.length
}

const prevSlide = () => {
  currentIndex.value = (currentIndex.value - 1 + props.posts.length) % props.posts.length
}
</script>

<template>
  <div class="w-full max-w-4xl mx-auto h-[600px] relative overflow-hidden">
    <!-- Slides -->
    <div class="relative w-full h-full">
      <TransitionGroup name="slide">
        <div
          v-for="(post, index) in posts"
          :key="post._id"
          v-show="index === currentIndex"
          class="absolute inset-0 w-full h-full"
        >
          <NuxtImg
            :src="urlFor(post.image)?.width(1920).height(1080).url()"
            :alt="post.title"
            class="w-full h-full object-cover liquid-image"
            loading="eager"
          />
          <div class="absolute top-10 left-0 text-black">
            <h2 class="text-6xl font-serif mb-4">{{ post.title }}</h2>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <!-- Navigation -->
    <nav class="absolute top-1/2 -translate-y-1/2 w-full z-10">
      <button
        @click="prevSlide"
        class="absolute left-[10vw] bg-black text-white px-5 py-4 transition-opacity hover:opacity-70"
      >
        Prev
      </button>
      <button
        @click="nextSlide"
        class="absolute right-[10vw] bg-black text-white px-5 py-4 transition-opacity hover:opacity-70"
      >
        Next
      </button>
    </nav>
  </div>
</template>

<style scoped>
/* Only keeping the necessary custom styles that can't be done with Tailwind */
@keyframes liquid-shape {
  0%, 100% {
    border-radius: 35% 65% 55% 45% / 45% 35% 65% 55%;
  }
  25% {
    border-radius: 55% 45% 65% 35% / 35% 55% 45% 65%;
  }
  50% {
    border-radius: 40% 60% 70% 30% / 60% 40% 30% 70%;
  }
  75% {
    border-radius: 70% 30% 40% 60% / 30% 70% 60% 40%;
  }
}

.liquid-image {
  animation: liquid-shape 15s ease-in-out infinite;
  overflow: hidden;
  -webkit-mask-image: radial-gradient(ellipse at center, white 60%, transparent 70%);
  mask-image: radial-gradient(ellipse at center, white 60%, transparent 70%);
  -webkit-mask-size: cover;
  mask-size: cover;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
}

/* Slide transitions */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.8s ease;
}

.slide-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.slide-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}

@media (max-width: 53em) {
  .main-nav {
    @apply top-auto bottom-12;
  }
}
</style> 
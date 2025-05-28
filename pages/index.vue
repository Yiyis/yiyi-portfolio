<script setup lang="ts">
import type { SanityDocument } from "@sanity/client";
import WaterRipple from '~/components/WaterRipple.vue'
import LiquidSlider from '~/components/LiquidSlider.vue'
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

const POSTS_QUERY = groq`*[
  _type == "post"
  && defined(slug.current)
]|order(publishedAt desc)[0...12]{
  _id,
  title,
  slug,
  publishedAt,
  "image": image.asset->{
    _id,
    url,
    metadata
  }
}`;

const { data: posts } = await useSanityQuery<SanityDocument[]>(POSTS_QUERY);
const { projectId, dataset } = useSanity().client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null;

// Debug log
console.log('Posts data:', posts);
</script>

<template>
  <div class="min-h-screen text-white relative overflow-hidden flex flex-col">
    <WaterRipple />
    <!-- Navigation -->
    <nav class="flex items-center justify-between p-8 relative z-10">
      <NuxtImg src="/assets/images/logo_white.png" alt="Logo" class="h-20" />

      <div class="flex items-center space-x-8 text-sm">
        <a href="#" class="hover:opacity-70 transition-opacity">
          About
        </a>
        <a href="#" class="border-b border-white pb-1">
          Selected works
        </a>
      </div>
    </nav>

    <main class="flex-1 relative z-10">
      <LiquidSlider v-if="posts" :posts="posts" />
    </main>

    <!-- Footer -->
    <footer class="container p-8 relative z-10">
      <p class="text-sm">Yiyi Shao</p>
    </footer>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
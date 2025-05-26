<script setup lang="ts">
import type { SanityDocument } from "@sanity/client";
import WaterRipple from '~/components/WaterRipple.vue'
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
  image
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

    <main class="flex-1 container mx-auto p-8 relative z-10">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <article v-for="post in posts" :key="post._id" 
          class="group relative overflow-hidden rounded-lg bg-black/20 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02]">
          <nuxt-link :to="`/${post.slug.current}`" class="block">
            <div class="aspect-[4/3] relative overflow-hidden">
              <img
                v-if="post.image && urlFor(post.image)"
                :src="urlFor(post.image)!.width(800).height(600).url()"
                :alt="post.title"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div v-else class="w-full h-full bg-gradient-to-br from-purple-900/50 to-blue-900/50 flex items-center justify-center">
                <span class="text-4xl">📷</span>
              </div>
            </div>
            <div class="p-6">
              <h2 class="text-xl font-semibold mb-2 line-clamp-2">{{ post.title }}</h2>
              <p class="text-sm text-white/70">{{ new Date(post.publishedAt).toLocaleDateString() }}</p>
            </div>
          </nuxt-link>
        </article>
      </div>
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
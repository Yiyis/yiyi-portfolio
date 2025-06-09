<script setup lang="ts">
import type { SanityDocument } from "@sanity/client";
import WaterRipple from '~/components/WaterRipple.vue'
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import Logo from '~/components/Logo.vue';
import LiquidImg from '~/components/LiquidImg.vue';

const POSTS_QUERY = groq`*[
  _type == "post"
  && defined(slug.current)
]|order(publishedAt desc)[0...12]{
  _id,
  title,
  projectType,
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
  <div class="min-h-screen text-black relative overflow-hidden flex flex-col">
    <WaterRipple />
    <!-- Navigation -->
    <nav class="flex items-center justify-between p-8 relative z-10">
      <Logo class="h-20" />

      <div class="flex items-center space-x-8 text-sm">
        <a href="#" class="hover:opacity-70 transition-opacity">
          About
        </a>
      </div>
    </nav>

    <main class="flex-1 relative z-10">
      <LiquidImg v-if="posts" :posts="posts"/>
    </main>

    <!-- Footer -->
    <footer class="p-8 relative z-10 flex items-center justify-between w-full">
      <p class="text-sm">Yiyi Shao</p>
      <div class="flex items-end text-sm flex-col">
        <a 
          href="mailto:yolandayiyishao@gmail.com" 
          class="relative inline-block hover:opacity-70 transition-opacity group"
          aria-label="Send me an email at yolandayiyishao@gmail.com"
          rel="noopener noreferrer"
        >
          <span class="relative">
            Email
            <span class="absolute -left-4 top-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]" aria-hidden="true">↗</span>
          </span>
        </a>
        <a 
          href="https://www.linkedin.com/in/yiyishao/" 
          target="_blank" 
          rel="noopener noreferrer" 
          class="relative inline-block hover:opacity-70 transition-opacity group"
          aria-label="Visit my LinkedIn profile (opens in new tab)"
        >
          <span class="relative">
            LinkedIn
            <span class="absolute -left-4 top-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]" aria-hidden="true">↗</span>
          </span>
        </a>
        <a 
          href="https://www.instagram.com/yiyigoeswild/" 
          target="_blank" 
          rel="noopener noreferrer" 
          class="relative inline-block hover:opacity-70 transition-opacity group"
          aria-label="Visit my Instagram profile (opens in new tab)"
        >
          <span class="relative">
            Instagram
            <span class="absolute -left-4 top-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]" aria-hidden="true">↗</span>
          </span>
        </a>
      </div>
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
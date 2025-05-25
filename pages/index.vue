<script setup lang="ts">
import type { SanityDocument } from "@sanity/client";
import WaterRipple from '~/components/WaterRipple.vue'

const POSTS_QUERY = groq`*[
  _type == "post"
  && defined(slug.current)
]|order(publishedAt desc)[0...12]{_id, title, slug, publishedAt}`;

const { data: posts } = await useSanityQuery<SanityDocument[]>(POSTS_QUERY);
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

    <main class="flex-1 container mx-auto max-w-3xl p-8 relative z-10">
      <h1 class="text-4xl font-bold mb-8">Posts</h1>
      <ul class="flex flex-col gap-y-4">
        <li v-for="post in posts" :key="post._id" class="hover:underline">
          <nuxt-link :to="`/${post.slug.current}`">
            <h2 class="text-xl font-semibold">{{ post.title }}</h2>
            <p>{{ new Date(post.publishedAt).toLocaleDateString() }}</p>
          </nuxt-link>
        </li>
      </ul>
    </main>

    <!-- Footer -->
    <footer class="container p-8 relative z-10">
      <p class="text-sm">Yiyi Shao</p>
    </footer>
  </div>
</template>
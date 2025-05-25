// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  modules: [
    '@nuxt/image',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/sanity',
    '@nuxtjs/sitemap'
  ],
  sanity: {
    projectId: "6eizuiyn",
    dataset: "production",
  },
  devtools: { enabled: true }
})
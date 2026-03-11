export default defineNuxtConfig({
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'military-secret-key-change-in-production',
    databaseUrl: process.env.DATABASE_URL,
    public: {}
  },
  nitro: {
    experimental: { wasm: false }
  },
  app: {
    head: {
      title: 'АРМ Путевые листы',
      meta: [{ name: 'description', content: 'Автоматизированное рабочее место учёта путевых листов' }],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Oswald:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600&display=swap' }
      ]
    }
  }
})

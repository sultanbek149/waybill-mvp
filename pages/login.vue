<template>
  <div class="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
    <!-- Background pattern -->
    <div class="absolute inset-0 bg-grid-army bg-grid-sm opacity-40 pointer-events-none" />
    <div class="absolute inset-0 scan-line opacity-30 pointer-events-none" />

    <!-- Corner decorations -->
    <div class="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-army-border opacity-60" />
    <div class="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-army-border opacity-60" />
    <div class="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-army-border opacity-60" />
    <div class="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-army-border opacity-60" />

    <div class="w-full max-w-md relative z-10">
      <!-- Header -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-army-panel border-2 border-army-green rounded-sm mb-4 shadow-army-glow">
          <svg class="w-10 h-10 text-army-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
        </div>
        <h1 class="font-display text-3xl font-bold tracking-wider text-army-bright uppercase text-shadow-army">
          АРМ Автослужба
        </h1>
        <p class="font-mono text-xs text-army-muted tracking-widest mt-2 uppercase">
          Авторизованный доступ · Ввод учётных данных
        </p>
      </div>

      <!-- Form card -->
      <div class="mil-panel relative">
        <div class="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-army-light" />
        <div class="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-army-light" />
        <div class="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-army-light" />
        <div class="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-army-light" />

        <div class="mil-panel-header">
          <div class="w-2 h-2 bg-army-light rounded-full animate-pulse" />
          <span class="mil-label">Идентификация пользователя</span>
        </div>

        <form @submit.prevent="handleLogin" class="p-6 space-y-5">
          <div>
            <label class="mil-label block mb-1.5">Учётная запись (Email)</label>
            <input
              v-model="form.email"
              type="email"
              class="mil-input"
              placeholder="user@mil.local"
              autocomplete="username"
              required
            />
          </div>

          <div>
            <label class="mil-label block mb-1.5">Пароль</label>
            <input
              v-model="form.password"
              type="password"
              class="mil-input"
              placeholder="••••••••"
              autocomplete="current-password"
              required
            />
          </div>

          <div v-if="error" class="flex items-center gap-2 px-3 py-2 bg-rust/10 border border-rust/40 rounded-sm">
            <span class="text-alert text-sm">⚠</span>
            <span class="font-mono text-xs text-red-300">{{ error }}</span>
          </div>

          <button type="submit" :disabled="loading" class="mil-btn-primary w-full justify-center py-3">
            <svg v-if="loading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <span>{{ loading ? 'Проверка...' : 'Войти в систему' }}</span>
          </button>
        </form>

        <!-- Demo hint -->
        <div class="px-6 pb-5 border-t border-army-border pt-4">
          <p class="mil-label text-center mb-2">Тестовый доступ</p>
          <div class="space-y-1 font-mono text-xs text-army-muted text-center">
            <div>superadmin@mil.local <span class="text-army-green">/</span> Admin1234!</div>
            <div>dispatcher@mil.local <span class="text-army-green">/</span> Admin1234!</div>
            <div>driver@mil.local <span class="text-army-green">/</span> Admin1234!</div>
          </div>
        </div>
      </div>

      <p class="text-center font-mono text-xs text-army-border mt-6 tracking-widest uppercase">
        Несанкционированный доступ запрещён
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { login, user } = useAuth()
if (user.value) await navigateTo('/dashboard')

const form = reactive({ email: '', password: '' })
const error = ref('')
const loading = ref(false)

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await login(form.email, form.password)
  } catch (e: any) {
    error.value = e?.data?.message || 'Ошибка подключения к серверу'
  } finally {
    loading.value = false
  }
}
</script>

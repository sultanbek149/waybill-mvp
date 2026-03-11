<template>
  <div class="min-h-screen flex">
    <!-- Sidebar -->
    <aside class="w-64 flex-shrink-0 bg-army-darker border-r border-army-border flex flex-col"
           style="min-height:100vh">
      <!-- Logo -->
      <div class="px-4 py-5 border-b border-army-border">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-army-green border border-army-mid flex items-center justify-center rounded-sm">
            <svg class="w-5 h-5 text-army-bright" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <div>
            <div class="font-display font-bold text-army-bright text-sm tracking-wider uppercase">АРМ Автослужба</div>
            <div class="font-mono text-xs text-army-muted tracking-widest">v1.0 MVP</div>
          </div>
        </div>
      </div>

      <!-- Nav -->
      <nav class="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
        <template v-for="group in navGroups" :key="group.label">
          <div v-if="showGroup(group)" class="mt-4 first:mt-0">
            <div class="px-3 py-1 font-mono text-xs text-army-muted tracking-widest uppercase mb-1">
              {{ group.label }}
            </div>
            <template v-for="item in group.items" :key="item.path">
              <NuxtLink
                v-if="canSee(item)"
                :to="item.path"
                class="flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-body transition-all duration-150 group"
                :class="isActive(item.path)
                  ? 'bg-army-green/20 text-army-bright border-l-2 border-army-light'
                  : 'text-army-pale hover:bg-army-panel hover:text-army-bright border-l-2 border-transparent'"
              >
                <span class="text-base" :class="isActive(item.path) ? 'text-army-light' : 'text-army-muted group-hover:text-army-pale'">
                  {{ item.icon }}
                </span>
                <span class="flex-1">{{ item.label }}</span>
                <span v-if="item.badge" class="mil-badge bg-alert/20 border-alert/50 text-red-300 text-xs">
                  {{ item.badge }}
                </span>
              </NuxtLink>
            </template>
          </div>
        </template>
      </nav>

      <!-- User info -->
      <div class="border-t border-army-border p-4">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 bg-army-panel border border-army-border rounded-sm flex items-center justify-center">
            <span class="font-mono text-xs text-army-light">{{ userInitials }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-xs font-display text-army-text truncate">{{ user?.name }}</div>
            <div class="text-xs font-mono text-army-muted">{{ roleLabel }}</div>
          </div>
          <button @click="logout" class="text-army-muted hover:text-red-400 transition-colors" title="Выйти">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <main class="flex-1 flex flex-col min-w-0">
      <!-- Top bar -->
      <header class="h-12 flex items-center px-6 border-b border-army-border bg-army-darker/50 flex-shrink-0">
        <div class="flex-1 font-mono text-xs text-army-muted tracking-widest uppercase">
          {{ currentPageTitle }}
        </div>
        <div class="font-mono text-xs text-army-muted">
          {{ now }}
        </div>
      </header>

      <!-- Content -->
      <div class="flex-1 overflow-auto p-6">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const { user, logout, isRole } = useAuth()
const route = useRoute()

const now = ref('')
onMounted(() => {
  const tick = () => {
    const d = new Date()
    now.value = d.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'medium' })
  }
  tick()
  setInterval(tick, 1000)
})

const navGroups = [
  {
    label: 'Оперативный учёт',
    roles: null,
    items: [
      { path: '/dashboard', label: 'Сводка', icon: '⊞', roles: null },
      { path: '/waybills', label: 'Путевые листы', icon: '📋', roles: null },
      { path: '/fuel', label: 'Топливо', icon: '⛽', roles: ['SUPER_ADMIN','ADMIN','DISPATCHER'] },
      { path: '/map', label: 'Карта маршрутов', icon: '🗺', roles: null },
    ]
  },
  {
    label: 'Автопарк',
    roles: ['SUPER_ADMIN','ADMIN','DISPATCHER'],
    items: [
      { path: '/cars', label: 'Автомобили', icon: '🚛', roles: ['SUPER_ADMIN','ADMIN','DISPATCHER'] },
      { path: '/drivers', label: 'Водители', icon: '👤', roles: ['SUPER_ADMIN','ADMIN'] },
      { path: '/maintenance', label: 'Тех. обслуживание', icon: '🔧', roles: ['SUPER_ADMIN','ADMIN','DISPATCHER'] },
    ]
  },
  {
    label: 'Аналитика',
    roles: ['SUPER_ADMIN','ADMIN'],
    items: [
      { path: '/reports', label: 'Отчёты', icon: '📊', roles: ['SUPER_ADMIN','ADMIN'] },
    ]
  },
  {
    label: 'Администрирование',
    roles: ['SUPER_ADMIN'],
    items: [
      { path: '/users', label: 'Пользователи', icon: '👥', roles: ['SUPER_ADMIN'] },
    ]
  },
]

const canSee = (item: any) => !item.roles || isRole(...item.roles)
const showGroup = (group: any) => !group.roles || isRole(...group.roles)

const isActive = (path: string) => {
  if (path === '/dashboard') return route.path === path
  return route.path.startsWith(path)
}

const currentPageTitle = computed(() => {
  const all = navGroups.flatMap(g => g.items)
  return all.find(i => isActive(i.path))?.label || 'АРМ Автослужба'
})

const userInitials = computed(() => {
  return user.value?.name?.split(' ').map((w: string) => w[0]).slice(0, 2).join('') || '?'
})

const roleLabel = computed(() => {
  const map: Record<string, string> = {
    SUPER_ADMIN: 'Супер Админ',
    ADMIN: 'Администратор',
    DISPATCHER: 'Диспетчер',
    DRIVER: 'Водитель',
  }
  return map[user.value?.role] || user.value?.role
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-3 flex-wrap">
      <div class="flex gap-2">
        <button v-for="s in statuses" :key="s.v" @click="filter = s.v"
          class="mil-btn text-xs py-1.5" :class="filter === s.v ? 'mil-btn-primary' : 'mil-btn-ghost'">
          {{ s.l }}
        </button>
      </div>
      <div class="ml-auto">
        <NuxtLink v-if="canDispatch()" to="/waybills/new" class="mil-btn-primary">+ Создать путевой лист</NuxtLink>
      </div>
    </div>

    <div class="mil-panel">
      <div class="mil-panel-header"><span class="mil-label">Журнал путевых листов</span></div>
      <table class="mil-table">
        <thead><tr>
          <th>Номер</th><th>Дата</th><th>Автомобиль</th><th>Водитель</th><th>Маршрут</th><th>Топливо</th><th>Пробег</th><th>Статус</th><th></th>
        </tr></thead>
        <tbody>
          <tr v-for="wb in waybills" :key="wb.id">
            <td><span class="font-mono text-xs text-army-light font-bold">{{ wb.number }}</span></td>
            <td class="font-mono text-xs text-army-muted">{{ fmtDate(wb.date) }}</td>
            <td class="text-xs">{{ wb.car?.brand }} <span class="font-mono text-army-light">{{ wb.car?.plateNumber }}</span></td>
            <td class="text-xs">{{ wb.driver?.name }}</td>
            <td class="text-xs text-army-muted max-w-32 truncate">{{ wb.routeStart || '—' }} → {{ wb.routeEnd || '—' }}</td>
            <td class="font-mono text-xs">
              <span class="text-army-light">+{{ wb.fuelAdded }}</span>
              <span v-if="wb.fuelConsumed" class="text-red-400"> / -{{ wb.fuelConsumed?.toFixed(1) }}</span>
              л
            </td>
            <td class="font-mono text-xs">
              {{ wb.startMileage.toLocaleString() }}
              <span v-if="wb.endMileage"> → {{ wb.endMileage.toLocaleString() }}</span>
            </td>
            <td><span class="mil-badge text-xs" :class="statusBadge(wb.status)">{{ statusLabel(wb.status) }}</span></td>
            <td><NuxtLink :to="`/waybills/${wb.id}`" class="text-army-light hover:text-army-bright font-mono text-xs">→</NuxtLink></td>
          </tr>
          <tr v-if="!waybills.length"><td colspan="9" class="text-center font-mono text-xs text-army-muted py-8">Нет путевых листов</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
const { canDispatch } = useAuth()
const filter = ref('')
const statuses = [
  { v: '', l: 'Все' }, { v: 'ACTIVE', l: 'Активные' },
  { v: 'CLOSED', l: 'Закрытые' }, { v: 'CANCELLED', l: 'Отменённые' }
]
const url = computed(() => `/api/waybills${filter.value ? `?status=${filter.value}` : ''}`)
const { data, refresh } = await useFetch(url)
const waybills = computed(() => (data.value as any[]) || [])
const fmtDate = (d: string) => new Date(d).toLocaleDateString('ru-RU')
const statusBadge = (s: string) => ({ ACTIVE: 'bg-army-green/20 border-army-green/40 text-army-pale', CLOSED: 'bg-army-border/40 border-army-border text-army-muted', CANCELLED: 'bg-rust/20 border-rust/40 text-red-300', DRAFT: 'bg-info/20 border-info/40 text-blue-300' }[s] || '')
const statusLabel = (s: string) => ({ ACTIVE: 'Активен', CLOSED: 'Закрыт', CANCELLED: 'Отменён', DRAFT: 'Черновик' }[s] || s)
</script>

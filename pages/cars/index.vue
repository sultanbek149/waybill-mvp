<template>
  <div class="space-y-4">
    <div class="flex items-center gap-4">
      <div class="flex gap-2">
        <button v-for="s in statuses" :key="s.v"
          @click="filter = s.v"
          class="mil-btn text-xs py-1.5"
          :class="filter === s.v ? 'mil-btn-primary' : 'mil-btn-ghost'">
          {{ s.l }}
        </button>
      </div>
      <div class="ml-auto">
        <button v-if="canManage()" @click="showForm = true" class="mil-btn-primary">+ Добавить авто</button>
      </div>
    </div>

    <div class="mil-panel">
      <div class="mil-panel-header">
        <span class="mil-label">Автопарк</span>
        <span class="ml-2 font-mono text-xs text-army-muted">({{ cars.length }})</span>
      </div>
      <table class="mil-table">
        <thead><tr>
          <th>Гос. номер</th><th>Марка / Модель</th><th>Год</th><th>Топливо</th><th>Пробег</th><th>Статус</th><th>ТО</th><th></th>
        </tr></thead>
        <tbody>
          <tr v-for="car in cars" :key="car.id">
            <td><span class="font-mono text-army-light font-bold">{{ car.plateNumber }}</span></td>
            <td class="font-display text-army-bright">{{ car.brand }} {{ car.model }}</td>
            <td class="font-mono text-xs text-army-muted">{{ car.year }}</td>
            <td>
              <div class="flex items-center gap-2">
                <div class="flex-1 h-1.5 bg-army-darker rounded-full max-w-20">
                  <div class="h-full rounded-full transition-all" :class="fuelColor(car)"
                    :style="`width:${Math.min(100, (car.fuelBalance/car.tankCapacity)*100)}%`" />
                </div>
                <span class="font-mono text-xs">{{ car.fuelBalance.toFixed(0) }}л</span>
              </div>
            </td>
            <td class="font-mono text-xs">{{ car.totalMileage.toLocaleString() }} км</td>
            <td>
              <span class="mil-badge text-xs" :class="statusBadge(car.status)">{{ statusLabel(car.status) }}</span>
            </td>
            <td>
              <div v-for="alert in (car.maintenanceAlerts || [])" :key="alert.type"
                class="mil-badge text-xs mb-0.5"
                :class="alert.overdue ? 'bg-rust/20 border-rust/40 text-red-300' : 'bg-warn/20 border-warn/40 text-yellow-300'">
                {{ alert.type }}{{ alert.overdue ? '!' : '' }}
              </div>
            </td>
            <td>
              <NuxtLink :to="`/cars/${car.id}`" class="text-army-light hover:text-army-bright text-xs font-mono">→</NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add car modal -->
    <div v-if="showForm" class="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div class="mil-panel w-full max-w-lg">
        <div class="mil-panel-header">
          <span class="mil-label">Добавить автомобиль</span>
          <button @click="showForm = false" class="ml-auto text-army-muted hover:text-army-bright">✕</button>
        </div>
        <form @submit.prevent="createCar" class="p-5 space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div><label class="mil-label block mb-1">Марка</label><input v-model="form.brand" class="mil-input" placeholder="КамАЗ" required /></div>
            <div><label class="mil-label block mb-1">Модель</label><input v-model="form.model" class="mil-input" placeholder="5320" required /></div>
            <div><label class="mil-label block mb-1">Гос. номер</label><input v-model="form.plateNumber" class="mil-input" placeholder="001 АА 01" required /></div>
            <div><label class="mil-label block mb-1">Год</label><input v-model.number="form.year" type="number" class="mil-input" placeholder="2020" required /></div>
            <div><label class="mil-label block mb-1">Тип топлива</label>
              <select v-model="form.fuelType" class="mil-select">
                <option value="DIESEL">Дизель</option>
                <option value="GASOLINE">Бензин</option>
                <option value="GAS">Газ</option>
                <option value="ELECTRIC">Электро</option>
              </select>
            </div>
            <div><label class="mil-label block mb-1">Объём бака (л)</label><input v-model.number="form.tankCapacity" type="number" class="mil-input" placeholder="250" required /></div>
            <div><label class="mil-label block mb-1">Остаток топлива (л)</label><input v-model.number="form.fuelBalance" type="number" class="mil-input" placeholder="0" /></div>
            <div><label class="mil-label block mb-1">Пробег (км)</label><input v-model.number="form.totalMileage" type="number" class="mil-input" placeholder="0" /></div>
          </div>
          <div v-if="error" class="text-red-400 font-mono text-xs">{{ error }}</div>
          <div class="flex gap-3 pt-2">
            <button type="submit" class="mil-btn-primary flex-1">Добавить</button>
            <button type="button" @click="showForm = false" class="mil-btn-ghost flex-1">Отмена</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { canManage } = useAuth()
const filter = ref('')
const showForm = ref(false)
const error = ref('')

const statuses = [
  { v: '', l: 'Все' },
  { v: 'ACTIVE', l: 'Активные' },
  { v: 'MAINTENANCE', l: 'На ТО' },
  { v: 'INACTIVE', l: 'Неактивные' },
]

const url = computed(() => `/api/cars${filter.value ? `?status=${filter.value}` : ''}`)
const { data, refresh } = await useFetch(url)
const cars = computed(() => (data.value as any[]) || [])

const form = reactive({ brand: '', model: '', plateNumber: '', year: new Date().getFullYear(), fuelType: 'DIESEL', tankCapacity: 100, fuelBalance: 0, totalMileage: 0 })

async function createCar() {
  error.value = ''
  try {
    await $fetch('/api/cars', { method: 'POST', body: form })
    showForm.value = false
    Object.assign(form, { brand: '', model: '', plateNumber: '', year: new Date().getFullYear(), fuelType: 'DIESEL', tankCapacity: 100, fuelBalance: 0, totalMileage: 0 })
    await refresh()
  } catch (e: any) { error.value = e?.data?.message || 'Ошибка' }
}

const fuelColor = (car: any) => {
  const pct = car.fuelBalance / car.tankCapacity
  if (pct > 0.5) return 'bg-army-green'
  if (pct > 0.2) return 'bg-warn'
  return 'bg-alert'
}
const statusBadge = (s: string) => ({
  'ACTIVE': 'bg-army-green/20 border-army-green/40 text-army-pale',
  'MAINTENANCE': 'bg-warn/20 border-warn/40 text-yellow-300',
  'INACTIVE': 'bg-army-border/40 border-army-border text-army-muted',
}[s] || '')
const statusLabel = (s: string) => ({ ACTIVE: 'Активен', MAINTENANCE: 'На ТО', INACTIVE: 'Неактивен' }[s] || s)
</script>

<template>
  <div class="space-y-6">
    <!-- Stats grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="stat in stats" :key="stat.label" class="mil-panel p-4 relative overflow-hidden">
        <div class="absolute top-0 left-0 w-3 h-3 border-t border-l border-army-light opacity-60" />
        <div class="mil-label mb-1">{{ stat.label }}</div>
        <div class="font-display text-3xl font-bold" :class="stat.color">{{ stat.value }}</div>
        <div class="text-xs font-mono text-army-muted mt-1">{{ stat.sub }}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Active waybills -->
      <div class="mil-panel">
        <div class="mil-panel-header">
          <div class="w-2 h-2 bg-army-light rounded-full animate-pulse" />
          <span class="mil-label">Активные путевые листы</span>
          <div class="ml-auto">
            <NuxtLink to="/waybills/new" v-if="canDispatch()" class="mil-btn-primary text-xs px-3 py-1">+ Создать</NuxtLink>
          </div>
        </div>
        <div class="p-0">
          <div v-if="!activeWaybills.length" class="p-6 text-center font-mono text-xs text-army-muted">
            Активных путевых листов нет
          </div>
          <table v-else class="mil-table">
            <thead><tr>
              <th>Номер</th><th>Авто</th><th>Водитель</th><th>Дата</th>
            </tr></thead>
            <tbody>
              <tr v-for="wb in activeWaybills" :key="wb.id" @click="navigateTo(`/waybills/${wb.id}`)" class="cursor-pointer">
                <td><span class="font-mono text-xs text-army-light">{{ wb.number }}</span></td>
                <td class="text-xs">{{ wb.car?.brand }} {{ wb.car?.plateNumber }}</td>
                <td class="text-xs">{{ wb.driver?.name?.split(' ')[0] }}</td>
                <td class="font-mono text-xs text-army-muted">{{ fmtDate(wb.date) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TO Alerts -->
      <div class="mil-panel">
        <div class="mil-panel-header">
          <div class="w-2 h-2 rounded-full" :class="toAlerts.length ? 'bg-warn animate-pulse' : 'bg-army-muted'" />
          <span class="mil-label">Уведомления ТО</span>
        </div>
        <div class="p-4">
          <div v-if="!toAlerts.length" class="text-center font-mono text-xs text-army-muted py-4">
            Нет автомобилей, требующих ТО
          </div>
          <div v-for="item in toAlerts" :key="item.car.id" class="mb-3 last:mb-0">
            <div class="flex items-start gap-3 p-3 rounded-sm border"
              :class="item.alerts.some((a:any) => a.overdue) ? 'bg-rust/10 border-rust/40' : 'bg-warn/10 border-warn/40'">
              <span class="text-lg mt-0.5">{{ item.alerts.some((a:any) => a.overdue) ? '🔴' : '🟡' }}</span>
              <div>
                <div class="font-display text-sm text-army-bright">
                  {{ item.car.brand }} {{ item.car.model }} · {{ item.car.plateNumber }}
                </div>
                <div v-for="alert in item.alerts" :key="alert.type" class="font-mono text-xs mt-1"
                  :class="alert.overdue ? 'text-red-400' : 'text-yellow-400'">
                  {{ alert.type }}: {{ alert.overdue ? `ПРОСРОЧЕНО на ${Math.abs(alert.kmLeft)} км` : `через ${alert.kmLeft} км` }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent fuel ops -->
    <div class="mil-panel">
      <div class="mil-panel-header">
        <span class="mil-label">Последние операции с топливом</span>
        <NuxtLink to="/fuel" class="ml-auto text-xs font-mono text-army-light hover:text-army-bright">все →</NuxtLink>
      </div>
      <table class="mil-table">
        <thead><tr>
          <th>Время</th><th>Авто</th><th>Тип</th><th>Кол-во, л</th><th>Остаток, л</th><th>Оператор</th>
        </tr></thead>
        <tbody>
          <tr v-for="op in fuelOps" :key="op.id">
            <td class="font-mono text-xs text-army-muted">{{ fmtDateTime(op.createdAt) }}</td>
            <td class="text-xs">{{ op.car?.brand }} {{ op.car?.plateNumber }}</td>
            <td>
              <span class="mil-badge" :class="op.type === 'REFUEL' ? 'bg-army-green/20 border-army-green/40 text-army-pale' : 'bg-rust/20 border-rust/40 text-red-300'">
                {{ op.type === 'REFUEL' ? '+ Заправка' : '- Расход' }}
              </span>
            </td>
            <td class="font-mono text-sm font-bold" :class="op.type === 'REFUEL' ? 'text-army-light' : 'text-red-400'">
              {{ op.type === 'REFUEL' ? '+' : '-' }}{{ op.amount.toFixed(1) }}
            </td>
            <td class="font-mono text-xs">{{ op.balanceAfter.toFixed(1) }}</td>
            <td class="text-xs text-army-muted">{{ op.operator?.name }}</td>
          </tr>
          <tr v-if="!fuelOps.length">
            <td colspan="6" class="text-center font-mono text-xs text-army-muted py-6">Нет операций</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
const { canDispatch } = useAuth()

const { data: summary } = await useFetch('/api/reports?type=summary')
const { data: waybillsData } = await useFetch('/api/waybills?status=ACTIVE')
const { data: toData } = await useFetch('/api/maintenance?alerts=true')
const { data: fuelData } = await useFetch('/api/fuel')

const activeWaybills = computed(() => (waybillsData.value as any[]) || [])
const toAlerts = computed(() => (toData.value as any[]) || [])
const fuelOps = computed(() => ((fuelData.value as any[]) || []).slice(0, 8))
const s = computed(() => (summary.value as any) || {})

const stats = computed(() => [
  { label: 'Всего автомобилей', value: s.value.totalCars || 0, sub: `активных: ${s.value.activeCars || 0}`, color: 'text-army-bright' },
  { label: 'Путевых листов', value: s.value.totalWaybills || 0, sub: `в работе: ${s.value.activeWaybills || 0}`, color: 'text-army-pale' },
  { label: 'Уведомлений ТО', value: toAlerts.value.length, sub: toAlerts.value.some((a:any) => a.alerts?.some((x:any) => x.overdue)) ? 'есть просроченные!' : 'всё в норме', color: toAlerts.value.length ? 'text-yellow-400' : 'text-army-pale' },
  { label: 'Заправка сегодня', value: `${(s.value.fuelRefueledToday || 0).toFixed(0)} л`, sub: 'суммарно по парку', color: 'text-army-light' },
])

const fmtDate = (d: string) => new Date(d).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
const fmtDateTime = (d: string) => new Date(d).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
</script>

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Users
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@mil.local' },
    update: {},
    create: {
      email: 'superadmin@mil.local',
      passwordHash: await bcrypt.hash('Admin1234!', 10),
      role: 'SUPER_ADMIN',
      name: 'Системный Администратор',
      phone: '+7 700 000 0001',
    }
  })

  const admin = await prisma.user.upsert({
    where: { email: 'admin@mil.local' },
    update: {},
    create: {
      email: 'admin@mil.local',
      passwordHash: await bcrypt.hash('Admin1234!', 10),
      role: 'ADMIN',
      name: 'Нач. Автослужбы Петров А.В.',
      phone: '+7 700 000 0002',
    }
  })

  const dispatcher = await prisma.user.upsert({
    where: { email: 'dispatcher@mil.local' },
    update: {},
    create: {
      email: 'dispatcher@mil.local',
      passwordHash: await bcrypt.hash('Admin1234!', 10),
      role: 'DISPATCHER',
      name: 'Диспетчер Смирнова Е.И.',
      phone: '+7 700 000 0003',
    }
  })

  const driverUser = await prisma.user.upsert({
    where: { email: 'driver@mil.local' },
    update: {},
    create: {
      email: 'driver@mil.local',
      passwordHash: await bcrypt.hash('Admin1234!', 10),
      role: 'DRIVER',
      name: 'Водитель Иванов С.П.',
      phone: '+7 700 000 0004',
    }
  })

  // Cars
  const car1 = await prisma.car.upsert({
    where: { plateNumber: '001 АА 01' },
    update: {},
    create: {
      brand: 'КамАЗ',
      model: '5320',
      plateNumber: '001 АА 01',
      year: 2018,
      fuelType: 'DIESEL',
      tankCapacity: 250,
      fuelBalance: 120,
      totalMileage: 45200,
      lastTo1Mileage: 40000,
      lastTo2Mileage: 30000,
      lastTo3Mileage: 0,
      status: 'ACTIVE',
    }
  })

  const car2 = await prisma.car.upsert({
    where: { plateNumber: '002 АА 01' },
    update: {},
    create: {
      brand: 'УАЗ',
      model: 'Патриот',
      plateNumber: '002 АА 01',
      year: 2020,
      fuelType: 'GASOLINE',
      tankCapacity: 68,
      fuelBalance: 30,
      totalMileage: 28600,
      lastTo1Mileage: 20000,
      lastTo2Mileage: 0,
      lastTo3Mileage: 0,
      status: 'ACTIVE',
    }
  })

  const car3 = await prisma.car.upsert({
    where: { plateNumber: '003 АА 01' },
    update: {},
    create: {
      brand: 'ГАЗель',
      model: 'Next',
      plateNumber: '003 АА 01',
      year: 2021,
      fuelType: 'DIESEL',
      tankCapacity: 90,
      fuelBalance: 15,
      totalMileage: 12400,
      lastTo1Mileage: 10000,
      lastTo2Mileage: 0,
      lastTo3Mileage: 0,
      status: 'MAINTENANCE',
    }
  })

  // Drivers
  const driver1 = await prisma.driver.upsert({
    where: { licenseNumber: 'KZ-001-2019' },
    update: {},
    create: {
      userId: driverUser.id,
      licenseNumber: 'KZ-001-2019',
      licenseCategory: 'C',
      licenseExpiry: new Date('2027-06-15'),
      name: 'Иванов Сергей Петрович',
      phone: '+7 700 000 0004',
    }
  })

  const driver2 = await prisma.driver.upsert({
    where: { licenseNumber: 'KZ-002-2020' },
    update: {},
    create: {
      licenseNumber: 'KZ-002-2020',
      licenseCategory: 'BC',
      licenseExpiry: new Date('2026-11-20'),
      name: 'Захаров Михаил Дмитриевич',
      phone: '+7 701 000 0005',
    }
  })

  // Sample closed waybill
  const wb = await prisma.waybill.create({
    data: {
      number: 'ПЛ-2024-001',
      carId: car1.id,
      driverId: driver1.id,
      createdById: dispatcher.id,
      date: new Date('2024-12-01'),
      startMileage: 45000,
      endMileage: 45200,
      fuelStart: 100,
      fuelAdded: 50,
      fuelEnd: 120,
      fuelConsumed: 30,
      routeStart: 'Парк №1, Алматы',
      routeEnd: 'Объект №5, Алматинская обл.',
      startLat: 43.238949,
      startLng: 76.889709,
      endLat: 43.648949,
      endLng: 77.289709,
      status: 'CLOSED',
    }
  })

  await prisma.fuelOperation.create({
    data: {
      carId: car1.id,
      waybillId: wb.id,
      type: 'REFUEL',
      amount: 50,
      balanceBefore: 100,
      balanceAfter: 150,
      operatorId: dispatcher.id,
      notes: 'Заправка на АЗС',
    }
  })

  await prisma.maintenance.create({
    data: {
      carId: car1.id,
      type: 'TO1',
      mileageAtService: 40000,
      nextServiceMileage: 50000,
      serviceDate: new Date('2024-10-15'),
      cost: 25000,
      description: 'Замена масла, фильтры',
      performedById: admin.id,
    }
  })

  console.log('✓ Seed complete')
  console.log('─────────────────────────────')
  console.log('Тестовые учётные записи:')
  console.log('  superadmin@mil.local  / Admin1234!')
  console.log('  admin@mil.local       / Admin1234!')
  console.log('  dispatcher@mil.local  / Admin1234!')
  console.log('  driver@mil.local      / Admin1234!')
}

main().catch(console.error).finally(() => prisma.$disconnect())

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.booking.deleteMany();
  await prisma.cabin.deleteMany();
  await prisma.service.deleteMany();

  const cabins = [
    { name: 'Стандарт', description: 'Уютный номер с двуспальной кроватью и панорамным окном. 28м², 2-3 гостя. Включено: завтрак, СПА, парковка.', capacity: 2, pricePerNight: 9500, imageUrl: '/images/cabin1.jpg' },
    { name: 'Джуниор Сюит', description: 'Просторный номер с зоной отдыха и ванной с тёплым полом. 34м², 2-4 гостя. Вид на буковую рощу.', capacity: 4, pricePerNight: 12000, imageUrl: '/images/cabin2.jpg' },
    { name: 'Премиум Сюит', description: 'Роскошный номер с ванной 4.5м², диваном и кресло-кроватью для всей семьи. 42м², до 5 гостей.', capacity: 5, pricePerNight: 16000, imageUrl: '/images/cabin3.jpg' },
    { name: 'Люкс', description: 'Двухкомнатный номер с отдельной спальней и гостиной, двумя санузлами. 46м², 5 гостей.', capacity: 5, pricePerNight: 22000, imageUrl: '/images/cabin4.jpg' },
    { name: 'Кедровое шале', description: 'Отдельный домик в окружении вековых сосен. Камин, терраса с видом на хребет. До 4 человек.', capacity: 4, pricePerNight: 18000, imageUrl: '/images/cabin5.jpg' },
    { name: 'Домик у реки Пхия', description: 'Компактный домик у горной реки. Засыпайте под шум воды. Идеален для пары.', capacity: 2, pricePerNight: 11000, imageUrl: '/images/cabin6.jpg' },
    { name: 'Шале с панорамой водопадов', description: 'Просторный домик для компании: два этажа, кухня-гостиная в лофт-стиле, мангальная зона.', capacity: 6, pricePerNight: 25000, imageUrl: '/images/cabin7.jpg' },
    { name: 'Таёжный лофт', description: 'Номер-домик в фирменном лофт-стиле: кирпич, дерево, панорамное окно. Включено: СПА с бассейном и джакузи.', capacity: 3, pricePerNight: 14000, imageUrl: '/images/cabin8.jpg' },
  ];

  const services = [
    { name: 'Джип-тур к Софийским водопадам', description: 'Экстремальная поездка по горным тропам. ~3 часа, уровень: лёгкий. Гид, фото-стопы.', price: 2500, imageUrl: '/images/cabin5.jpg' },
    { name: 'Конная прогулка по ущелью', description: 'Маршрут верхом вдоль реки Пхия. 1,5 часа, инструктор, экипировка включены.', price: 1800, imageUrl: '/images/cabin6.jpg' },
    { name: 'Экскурсия: Аланский храм и обсерватория', description: 'Поездка к XI веку: храм + Главная астрофизическая обсерватория РАН. Весь день.', price: 1500, imageUrl: '/images/cabin7.jpg' },
    { name: 'СПА-день: хамам + сауна + джакузи', description: 'СПА-комплекс: турецкий хамам, финская сауна, отапливаемый бассейн, терраса.', price: 2000, imageUrl: '/images/spa-home.jpg' },
  ];

  const createdCabins = [];
  for (const c of cabins) createdCabins.push(await prisma.cabin.create({ data: c }));
  for (const s of services) await prisma.service.create({ data: s });

  const demoBookings = [
    { idx: 0, in: '2026-12-23', out: '2026-12-25', name: 'Иван Иванов',     phone: '+7 (928) 555-12-34' },
    { idx: 1, in: '2026-12-26', out: '2026-12-28', name: 'Мария Петрова',   phone: '+7 (916) 111-22-33' },
    { idx: 2, in: '2026-12-29', out: '2027-01-01', name: 'Сергей Сидоров',  phone: '+7 (903) 777-88-99' },
    { idx: 3, in: '2027-01-02', out: '2027-01-05', name: 'Анна Козлова',    phone: '+7 (921) 333-44-55' },
    { idx: 4, in: '2027-01-06', out: '2027-01-08', name: 'Дмитрий Волков',  phone: '+7 (925) 999-00-11' },
    { idx: 5, in: '2027-01-09', out: '2027-01-12', name: 'Елена Смирнова',  phone: '+7 (917) 222-33-44' },
    { idx: 6, in: '2027-01-13', out: '2027-01-15', name: 'Олег Новиков',    phone: '+7 (905) 666-77-88' },
    { idx: 7, in: '2027-01-16', out: '2027-01-19', name: 'Татьяна Морозова',phone: '+7 (962) 444-55-66' },
  ];

  for (const b of demoBookings) {
    const cabin = createdCabins[b.idx];
    const nights = Math.round((new Date(b.out) - new Date(b.in)) / 86400000);
    await prisma.booking.create({
      data: {
        cabinId: cabin.id,
        guestName: b.name,
        guestPhone: b.phone,
        checkInDate: new Date(b.in),
        checkOutDate: new Date(b.out),
        totalPrice: nights * cabin.pricePerNight,
      },
    });
  }

  console.log('✅ База наполнена: 8 домиков, 4 услуги, 8 демо-броней (разные даты)');
}

main().catch(console.error).finally(() => prisma.$disconnect());
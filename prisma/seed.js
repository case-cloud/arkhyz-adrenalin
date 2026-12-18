require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.booking.deleteMany();
  await prisma.cabin.deleteMany();
  await prisma.service.deleteMany();

  const cabins = [
    { name: 'Стандарт', description: 'Уютный номер с двуспальной кроватью и панорамным окном. 28м², 2-3 гостя. Включено: завтрак, СПА, парковка.', capacity: 2, pricePerNight: 9500, imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800' },
    { name: 'Джуниор Сюит', description: 'Просторный номер с выделенной зоной отдыха и просторной ванной. 34м², 2-4 гостя. Вид на буковую рощу.', capacity: 4, pricePerNight: 12000, imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800' },
    { name: 'Премиум Сюит', description: 'Роскошный номер с ванной 4.5м², диваном и кресло-кроватью для всей семьи. 42м², до 5 гостей.', capacity: 5, pricePerNight: 16000, imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800' },
    { name: 'Люкс', description: 'Двухкомнатный номер с отдельной спальней и гостиной, двумя санузлами. 46м², 5 гостей.', capacity: 5, pricePerNight: 22000, imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800' },
    { name: 'Кедровое шале', description: 'Отдельный домик в окружении вековых сосен. Камин, терраса с видом на хребет. До 4 человек.', capacity: 4, pricePerNight: 18000, imageUrl: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800' },
    { name: 'Домик у реки Пхия', description: 'Компактный домик у горной реки. Засыпайте под шум воды. Идеален для пары.', capacity: 2, pricePerNight: 11000, imageUrl: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800' },
    { name: 'Шале с панорамой водопадов', description: 'Просторный домик для компании: два этажа, кухня-гостиная в лофт-стиле, мангальная зона.', capacity: 6, pricePerNight: 25000, imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800' },
    { name: 'Таёжный лофт', description: 'Номер-домик в фирменном лофт-стиле: кирпич, дерево, панорамное окно. Включено: СПА с бассейном и джакузи.', capacity: 3, pricePerNight: 14000, imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800' },
  ];

  const services = [
    { name: 'Джип-тур к Софийским водопадам', description: 'Экстремальная поездка по горным тропам. ~3 часа, уровень: лёгкий. Гид, фото-стопы.', price: 2500, imageUrl: 'https://images.unsplash.com/photo-1533240332313-0db49b459ad6?w=800' },
    { name: 'Конная прогулка по ущелью', description: 'Маршрут верхом вдоль реки Пхия. 1,5 часа, инструктор, экипировка включены.', price: 1800, imageUrl: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=800' },
    { name: 'Экскурсия: Аланский храм и обсерватория', description: 'Поездка к XI веку: храм + Главная астрофизическая обсерватория РАН. Весь день.', price: 1500, imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800' },
    { name: 'СПА-день: хамам + сауна + джакузи', description: 'СПА-комплекс: турецкий хамам, финская сауна, отапливаемый бассейн, терраса.', price: 2000, imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800' },
  ];

  for (const c of cabins) await prisma.cabin.create({ data: c });
  for (const s of services) await prisma.service.create({ data: s });

  await prisma.booking.create({
    data: {
      cabinId: 1,
      guestName: 'Иван Иванов',
      guestPhone: '+7 (928) 555-12-34',
      checkInDate: new Date('2026-12-15'),
      checkOutDate: new Date('2026-12-18'),
      totalPrice: 3 * 9500,
    },
  });

  console.log('✅ База наполнена: 8 домиков, 4 услуги, 1 демо-бронь');
}

main().catch(console.error).finally(() => prisma.$disconnect());
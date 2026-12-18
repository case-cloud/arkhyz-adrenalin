const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { getNightsCount, calcTotalPrice } = require('../utils/pricing');
const { validateName, validatePhone } = require('../utils/validators');
const prisma = new PrismaClient();

// Занятые периоды домика (для блокировки дат в календаре)
router.get('/cabins/:id/booked', async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { cabinId: Number(req.params.id), status: 'CONFIRMED' },
    select: { checkInDate: true, checkOutDate: true },
  });
  res.json(bookings.map(b => ({
    checkIn: b.checkInDate.toISOString().slice(0, 10),
    checkOut: b.checkOutDate.toISOString().slice(0, 10),
  })));
});

// Создание брони с проверкой пересечений (anti-overbooking по ТЗ)
router.post('/bookings', async (req, res) => {
  const { cabinId, checkInDate, checkOutDate, guestName, guestPhone } = req.body;

  // 1. Валидация дат: выезд строго > заезда
  const nights = getNightsCount(checkInDate, checkOutDate);
  if (!nights) return res.status(400).json({ ok: false, message: 'Дата выезда должна быть позже даты заезда' });

  // 2. Валидация имени и телефона
  if (!validateName(guestName)) return res.status(400).json({ ok: false, message: 'Имя: только буквы' });
  const phone = validatePhone(guestPhone);
  if (!phone) return res.status(400).json({ ok: false, message: 'Неверный формат телефона. Пример: +7 (928) 555-12-34' });

  // 3. Домик существует?
  const cabin = await prisma.cabin.findUnique({ where: { id: Number(cabinId) } });
  if (!cabin) return res.status(404).json({ ok: false, message: 'Домик не найден' });

  // 4. Проверка пересечений (псевдокод из ТЗ)
  const conflict = await prisma.booking.findFirst({
    where: {
      cabinId: Number(cabinId),
      status: 'CONFIRMED',
      checkInDate: { lt: new Date(checkOutDate) },
      checkOutDate: { gt: new Date(checkInDate) },
    },
  });
  if (conflict) {
    return res.status(409).json({ ok: false, message: 'К сожалению, выбранные даты для этого домика уже заняты. Пожалуйста, выберите другие даты.' });
  }

  // 5. Сохраняем
  const booking = await prisma.booking.create({
    data: {
      cabinId: Number(cabinId),
      guestName: guestName.trim(),
      guestPhone: phone,
      checkInDate: new Date(checkInDate),
      checkOutDate: new Date(checkOutDate),
      totalPrice: calcTotalPrice(nights, cabin.pricePerNight),
    },
  });

  res.json({
    ok: true,
    message: `Бронь подтверждена! Ждём вас ${new Date(checkInDate).toLocaleDateString('ru-RU')}`,
    booking: { id: booking.id, nights, total: booking.totalPrice },
  });
});

module.exports = router;
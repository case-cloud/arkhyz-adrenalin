const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { getNightsCount, calcTotalPrice } = require('../utils/pricing');
const { validateName, validatePhone } = require('../utils/validators');
const prisma = new PrismaClient();

/**
 * @swagger
 * /api/cabins/{id}/booked:
 *   get:
 *     summary: Получить занятые даты домика
 *     tags: [Cabins]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Список занятых периодов
 */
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

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Создать бронирование
 *     tags: [Bookings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cabinId, checkInDate, checkOutDate, guestName, guestPhone]
 *             properties:
 *               cabinId: { type: integer, example: 1 }
 *               checkInDate: { type: string, format: date, example: '2026-12-25' }
 *               checkOutDate: { type: string, format: date, example: '2026-12-28' }
 *               guestName: { type: string, example: 'Иван Иванов' }
 *               guestPhone: { type: string, example: '+7 (928) 555-12-34' }
 *     responses:
 *       200:
 *         description: Бронь создана
 *       400:
 *         description: Ошибка валидации
 *       409:
 *         description: Даты заняты (overbooking)
 */
router.post('/bookings', async (req, res) => {
  const { cabinId, checkInDate, checkOutDate, guestName, guestPhone } = req.body;

  const nights = getNightsCount(checkInDate, checkOutDate);
  if (!nights) return res.status(400).json({ ok: false, message: 'Дата выезда должна быть позже даты заезда' });

  if (!validateName(guestName)) return res.status(400).json({ ok: false, message: 'Имя: только буквы' });
  const phone = validatePhone(guestPhone);
  if (!phone) return res.status(400).json({ ok: false, message: 'Неверный формат телефона' });

  const cabin = await prisma.cabin.findUnique({ where: { id: Number(cabinId) } });
  if (!cabin) return res.status(404).json({ ok: false, message: 'Домик не найден' });

  const conflict = await prisma.booking.findFirst({
    where: {
      cabinId: Number(cabinId),
      status: 'CONFIRMED',
      checkInDate: { lt: new Date(checkOutDate) },
      checkOutDate: { gt: new Date(checkInDate) },
    },
  });
  if (conflict) return res.status(409).json({ ok: false, message: 'Выбранные даты уже заняты' });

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
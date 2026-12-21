const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Главная
router.get('/', async (req, res) => {
  const cabins = await prisma.cabin.findMany();
  const services = await prisma.service.findMany();
  res.render('index', { title: 'Park-Hotel Adrenalin — Архыз', cabins, services });
});

// Каталог домиков
router.get('/cabins', async (req, res) => {
  const cabins = await prisma.cabin.findMany();
  res.render('cabins', { title: 'Домики — Adrenalin', cabins });
});

// Страница домика
router.get('/cabins/:id', async (req, res) => {
  const cabin = await prisma.cabin.findUnique({ where: { id: Number(req.params.id) } });
  if (!cabin) return res.status(404).render('404', { title: 'Не найдено' });
  res.render('cabin-detail', { title: cabin.name, cabin });
});

// Форма бронирования
router.get('/cabins/:id/booking', async (req, res) => {
  const cabin = await prisma.cabin.findUnique({ where: { id: Number(req.params.id) } });
  if (!cabin) return res.status(404).render('404', { title: 'Не найдено' });
  res.render('booking', { title: 'Бронирование — ' + cabin.name, cabin });
});

// Каталог услуг
router.get('/services', async (req, res) => {
  const services = await prisma.service.findMany();
  res.render('services', { title: 'Услуги — Adrenalin', services });
});

// Ресторан
router.get('/restaurant', (req, res) => {
  res.render('restaurant', { title: 'Ресторан — Adrenalin' });
});

// СПА
router.get('/spa', (req, res) => {
  res.render('spa', { title: 'СПА-комплекс — Adrenalin' });
});

module.exports = router;
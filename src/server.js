require('dotenv').config();
const express = require('express');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// Подключаем роуты
app.use('/', require('./routes/pages'));
app.use('/api', require('./routes/api'));

app.listen(PORT, () => console.log(`🚀 Сервер: http://localhost:${PORT}`));
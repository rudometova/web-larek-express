import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import { requestLogger, errorLogger } from './middlewares/logger';
import { errorHandler } from './middlewares/errorHandler';

dotenv.config();

const { PORT = 3000, DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek' } = process.env;

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Раздача статических файлов
app.use('/images', express.static(path.join(__dirname, '../public/images')));

// 🔴 Логгер запросов — ДО всех роутов
app.use(requestLogger);

// Подключение к MongoDB
mongoose.connect(DB_ADDRESS)
  .then(() => {
    console.log('✅ Подключено к MongoDB');
  })
  .catch((err) => {
    console.error('❌ Ошибка подключения к MongoDB:', err);
  });

// Роуты
app.use('/product', productRoutes);
app.use('/order', orderRoutes);

// Обработка несуществующих маршрутов (404)
app.use((req, res, next) => {
  const error = new Error('Маршрут не найден');
  (error as any).statusCode = 404;
  next(error);
});

// 🔴 Логгер ошибок — ПОСЛЕ роутов, НО ДО обработчика ошибок
app.use(errorLogger);

// Централизованный обработчик ошибок (должен быть последним)
app.use(errorHandler);

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});
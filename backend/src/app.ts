import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import cookieParser from 'cookie-parser'; // ← перенести выше
import { requestLogger, errorLogger } from './middlewares/logger';
import { errorHandler } from './middlewares/errorHandler';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import authRoutes from './routes/authRoutes';
import uploadRoutes from './routes/uploadRoutes';

dotenv.config();

const { PORT = 3000, DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek' } = process.env;

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Логгер запросов
app.use(requestLogger);

// Раздача статических файлов
app.use('/images', express.static(path.join(__dirname, '../public/images')));

// Подключение к MongoDB
mongoose.connect(DB_ADDRESS)
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('✅ Подключено к MongoDB');
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('❌ Ошибка подключения к MongoDB:', err);
  });

// Роуты
app.use('/product', productRoutes);
app.use('/order', orderRoutes);
app.use('/auth', authRoutes);
app.use('/upload', uploadRoutes);

// Обработка несуществующих маршрутов (404)
app.use((_req, _res, next) => {
  const error = new Error('Маршрут не найден');
  (error as any).statusCode = 404;
  next(error);
});

// Логгер ошибок
app.use(errorLogger);

// Централизованный обработчик ошибок
app.use(errorHandler);

// Запуск сервера
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});

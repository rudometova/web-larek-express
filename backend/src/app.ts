import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import cookieParser from 'cookie-parser';
import { requestLogger, errorLogger } from './middlewares/logger';
import { errorHandler } from './middlewares/errorHandler';
import routes from './routes';

dotenv.config();

const { PORT = 3000, DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek' } = process.env;

const app = express();

interface CustomError extends Error {
  statusCode?: number;
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Логгер запросов
app.use(requestLogger);

// Раздача статических файлов
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Централизованные маршруты
app.use('/', routes);

// Обработка несуществующих маршрутов (404)
app.use((_req, _res, next) => {
  const error: CustomError = new Error('Маршрут не найден');
  error.statusCode = 404;
  next(error);
});

// Логгер ошибок
app.use(errorLogger);

// Централизованный обработчик ошибок
app.use(errorHandler);

// Подключение к MongoDB и запуск сервера
mongoose.connect(DB_ADDRESS)
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('✅ Подключено к MongoDB');
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('❌ Ошибка подключения к MongoDB:', error);
    process.exit(1);
  });

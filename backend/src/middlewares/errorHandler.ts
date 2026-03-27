import { Request, Response, NextFunction } from 'express';
import { CelebrateError } from 'celebrate';

interface MongoError extends Error {
  code?: number;
  keyPattern?: Record<string, number>;
  keyValue?: Record<string, any>;
}

export const errorHandler = (
  err: MongoError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  // Ошибка celebrate
  if (err instanceof CelebrateError) {
    const errorBody = err.details.get('body');
    const message = errorBody?.message || 'Ошибка валидации данных';
    return res.status(400).json({ message });
  }

  // Ошибка дубликата MongoDB (E11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    return res.status(409).json({ message: `Поле ${field} должно быть уникальным` });
  }

  // Ошибка валидации Mongoose
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  // Ошибка каста ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Передан некорректный ID' });
  }

  // Ошибки с собственным статус-кодом
  const statusCode = (err as any).statusCode || 500;
  const message = err.message || 'Внутренняя ошибка сервера';

  return res.status(statusCode).json({ message });
};

export default errorHandler;

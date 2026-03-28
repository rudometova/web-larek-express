import { Request, Response, NextFunction } from 'express';
import { CelebrateError } from 'celebrate';
import { HttpStatus } from '../constants/httpStatus';

// Расширенный тип для ошибок MongoDB
interface MongoError extends Error {
  code?: number;
  keyPattern?: Record<string, number>;
  keyValue?: Record<string, unknown>;
}

// Тип для ошибок с кастомным статусом
interface CustomError extends Error {
  statusCode?: number;
}

export const errorHandler = (
  err: MongoError | CelebrateError | CustomError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Ошибка celebrate
  if (err instanceof CelebrateError) {
    const errorBody = err.details.get('body');
    const message = errorBody?.message || 'Ошибка валидации данных';
    res.status(HttpStatus.BadRequest).json({ message });
    return;
  }

  // Ошибка дубликата MongoDB (E11000)
  if ('code' in err && err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    res.status(HttpStatus.Conflict).json({ message: `Поле ${field} должно быть уникальным` });
    return;
  }

  // Ошибка валидации Mongoose
  if (err.name === 'ValidationError') {
    res.status(HttpStatus.BadRequest).json({ message: err.message });
    return;
  }

  // Ошибка каста ObjectId
  if (err.name === 'CastError') {
    res.status(HttpStatus.BadRequest).json({ message: 'Передан некорректный ID' });
    return;
  }

  // Ошибки с собственным статус-кодом
  const customErr = err as CustomError;
  const statusCode = customErr.statusCode || HttpStatus.InternalServerError;
  const message = err.message || 'Внутренняя ошибка сервера';

  res.status(statusCode).json({ message });
};

export default errorHandler;

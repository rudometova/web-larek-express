import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import User from '../models/user';
import {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from '../errors';
import { HttpStatus } from '../constants/httpStatus';

const JWT_SECRET = process.env.JWT_SECRET || 'super-strong-secret';
const ACCESS_TOKEN_EXPIRY = process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m';
const REFRESH_TOKEN_MS = 7 * 24 * 60 * 60 * 1000; // 7 дней в миллисекундах

// Генерация access-токена
const generateAccessToken = (userId: string): string => jwt.sign(
  { _id: userId },
  JWT_SECRET,
  { expiresIn: ACCESS_TOKEN_EXPIRY as SignOptions['expiresIn'] },
);

// Генерация refresh-токена
const generateRefreshToken = (userId: string): string => jwt.sign(
  { _id: userId },
  JWT_SECRET,
  { expiresIn: '7d' as SignOptions['expiresIn'] },
);

// Регистрация
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password, name } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      next(new ConflictError('Пользователь с таким email уже существует'));
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
      name: name || undefined,
    });

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    user.tokens = [{ token: refreshToken }];
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: REFRESH_TOKEN_MS,
      path: '/',
    });

    res.status(HttpStatus.Created).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Вход
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +tokens');
    if (!user) {
      next(new UnauthorizedError('Неправильные почта или пароль'));
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      next(new UnauthorizedError('Неправильные почта или пароль'));
      return;
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    user.tokens = [{ token: refreshToken }];
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: REFRESH_TOKEN_MS,
      path: '/',
    });

    res.status(HttpStatus.Ok).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Получить текущего пользователя
export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      next(new NotFoundError('Пользователь не найден'));
      return;
    }

    res.status(HttpStatus.Ok).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Обновление токенов
export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      next(new UnauthorizedError('Необходима авторизация'));
      return;
    }

    let payload: { _id: string };
    try {
      payload = jwt.verify(refreshToken, JWT_SECRET) as { _id: string };
    } catch (err) {
      next(new UnauthorizedError('Не валидный токен'));
      return;
    }

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) {
      next(new UnauthorizedError('Пользователь не найден'));
      return;
    }

    const hasValidToken = user.tokens.some((t) => t.token === refreshToken);
    if (!hasValidToken) {
      next(new UnauthorizedError('Не валидный токен'));
      return;
    }

    const newAccessToken = generateAccessToken(user._id.toString());
    const newRefreshToken = generateRefreshToken(user._id.toString());

    user.tokens = [{ token: newRefreshToken }];
    await user.save();

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: REFRESH_TOKEN_MS,
      path: '/',
    });

    res.status(HttpStatus.Ok).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      accessToken: newAccessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Выход
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      next(new BadRequestError('Не передан refresh-токен'));
      return;
    }

    let payload: { _id: string };
    try {
      payload = jwt.verify(refreshToken, JWT_SECRET) as { _id: string };
    } catch (err) {
      next(new BadRequestError('Не валидный токен'));
      return;
    }

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) {
      next(new NotFoundError('Пользователь не найден'));
      return;
    }

    user.tokens = user.tokens.filter((t) => t.token !== refreshToken);
    await user.save();

    res.cookie('refreshToken', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 0,
      path: '/',
    });

    res.status(HttpStatus.Ok).json({ success: true });
  } catch (error) {
    next(error);
  }
};

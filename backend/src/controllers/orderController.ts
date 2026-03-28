import { Request, Response, NextFunction } from 'express';
import { faker } from '@faker-js/faker';
import mongoose from 'mongoose';
import Product from '../models/product';
import { BadRequestError, NotFoundError } from '../errors';
import { HttpStatus } from '../constants/httpStatus';

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      _payment, _email, _phone, _address, total, items,
    } = req.body;

    // Проверка валидности ObjectId
    const invalidIds = items.filter((id: string) => !mongoose.Types.ObjectId.isValid(id));
    if (invalidIds.length > 0) {
      return next(new BadRequestError(`Товар с id ${invalidIds[0]} не найден`));
    }

    // Проверка существования товаров
    const products = await Product.find({ _id: { $in: items } });

    if (products.length !== items.length) {
      const foundIds = products.map((p) => p._id.toString());
      const notFoundId = items.find((id: string) => !foundIds.includes(id));
      // 404 Not Found
      return next(new NotFoundError(`Товар с id ${notFoundId} не найден`));
    }

    // Проверка, что все товары продаются
    const noPriceProduct = products.find((p) => p.price === null || p.price === undefined);
    if (noPriceProduct) {
      // 400 — некорректные данные (товар не продаётся)
      return next(new BadRequestError(`Товар с id ${noPriceProduct._id} не продается`));
    }

    // Проверка total
    const calculatedTotal = products.reduce((sum, product) => sum + (product.price || 0), 0);
    if (calculatedTotal !== total) {
      // 400 — некорректные данные (неверная сумма)
      return next(new BadRequestError('Неверная сумма заказа'));
    }

    const orderId = faker.string.uuid();

    return res.status(HttpStatus.Ok).json({
      id: orderId,
      total,
    });
  } catch (error) {
    return next(error);
  }
};

export default createOrder;

import { Request, Response, NextFunction } from 'express';
import Product from '../models/product';
import { ConflictError } from '../errors/customErrors';

export const getProducts = (req: Request, res: Response, next: NextFunction) => {
  Product.find({})
    .then((products) => {
      res.status(200).json({
        items: products,
        total: products.length,
      });
    })
    .catch(next);
};

export const createProduct = (req: Request, res: Response, next: NextFunction) => {
  const { title, image, category, description, price } = req.body;

  Product.create({ title, image, category, description, price })
    .then((product) => {
      res.status(201).json(product);
    })
    .catch((err) => {
      if (err.code === 11000) {
        return next(new ConflictError('Товар с таким названием уже существует'));
      }
      next(err);
    });
};
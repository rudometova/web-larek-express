import { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs-extra';
import Product from '../models/product';
import { BadRequestError, ConflictError, NotFoundError } from '../errors';

// Папки для файлов
const tempDir = path.join(__dirname, '../../uploads/temp');
const imagesDir = path.join(__dirname, '../../public/images');

// Вспомогательная функция для перемещения файла из временной папки в постоянную
const moveImageFile = async (tempFileName: string): Promise<string> => {
  const tempPath = path.join(tempDir, tempFileName);
  const finalFileName = `${Date.now()}-${tempFileName}`;
  const finalPath = path.join(imagesDir, finalFileName);

  await fs.ensureDir(imagesDir);

  const exists = await fs.pathExists(tempPath);
  if (!exists) {
    throw new Error(`Файл ${tempFileName} не найден во временной папке. Путь: ${tempPath}`);
  }

  await fs.move(tempPath, finalPath, { overwrite: true });

  return `/images/${finalFileName}`;
};

// GET /product — получить все товары
export const getProducts = (_req: Request, res: Response, next: NextFunction) => {
  Product.find({})
    .then((products) => {
      res.status(200).json({
        items: products,
        total: products.length,
      });
    })
    .catch(next);
};

// POST /product — создать товар
export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title, image, category, description, price,
    } = req.body;

    if (!title || !image || !category) {
      return next(new BadRequestError('Обязательные поля: title, image, category'));
    }

    let finalImage = image;

    // Проверяем, существует ли файл во временной папке
    if (image?.fileName) {
      const tempFileName = path.basename(image.fileName);
      const tempPath = path.join(tempDir, tempFileName);
      const existsInTemp = await fs.pathExists(tempPath);

      if (existsInTemp) {
        const finalPath = await moveImageFile(tempFileName);
        finalImage = {
          fileName: finalPath,
          originalName: image.originalName,
        };
      }
    }

    const product = await Product.create({
      title,
      image: finalImage,
      category,
      description: description || undefined,
      price: price !== undefined ? price : null,
    });

    return res.status(201).json(product);
  } catch (error) {
    if (error instanceof Error && (error as any).code === 11000) {
      return next(new ConflictError('Товар с таким названием уже существует'));
    }
    return next(error);
  }
};

// PATCH /product/:productId — обновить товар
export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const {
      title, image, category, description, price,
    } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return next(new NotFoundError('Товар не найден'));
    }

    if (title !== undefined) product.title = title;
    if (category !== undefined) product.category = category;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;

    if (image !== undefined) {
      // Удаляем старое изображение
      if (product.image?.fileName && !product.image.fileName.includes('default')) {
        const oldImagePath = path.join(imagesDir, path.basename(product.image.fileName));
        const oldExists = await fs.pathExists(oldImagePath);
        if (oldExists) {
          await fs.remove(oldImagePath).catch(() => {});
        }
      }

      // Обработка нового изображения
      let finalImage = image;
      if (image?.fileName) {
        const tempFileName = path.basename(image.fileName);
        const tempPath = path.join(tempDir, tempFileName);
        const existsInTemp = await fs.pathExists(tempPath);

        if (existsInTemp) {
          const finalPath = await moveImageFile(tempFileName);
          finalImage = {
            fileName: finalPath,
            originalName: image.originalName,
          };
        }
      }
      product.image = finalImage;
    }

    await product.save();
    return res.json(product);
  } catch (error) {
    if (error instanceof Error && (error as any).code === 11000) {
      return next(new ConflictError('Товар с таким названием уже существует'));
    }
    return next(error);
  }
};

// DELETE /product/:productId — удалить товар
export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return next(new NotFoundError('Товар не найден'));
    }

    if (product.image?.fileName && !product.image.fileName.includes('default')) {
      const imagePath = path.join(imagesDir, path.basename(product.image.fileName));
      const imageExists = await fs.pathExists(imagePath);
      if (imageExists) {
        await fs.remove(imagePath).catch(() => {});
      }
    }

    await product.deleteOne();
    return res.json(product);
  } catch (error) {
    return next(error);
  }
};

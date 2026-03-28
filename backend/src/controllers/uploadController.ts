import { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../errors';
import { HttpStatus } from '../constants/httpStatus';

export const uploadFile = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return next(new BadRequestError('Файл не загружен'));
    }

    const fileName = `/images/${req.file.filename}`;

    return res.status(HttpStatus.Ok).json({
      fileName,
      originalName: req.file.originalname,
    });
  } catch (error) {
    return next(error);
  }
};

export default uploadFile;

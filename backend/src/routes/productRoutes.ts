import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController';
import { createProductSchema, updateProductSchema } from '../validators/productValidator';
import { validateObjId } from '../validators/idValidator';
import { auth } from '../middlewares/auth';

const router = Router();

const validateCreateProduct = celebrate({
  [Segments.BODY]: createProductSchema,
});

const validateUpdateProduct = celebrate({
  [Segments.BODY]: updateProductSchema,
});

const validateProductId = celebrate({
  [Segments.PARAMS]: validateObjId,
});

// Публичные роуты
router.get('/', getProducts);

// Защищённые роуты
router.post('/', auth, validateCreateProduct, createProduct);
router.patch('/:productId', auth, validateProductId, validateUpdateProduct, updateProduct);
router.delete('/:productId', auth, validateProductId, deleteProduct);

export default router;

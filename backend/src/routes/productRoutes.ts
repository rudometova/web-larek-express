import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import { getProducts, createProduct } from '../controllers/productController';
import { createProductSchema } from '../validators/productValidator';

const router = Router();

const validateProductBody = celebrate({
  [Segments.BODY]: createProductSchema,
});

router.get('/', getProducts);
router.post('/', validateProductBody, createProduct);

export default router;
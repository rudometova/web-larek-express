import { Router } from 'express';
import upload from '../middlewares/file';
import { uploadFile } from '../controllers/uploadController';
import { auth } from '../middlewares/auth';

const router = Router();

// Защищённый роут
router.post('/', auth, upload.single('file'), uploadFile);

export default router;

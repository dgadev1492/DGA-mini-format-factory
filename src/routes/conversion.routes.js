import { Router } from 'express';
import upload from '../middlewares/upload.middleware.js';
import { convertWithProgress } from '../controllers/conversion.controller.js';
import {
    uploadFile,
    analyzeFile,
    convertFile
} from '../controllers/conversion.controller.js';

const router = Router();

router.get('/', (req, res) => {
    res.json({ message: 'Conversion API ready' });
});

router.post('/upload', upload.single('media'), uploadFile);

router.get('/analyze/:filename', analyzeFile);

router.post('/convert', convertFile);

router.post('/convert-progress', convertWithProgress);

export default router;

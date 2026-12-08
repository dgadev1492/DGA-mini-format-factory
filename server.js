import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import conversionRoutes from './src/routes/conversion.routes.js';
import path from 'node:path';
import fileRoutes from './src/routes/file.routes.js';
import { cleanupFiles } from './src/services/cleanup.service.js';

dotenv.config();

const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));

app.use(express.json());
app.use('/api/conversions', conversionRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Mini Format Factory API'
    });
});

const PORT = process.env.PORT || 3000;

app.use('/downloads',
express.static(path.resolve('storage/converted'))
);

app.use('/api/files', fileRoutes);
cleanupFiles().catch(console.error);

setInterval(() => {
    cleanupFiles().catch(console.error);
}, 60 * 60 * 1000);


app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});

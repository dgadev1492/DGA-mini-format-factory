import {
    analyzeMedia,
    convertMedia
} from '../services/ffmpeg.service.js';

export const uploadFile = (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'Aucun fichier reçu.'
        });
    }

    res.status(201).json({
        success: true,
        message: 'Fichier reçu.',
        file: {
            originalName: req.file.originalname,
            filename: req.file.filename,
            size: req.file.size,
            mimetype: req.file.mimetype
        }
    });
};

export const analyzeFile = async (req, res) => {
    try {
        const media = await analyzeMedia(req.params.filename);

        res.json({
            success: true,
            media
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const convertFile = async (req, res) => {
    try {
        const { filename, format } = req.body;

        const allowedFormats = ['mp4', 'webm', 'mp3', 'wav'];

        if (!filename || !allowedFormats.includes(format)) {
            return res.status(400).json({
                success: false,
                message: 'Fichier ou format invalide.'
            });
        }

        const result = await convertMedia(filename, format);

        res.json({
            success: true,
            message: 'Conversion terminée.',
            file: result.filename
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



export const convertWithProgress = async (req, res) => {
    const { filename, format } = req.body;

    const allowedFormats = ['mp4', 'webm', 'mp3', 'wav'];

    if (!filename || !allowedFormats.includes(format)) {
        return res.status(400).json({
            success: false,
            message: 'Paramètres invalides.'
        });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const send = data => {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
        send({ status: 'started', progress: 0 });

        const result = await convertMedia(
            filename,
            format,
            progress => send({
                status: 'processing',
                progress
            })
        );

        send({
            status: 'completed',
            progress: 100,
            file: result.filename
        });

    } catch (error) {
        send({
            status: 'error',
            message: error.message
        });
    } finally {
        res.end();
    }
};



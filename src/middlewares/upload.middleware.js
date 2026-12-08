import multer from 'multer';
import path from 'node:path';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'storage/uploads');
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname);
        const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;

        cb(null, filename);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'video/mp4',
        'video/webm',
        'audio/mpeg',
        'audio/wav',
        'audio/x-wav',
        'audio/mp4'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Format de fichier non autorisé.'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: Number(process.env.MAX_FILE_SIZE) || 524288000
    }
});

export default upload;

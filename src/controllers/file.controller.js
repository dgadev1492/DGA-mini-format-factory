import fs from 'node:fs';
import path from 'node:path';

const outputDir = path.resolve('storage/converted');

export const downloadFile = (req, res) => {
    const { filename } = req.params;

    // Empêcher les chemins arbitraires
    if (
        !filename ||
        path.basename(filename) !== filename
    ) {
        return res.status(400).json({
            success: false,
            message: 'Nom de fichier invalide.'
        });
    }

    const filePath = path.join(outputDir, filename);

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({
            success: false,
            message: 'Fichier introuvable.'
        });
    }

    res.download(filePath, filename);
};

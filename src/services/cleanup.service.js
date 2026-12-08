import fs from 'node:fs/promises';
import path from 'node:path';

const directories = [
    path.resolve('storage/uploads'),
    path.resolve('storage/converted')
];

const MAX_AGE = 24 * 60 * 60 * 1000;

export async function cleanupFiles() {
    const now = Date.now();

    for (const directory of directories) {
        const files = await fs.readdir(directory);

        for (const filename of files) {
            if (filename === '.gitkeep') continue;

            const filePath = path.join(directory, filename);
            const stats = await fs.stat(filePath);

            if (
                stats.isFile() &&
                now - stats.mtimeMs > MAX_AGE
            ) {
                await fs.unlink(filePath);
                console.log(`Fichier supprimé : ${filename}`);
            }
        }
    }
}

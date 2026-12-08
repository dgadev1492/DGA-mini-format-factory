import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const uploadDir = path.resolve('storage/uploads');
const outputDir = path.resolve('storage/converted');

export function analyzeMedia(filename) {
    return new Promise((resolve, reject) => {
        const filePath = path.join(uploadDir, filename);

        const process = spawn('ffprobe', [
            '-v', 'quiet',
            '-print_format', 'json',
            '-show_format',
            '-show_streams',
            filePath
        ]);

        let output = '';
        let error = '';

        process.stdout.on('data', data => output += data);
        process.stderr.on('data', data => error += data);

        process.on('error', reject);

        process.on('close', code => {
            if (code !== 0) {
                return reject(new Error(error || 'Analyse impossible'));
            }

            try {
                resolve(JSON.parse(output));
            } catch {
                reject(new Error('Réponse FFprobe invalide'));
            }
        });
    });
}


// fonction pour convertir les midias

export function convertMedia(filename, format, onProgress) {
    return new Promise((resolve, reject) => {
        const input = path.join(uploadDir, filename);

        const outputName =
            `${path.parse(filename).name}-${Date.now()}.${format}`;

        const output = path.join(outputDir, outputName);

        const probe = spawn('ffprobe', [
            '-v', 'error',
            '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            input
        ]);

        let durationData = '';

        probe.stdout.on('data', data => {
            durationData += data.toString();
        });

        probe.on('error', reject);

        probe.on('close', code => {
            if (code !== 0 || !Number.isFinite(Number(durationData))) {
                return reject(new Error('Durée du média introuvable.'));
            }

            const duration = Number(durationData);

            const process = spawn('ffmpeg', [
                '-y',
                '-i', input,
                '-progress', 'pipe:1',
                '-nostats',
                output
            ]);

            let buffer = '';
            let stderr = '';

            process.stdout.on('data', data => {
                buffer += data.toString();

                const lines = buffer.split('\n');
                buffer = lines.pop();

                for (const line of lines) {
                    if (line.startsWith('out_time_ms=')) {
                        const milliseconds = Number(line.split('=')[1]) / 1000;
                        const percent = Math.min(
                            100,
                            Math.round((milliseconds / duration) * 100)
                        );

                        onProgress?.(percent);
                    }
                }
            });

            process.stderr.on('data', data => {
                stderr += data.toString();
            });

            process.on('error', reject);

            process.on('close', code => {
                if (code !== 0) {
                    if (fs.existsSync(output)) fs.unlinkSync(output);
                    return reject(new Error(stderr || 'Conversion échouée'));
                }

                onProgress?.(100);

                resolve({
                    filename: outputName,
                    path: output
                });
            });
        });
    });
}

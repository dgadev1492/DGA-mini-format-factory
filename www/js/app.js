//const API_URL = 'http://192.168.34.84:3000';
const API_URL = 'http://127.0.0.1:3000';

const mediaInput = document.querySelector('#media');
const fileName = document.querySelector('#fileName');
const formatInput = document.querySelector('#format');
const convertBtn = document.querySelector('#convertBtn');
const progressBar = document.querySelector('#progressBar');
const progressText = document.querySelector('#progressText');
const statusText = document.querySelector('#status');
const downloadBtn = document.querySelector('#downloadBtn');

let selectedFile = null;

// Sélection du fichier
mediaInput.addEventListener('change', () => {
    selectedFile = mediaInput.files[0] || null;

    fileName.textContent = selectedFile
        ? selectedFile.name
        : 'Aucun fichier sélectionné';

    resetProgress();
});

function resetProgress() {
    progressBar.style.width = '0%';
    progressText.textContent = 'En attente...';
    statusText.textContent = '';
    downloadBtn.hidden = true;
}

// Envoi et conversion
convertBtn.addEventListener('click', async () => {
    if (!selectedFile) {
        alert('Sélectionne un fichier.');
        return;
    }

    convertBtn.disabled = true;
    downloadBtn.hidden = true;
    progressBar.style.width = '0%';
    progressText.textContent = 'Envoi du fichier...';
    statusText.textContent = '';

    try {
        // 1. Upload avec Multer
        const formData = new FormData();
        formData.append('media', selectedFile);

        const uploadResponse = await fetch(
            `${API_URL}/api/conversions/upload`,
            {
                method: 'POST',
                body: formData
            }
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadData.success) {
            throw new Error(uploadData.message || 'Échec de l’envoi.');
        }

        // 2. Lancer la conversion
        progressText.textContent = 'Conversion en cours...';

        const response = await fetch(
            `${API_URL}/api/conversions/convert-progress`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    filename: uploadData.file.filename,
                    format: formatInput.value
                })
            }
        );

        if (!response.ok || !response.body) {
            throw new Error('Impossible de démarrer la conversion.');
        }

        // 3. Lire le flux SSE
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let buffer = '';

        while (true) {
            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const events = buffer.split('\n\n');
            buffer = events.pop();

            for (const event of events) {
                const line = event
                    .split('\n')
                    .find(item => item.startsWith('data:'));

                if (!line) continue;

                const data = JSON.parse(
                    line.slice(5).trim()
                );

                if (data.status === 'processing' ||
                    data.status === 'completed') {
                    const percent = data.progress;

                    progressBar.style.width = `${percent}%`;
                    progressText.textContent = `${percent}%`;
                }

                if (data.status === 'completed') {
                    statusText.textContent = 'Conversion terminée !';

                    downloadBtn.href =
                        `${API_URL}/api/files/${encodeURIComponent(data.file)}`;

                    downloadBtn.hidden = false;
                }

                if (data.status === 'error') {
                    throw new Error(data.message);
                }
            }
        }

    } catch (error) {
        statusText.textContent = `Erreur : ${error.message}`;
        console.error(error);

    } finally {
        convertBtn.disabled = false;
    }
});


document.querySelector("footer span.DT").innerText = new Date().getFullYear();

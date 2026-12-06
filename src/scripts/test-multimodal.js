import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function uploadFile(filename, type = 'image/png') {
    console.log(`Uploading ${filename}...`);
    const form = new FormData();
    form.append('file', fs.createReadStream(filename));

    const response = await fetch(`${BASE_URL}/upload`, {
        method: 'POST',
        body: form,
    });
    const data = await response.json();
    console.log('Upload response:', data);
    return data;
}

async function search(query, type = 'multimodal') {
    console.log(`\nSearching for "${query}" (Type: ${type})...`);
    const response = await fetch(`${BASE_URL}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, type, limit: 3 }),
    });
    const data = await response.json();
    console.log('Results:');
    data.results?.forEach((res, i) => {
        const name = res.name || res.text?.substring(0, 30) || 'Unknown';
        console.log(`${i + 1}. [Score: ${res._distance?.toFixed(4)}] Content: ${name} (Type: ${res.type || 'text'})`);
    });
}

async function main() {
    try {
        // 1. Upload assets
        await uploadFile('test_cat.png');
        await uploadFile('test_mountain.png');
        await uploadFile('space.txt', 'text/plain');

        // 2. Multimodal Search (Text -> Image)
        await search('a feline pet', 'multimodal');
        await search('snowy peaks', 'multimodal');

        // 3. Text Search (including file content)
        await search('moon landing', 'text');

    } catch (error) {
        console.error('Test failed:', error.message);
    }
}

main();

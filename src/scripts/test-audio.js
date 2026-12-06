import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const API_BASE = 'http://localhost:3000/api';

async function testAudio() {
    try {
        console.log('--- Audio Search Test ---');

        // Check if an audio file exists or tell user to provide one
        const audioFile = 'test_audio.wav';
        if (!fs.existsSync(audioFile)) {
            console.log('Skipping upload because test_audio.wav was not found.');
            console.log('Please provide a test_audio.wav file in the project root to test audio indexing.');
        } else {
            console.log('Uploading audio file...');
            const form = new FormData();
            form.append('file', fs.createReadStream(audioFile));

            const uploadRes = await fetch(`${API_BASE}/upload`, {
                method: 'POST',
                body: form
            });
            const uploadData = await uploadRes.json();
            console.log('Upload Result:', JSON.stringify(uploadData, null, 2));
        }

        console.log('\nTesting Audio Search (via CLAP - Sound Similarity)...');
        const clapSearchRes = await fetch(`${API_BASE}/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: 'sound of a dog barking or natural ambient noise',
                type: 'audio',
                limit: 3
            })
        });
        const clapData = await clapSearchRes.json();
        console.log('Sound Search Results:', JSON.stringify(clapData, null, 2));

        console.log('\nTesting Audio Content Search (via Whisper Transcription)...');
        const textSearchRes = await fetch(`${API_BASE}/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: 'specific words mentioned in the audio',
                type: 'text',
                limit: 3
            })
        });
        const textData = await textSearchRes.json();
        console.log('Transcription Search Results:', JSON.stringify(textData, null, 2));

    } catch (error) {
        console.error('Test failed:', error);
    }
}

testAudio();

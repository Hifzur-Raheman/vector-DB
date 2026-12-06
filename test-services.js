import { embeddingService } from './src/services/embeddingService.js';
import fs from 'fs';

async function test() {
    try {
        console.log('Testing text file extraction...');
        const textResult = await embeddingService.extractTextFromFile('space.txt', 'text/plain');
        console.log('Text result length:', textResult.length);

        console.log('\nTesting manual text embedding...');
        const textVector = await embeddingService.generateTextEmbedding('Hello world');
        console.log('Text vector size:', textVector.length);

        console.log('\nTesting image embedding...');
        const imageVector = await embeddingService.generateImageEmbedding('test_cat.png');
        console.log('Image vector size:', imageVector.length);
    } catch (error) {
        console.error('Test failed:', error);
    }
}

test();

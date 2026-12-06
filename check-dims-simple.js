import { embeddingService } from './src/services/embeddingService.js';

async function check() {
    try {
        const text = "Hello world";
        const v1 = await embeddingService.generateTextEmbedding(text);
        console.log(`Text Embedding Dim: ${v1.length}`);

        const v2 = await embeddingService.generateMultimodalTextEmbedding(text);
        console.log(`CLIP Text Embedding Dim: ${v2.length}`);
    } catch (e) {
        console.error(e);
    }
}

check();

import { embeddingService } from './src/services/embeddingService.js';

async function test() {
    const text = "Hello world";
    const textVec = await embeddingService.generateTextEmbedding(text);
    console.log(`Text Vector length: ${textVec.length}`);

    const clipVec = await embeddingService.generateMultimodalTextEmbedding(text);
    console.log(`CLIP Vector length: ${clipVec.length}`);

    const clapVec = await embeddingService.generateAudioTextEmbedding(text);
    console.log(`CLAP Vector length: ${clapVec.length}`);
}

test();

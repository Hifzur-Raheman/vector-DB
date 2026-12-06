import { vectorDB } from './src/db/vectorDb.js';

async function test() {
    try {
        console.log("Trying to add data...");
        // Use a real-world vector length (384)
        const vec = new Array(384).fill(0.1);
        await vectorDB.addData('test_table', {
            vector: vec,
            text: 'test text',
            type: 'test'
        });
        console.log("SUCCESS");
    } catch (e) {
        console.log("FAILED");
        console.error(e);
    }
}

test();

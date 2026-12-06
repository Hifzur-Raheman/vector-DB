import { vectorDB } from './src/db/vectorDb.js';

async function dump() {
    const table = await vectorDB.getTable('documents');
    if (!table) {
        console.log("Documents table does not exist.");
        return;
    }
    const results = await table.toArrow(); // Or just search all
    console.log(`Total items in documents table: ${results.length}`);

    // Check first few items
    const all = await resultToArray(table);
    all.forEach((item, i) => {
        console.log(`${i + 1}. id: ${item.id}, text: ${item.text?.substring(0, 50)}, type: ${item.type}, vectorLen: ${item.vector?.length}`);
    });
}

async function resultToArray(table) {
    return await table.toArrow().then(table => table.toArray());
}

dump();

import { vectorDB } from './src/db/vectorDb.js';

async function checkSchema() {
    const table = await vectorDB.getTable('documents');
    if (!table) {
        console.log("Documents table missing");
        return;
    }
    console.log("Schema for documents:");
    console.log(JSON.stringify(await table.schema(), null, 2));

    const multimodal = await vectorDB.getTable('multimodal');
    if (multimodal) {
        console.log("\nSchema for multimodal:");
        console.log(JSON.stringify(await multimodal.schema(), null, 2));
    }
}

checkSchema();

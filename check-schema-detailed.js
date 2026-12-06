import { vectorDB } from './src/db/vectorDb.js';

async function checkSchema() {
    await vectorDB.connect();
    const table = await vectorDB.db.openTable('documents');
    const schema = await table.schema();

    console.log("Documents Table Fields:");
    schema.fields.forEach(field => {
        console.log(`- Field: ${field.name}`);
        console.log(`  Type: ${JSON.stringify(field.type)}`);
    });
}

checkSchema().catch(console.error);

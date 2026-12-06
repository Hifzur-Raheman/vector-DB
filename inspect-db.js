import { vectorDB } from './src/db/vectorDb.js';

async function inspect() {
    await vectorDB.connect();
    const tables = await vectorDB.db.tableNames();
    console.log("Tables:", tables);

    for (const name of tables) {
        const table = await vectorDB.db.openTable(name);
        const schema = await table.schema();
        console.log(`\nTable: ${name}`);
        const vectorField = schema.fields.find(f => f.name === 'vector');
        if (vectorField) {
            // In LanceDB JS, the schema is a bit complex to parse for dimensions directly sometimes
            // but we can check an actual record.
            const records = await table.limit(1).toArray();
            if (records.length > 0) {
                console.log(`Actual Vector Size: ${records[0].vector.length}`);
            } else {
                console.log("Table is empty.");
            }
        }
    }
}

inspect();

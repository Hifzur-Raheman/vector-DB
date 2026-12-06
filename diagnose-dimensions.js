import { vectorDB } from './src/db/vectorDb.js';

async function diagnose() {
    await vectorDB.connect();
    const tables = await vectorDB.db.tableNames();
    console.log("Existing Tables:", tables);

    for (const name of tables) {
        try {
            const table = await vectorDB.db.openTable(name);
            const rows = await table.query().limit(1).toArray();
            console.log(`\nTable: ${name}`);
            if (rows.length > 0) {
                const row = rows[0];
                console.log("- Keys in row:", Object.keys(row));
                if (row.vector) {
                    // Check if it's an array or typed array
                    if (row.vector.length !== undefined) {
                        console.log(`- Vector length: ${row.vector.length}`);
                    } else {
                        console.log("- Vector has no length property.");
                        // Try to get length via values()?
                        const values = Array.from(row.vector);
                        console.log(`- Vector length (Array.from): ${values.length}`);
                    }
                } else {
                    console.log("- Row has no 'vector' key.");
                }
                console.log(`- Type: ${row.type}`);
            } else {
                console.log("- Table is empty.");
            }
        } catch (e) {
            console.log(`- Error analyzing table ${name}: ${e.message}`);
        }
    }
}

diagnose().catch(console.error);

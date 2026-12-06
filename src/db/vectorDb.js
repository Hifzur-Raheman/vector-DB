import * as lancedb from '@lancedb/lancedb';
import { Schema, Field, Float32, FixedSizeList, Utf8 } from 'apache-arrow';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEXT_DIM = 384;
const MULTIMODAL_DIM = 512;

class VectorDB {
    constructor() {
        this.db = null;
        this.dbPath = path.join(__dirname, '..', '..', 'data', 'lancedb');
    }

    async connect() {
        if (!this.db) {
            console.log(`Connecting to LanceDB at: ${this.dbPath}...`);
            this.db = await lancedb.connect(this.dbPath);
            console.log('Connected to LanceDB.');
        }
        return this.db;
    }

    async getTable(tableName) {
        await this.connect();
        const tableNames = await this.db.tableNames();
        if (tableNames.includes(tableName)) {
            return await this.db.openTable(tableName);
        }
        return null;
    }

    createSchema(dim) {
        return new Schema([
            new Field('vector', new FixedSizeList(dim, new Field('item', new Float32())), false),
            new Field('text', new Utf8(), true),
            new Field('type', new Utf8(), true),
            new Field('path', new Utf8(), true),
            new Field('name', new Utf8(), true),
            new Field('id', new Utf8(), true),
            new Field('category', new Utf8(), true)
        ]);
    }

    async addData(tableName, item) {
        await this.connect();
        let table = await this.getTable(tableName);

        const dim = tableName === 'multimodal' ? MULTIMODAL_DIM : TEXT_DIM;
        let vector = item.vector;

        if (vector) {
            if (!(vector instanceof Float32Array)) {
                vector = new Float32Array(vector);
            }
        } else {
            vector = new Float32Array(dim);
        }

        const sanitizedItem = {
            vector: Array.from(vector), // Convert to regular array for arrow ingestion
            text: item.text || "",
            type: item.type || "manual",
            path: item.path || "",
            name: item.name || "",
            id: item.id || Date.now().toString() + Math.random().toString(36).substring(7),
            category: item.category || ""
        };

        if (!table) {
            console.log(`Creating table '${tableName}' with dimension ${dim}...`);
            const schema = this.createSchema(dim);
            // In 0.x, createTable can take a schema and data
            table = await this.db.createTable(tableName, [sanitizedItem], { schema });
            console.log(`Table '${tableName}' created successfully.`);
        } else {
            await table.add([sanitizedItem]);
        }
        return table;
    }

    async search(tableName, vector, limit = 5) {
        const table = await this.getTable(tableName);
        if (!table) return [];

        let queryVector = vector;
        if (!(queryVector instanceof Float32Array)) {
            queryVector = new Float32Array(queryVector);
        }

        console.log(`Searching table '${tableName}' with vector size ${queryVector.length}...`);

        try {
            const results = await table
                .search(queryVector)
                .limit(limit)
                .toArray();
            return results;
        } catch (error) {
            console.error(`LanceDB Search Error in ${tableName}:`, error.message);
            throw error;
        }
    }
}

export const vectorDB = new VectorDB();

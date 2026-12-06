import { embeddingService } from '../services/embeddingService.js';
import { vectorDB } from '../db/vectorDb.js';
import path from 'path';

const TEXT_TABLE = 'documents';
const MULTIMODAL_TABLE = 'multimodal'; // Used for both Image and Audio (CLAP/CLIP share similar concept)

export const addDocument = async (req, res) => {
    try {
        const { text, metadata } = req.body;
        if (!text) {
            return res.status(400).json({ error: 'Text is required.' });
        }

        console.log(`Generating embedding for text: "${text.substring(0, 50)}..."`);
        const vector = await embeddingService.generateTextEmbedding(text);

        console.log('Storing vector in LanceDB...');
        await vectorDB.addData(TEXT_TABLE, {
            vector,
            text,
            type: 'manual',
            path: '',
            name: 'manual_entry',
            ...(metadata || {})
        });

        res.status(201).json({
            message: 'Document added and vectorized successfully.',
            text: text.substring(0, 100),
            vectorSize: vector.length
        });
    } catch (error) {
        console.error('Error adding document:', error);
        res.status(500).json({ error: 'Failed to add document.', details: error.message });
    }
};

export const addFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'File is required.' });
        }

        const { path: filePath, mimetype, originalname } = req.file;
        const isImage = mimetype.startsWith('image/');
        const isAudio = mimetype.startsWith('audio/');

        let vector;
        let content = originalname;

        if (isImage) {
            console.log(`Generating CLIP embedding for image: ${originalname}`);
            vector = await embeddingService.generateImageEmbedding(filePath);
            await vectorDB.addData(MULTIMODAL_TABLE, {
                vector,
                type: 'image',
                path: filePath,
                name: originalname,
                text: originalname
            });
        } else if (isAudio) {
            console.log(`Processing audio file: ${originalname}`);
            // 1. Audio similarity embedding (CLAP)
            console.log('Generating CLAP embedding...');
            const audioVector = await embeddingService.generateAudioEmbedding(filePath);
            await vectorDB.addData(MULTIMODAL_TABLE, {
                vector: audioVector,
                type: 'audio',
                path: filePath,
                name: originalname,
                text: originalname
            });

            // 2. Transcription (for text-based search)
            console.log('Transcribing audio...');
            const transcription = await embeddingService.transcribeAudio(filePath);
            console.log('Transcription:', transcription);
            const textVector = await embeddingService.generateTextEmbedding(transcription);
            await vectorDB.addData(TEXT_TABLE, {
                vector: textVector,
                text: transcription,
                type: 'audio_transcript',
                path: filePath,
                name: originalname
            });

            vector = audioVector; // For response
        } else {
            console.log(`Extracting text from file: ${originalname}`);
            const text = await embeddingService.extractTextFromFile(filePath, mimetype);
            content = text || originalname;
            console.log(`Generating text embedding for file content...`);
            vector = await embeddingService.generateTextEmbedding(content);
            await vectorDB.addData(TEXT_TABLE, {
                vector,
                text: content,
                type: 'file',
                path: filePath,
                name: originalname
            });
        }

        res.status(201).json({
            message: 'File processed and vectorized successfully.',
            type: isImage ? 'image' : (isAudio ? 'audio' : 'document'),
            name: originalname,
            vectorSize: vector.length
        });
    } catch (error) {
        console.error('Error processing file:', error);
        res.status(500).json({ error: 'Failed to process file.', details: error.message });
    }
};

export const search = async (req, res) => {
    try {
        const { query, limit = 5, type = 'text' } = req.body;
        if (!query) {
            return res.status(400).json({ error: 'Query is required.' });
        }

        let results = [];
        if (type === 'image' || type === 'clip') {
            const queryVector = await embeddingService.generateMultimodalTextEmbedding(query);
            console.log(`Performing CLIP search for: "${query}" (Vector size: ${queryVector.length})`);
            results = await vectorDB.search(MULTIMODAL_TABLE, queryVector, limit);
        } else if (type === 'audio' || type === 'clap') {
            const queryVector = await embeddingService.generateAudioTextEmbedding(query);
            console.log(`Performing CLAP search for: "${query}" (Vector size: ${queryVector.length})`);
            results = await vectorDB.search(MULTIMODAL_TABLE, queryVector, limit);
        } else {
            const queryVector = await embeddingService.generateTextEmbedding(query);
            console.log(`Performing text search for: "${query}" (Vector size: ${queryVector.length})`);
            results = await vectorDB.search(TEXT_TABLE, queryVector, limit);
        }

        // Add some metadata about results to help user debug
        const processedResults = results.map(r => ({
            ...r,
            _table: type === 'text' ? TEXT_TABLE : MULTIMODAL_TABLE,
            _vectorSize: r.vector?.length
        }));

        res.status(200).json({ query, type, results: processedResults });
    } catch (error) {
        console.error('Error searching:', error);
        res.status(500).json({ error: 'Failed to search.', details: error.message });
    }
};

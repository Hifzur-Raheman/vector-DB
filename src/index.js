import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import { addDocument, addFile, search } from './controllers/vectorController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Multer setup for file uploads
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.post('/api/add', addDocument);
app.post('/api/upload', upload.single('file'), addFile);
app.post('/api/search', search);

// Simple health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Vector DB service is running.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

app.listen(PORT, () => {
    console.log('--------------------------------------------------');
    console.log(`🚀 Vector DB Server started at http://localhost:${PORT}`);
    console.log('Endpoints:');
    console.log('  POST /api/add    - Add text');
    console.log('  POST /api/upload - Upload Image/PDF/Text file');
    console.log('  POST /api/search - Search (text or multimodal)');
    console.log('--------------------------------------------------');
});

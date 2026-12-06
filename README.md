# Express.js Vector DB (Multimodal Edition)

A powerful Vector Database built with Express.js, LanceDB, and Hugging Face Transformers. Now supports **Images** and **Documents** using CLIP and Text embeddings.

## Features
- **Multimodal Search**: Search for images using text (CLIP).
- **File Search**: Upload PDF or TXT files; the system automatically extracts text and vectorizes it.
- **Local AI**: Everything runs on your machine using `@xenova/transformers`.
- **High Performance**: Powered by LanceDB.

## Setup
1.  **Install dependencies**: `npm install`
2.  **Start server**: `npm run dev`

## API Endpoints

### 1. Upload File (Image/PDF/TXT)
`POST /api/upload` (Multipart/form-data)
- **Field**: `file`
- **Behavior**: Images are stored in the multimodal table (CLIP). Documents are parsed and stored in the text table.

### 2. Search
`POST /api/search`
- **Body**:
    ```json
    {
      "query": "a cute kitten",
      "type": "multimodal",
      "limit": 5
    }
    ```
- **Types**: `text` (default) or `multimodal` (for images).

### 3. Add Text
`POST /api/add`
- **Body**: `{ "text": "...", "metadata": {...} }`

## Technologies
- **@lancedb/lancedb**: The vector database.
- **@xenova/transformers**: CLIP and MiniLM models.
- **pdf-parse**: PDF text extraction.
- **multer**: File upload handling.

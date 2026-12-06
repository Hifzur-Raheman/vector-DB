import {
  pipeline,
  RawImage,
  AutoTokenizer,
  CLIPTextModelWithProjection,
  CLIPVisionModelWithProjection,
  AutoProcessor,
  ClapAudioModelWithProjection,
  ClapTextModelWithProjection,
  ClapFeatureExtractor
} from '@xenova/transformers';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const { WaveFile } = require('wavefile');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');
import fs from 'fs/promises';
import path from 'path';

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegStatic);

class EmbeddingService {
  constructor() {
    this.textExtractor = null;

    // CLIP (Images/Text)
    this.clipProcessor = null;
    this.clipVisionModel = null;
    this.clipTextModel = null;
    this.clipTokenizer = null;

    // CLAP (Audio/Text Similarity)
    this.clapProcessor = null;
    this.clapAudioModel = null;
    this.clapTextModel = null;
    this.clapTokenizer = null;

    // Whisper (Transcription)
    this.whisperPipeline = null;

    this.textModelId = 'Xenova/all-MiniLM-L6-v2';
    this.clipModelId = 'Xenova/clip-vit-base-patch32';
    this.clapModelId = 'Xenova/clap-htsat-fused';
    this.whisperModelId = 'Xenova/whisper-tiny.en';
  }

  async initText() {
    if (!this.textExtractor) {
      console.log(`Initializing text model: ${this.textModelId}...`);
      this.textExtractor = await pipeline('feature-extraction', this.textModelId);
    }
  }

  async initClip() {
    if (!this.clipVisionModel) {
      console.log(`Initializing CLIP models: ${this.clipModelId}...`);
      this.clipProcessor = await AutoProcessor.from_pretrained(this.clipModelId);
      this.clipVisionModel = await CLIPVisionModelWithProjection.from_pretrained(this.clipModelId);
      this.clipTextModel = await CLIPTextModelWithProjection.from_pretrained(this.clipModelId);
      this.clipTokenizer = await AutoTokenizer.from_pretrained(this.clipModelId);
    }
  }

  async initClap() {
    if (!this.clapAudioModel) {
      console.log(`Initializing CLAP models: ${this.clapModelId}...`);
      this.clapProcessor = await ClapFeatureExtractor.from_pretrained(this.clapModelId);
      this.clapAudioModel = await ClapAudioModelWithProjection.from_pretrained(this.clapModelId);
      this.clapTextModel = await ClapTextModelWithProjection.from_pretrained(this.clapModelId);
      this.clapTokenizer = await AutoTokenizer.from_pretrained(this.clapModelId);
    }
  }

  async initWhisper() {
    if (!this.whisperPipeline) {
      console.log(`Initializing Whisper pipeline: ${this.whisperModelId}...`);
      this.whisperPipeline = await pipeline('automatic-speech-recognition', this.whisperModelId);
    }
  }

  async generateTextEmbedding(text) {
    await this.initText();
    const output = await this.textExtractor(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
  }

  async generateImageEmbedding(imagePath) {
    await this.initClip();
    const image = await RawImage.read(imagePath);
    const vision_inputs = await this.clipProcessor(image);
    const { image_embeds } = await this.clipVisionModel(vision_inputs);
    return Array.from(image_embeds.data);
  }

  async generateMultimodalTextEmbedding(text) {
    await this.initClip();
    const text_inputs = await this.clipTokenizer(text, { padding: true, truncation: true });
    const { text_embeds } = await this.clipTextModel(text_inputs);
    return Array.from(text_embeds.data);
  }

  async generateAudioEmbedding(audioPath) {
    await this.initClap();
    const samples = await this.readAudioFile(audioPath, 48000);
    console.log(`Generating CLAP embedding for ${samples.length} samples...`);
    const audio_inputs = await this.clapProcessor(samples);
    const { audio_embeds } = await this.clapAudioModel(audio_inputs);
    return Array.from(audio_embeds.data);
  }

  async generateAudioTextEmbedding(text) {
    await this.initClap();
    const text_inputs = await this.clapTokenizer(text, { padding: true, truncation: true });
    const { text_embeds } = await this.clapTextModel(text_inputs);
    return Array.from(text_embeds.data);
  }

  async transcribeAudio(audioPath) {
    await this.initWhisper();
    const samples = await this.readAudioFile(audioPath, 16000);
    console.log('Transcribing audio via pipeline...');
    const result = await this.whisperPipeline(samples);
    return result.text;
  }

  async readAudioFile(audioPath, sampleRate) {
    return new Promise((resolve, reject) => {
      const tempPath = audioPath + `.${sampleRate}.temp.wav`;
      ffmpeg(audioPath)
        .toFormat('wav')
        .audioChannels(1)
        .audioFrequency(sampleRate)
        .on('error', (err) => reject(err))
        .on('end', async () => {
          try {
            const buffer = await fs.readFile(tempPath);
            const wav = new WaveFile(buffer);
            wav.toBitDepth('32f');
            const samples = wav.getSamples();
            await fs.unlink(tempPath);
            if (Array.isArray(samples)) {
              resolve(samples[0]);
            } else {
              resolve(samples);
            }
          } catch (e) {
            reject(e);
          }
        })
        .save(tempPath);
    });
  }

  async extractTextFromFile(filePath, mimeType) {
    try {
      if (mimeType.startsWith('audio/')) {
        return await this.transcribeAudio(filePath);
      }

      if (mimeType === 'application/pdf') {
        const buffer = await fs.readFile(filePath);
        const data = await pdf(buffer);
        return data.text;
      } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || filePath.endsWith('.docx')) {
        const buffer = await fs.readFile(filePath);
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
      } else if (mimeType.startsWith('text/') || filePath.endsWith('.txt') || filePath.endsWith('.md')) {
        const buffer = await fs.readFile(filePath);
        return buffer.toString();
      }
      return '';
    } catch (error) {
      console.error('Error extracting text from file:', error);
      return '';
    }
  }
}

export const embeddingService = new EmbeddingService();

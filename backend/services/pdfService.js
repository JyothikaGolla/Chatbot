const fs = require('fs');
const pdfParse = require('pdf-parse');
const config = require('../config/config');

class PDFService {
  constructor() {
    this.pdfText = '';
    this.chunks = [];
  }

  /**
   * Parse PDF and extract text
   */
  async parsePDF(pdfPath) {
    try {
      const dataBuffer = fs.readFileSync(pdfPath);
      const data = await pdfParse(dataBuffer);
      this.pdfText = data.text;
      console.log(`✓ PDF parsed successfully. Total characters: ${this.pdfText.length}`);
      return this.pdfText;
    } catch (error) {
      console.error('Error parsing PDF:', error);
      throw new Error('Failed to parse PDF');
    }
  }

  /**
   * Split text into overlapping chunks
   * This helps maintain context across chunk boundaries
   */
  chunkText(text, chunkSize = config.chunkSize, overlap = config.chunkOverlap) {
    const chunks = [];
    const sentences = text.split(/(?<=[.?!])\s+/);
    
    let currentChunk = '';
    
    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim();
      
      if ((currentChunk + sentence).length > chunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        
        // Create overlap by including last part of previous chunk
        const words = currentChunk.split(' ');
        const overlapWords = words.slice(-Math.floor(overlap / 10));
        currentChunk = overlapWords.join(' ') + ' ' + sentence;
      } else {
        currentChunk += (currentChunk ? ' ' : '') + sentence;
      }
    }
    
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
    
    this.chunks = chunks;
    console.log(`✓ Text split into ${chunks.length} chunks`);
    return chunks;
  }

  /**
   * Initialize PDF processing
   */
  async initialize(pdfPath) {
    await this.parsePDF(pdfPath);
    this.chunkText(this.pdfText);
    return this.chunks;
  }

  getChunks() {
    return this.chunks;
  }
}

module.exports = new PDFService();
const config = require('../config/config');

class EmbeddingService {
  constructor() {
    this.embeddings = [];
    this.chunks = [];
  }

  /**
   * Simple word-based embedding
   * Creates a vector representation based on word frequencies
   */
  createSimpleEmbedding(text) {
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2);
    
    const wordFreq = {};
    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });
    
    return wordFreq;
  }

  /**
   * Calculate cosine similarity between two embeddings
   */
  cosineSimilarity(embedding1, embedding2) {
    const allKeys = new Set([
      ...Object.keys(embedding1),
      ...Object.keys(embedding2)
    ]);
    
    let dotProduct = 0;
    let mag1 = 0;
    let mag2 = 0;
    
    allKeys.forEach(key => {
      const val1 = embedding1[key] || 0;
      const val2 = embedding2[key] || 0;
      dotProduct += val1 * val2;
      mag1 += val1 * val1;
      mag2 += val2 * val2;
    });
    
    if (mag1 === 0 || mag2 === 0) return 0;
    
    return dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2));
  }

  /**
   * Store chunks and create embeddings
   */
  storeChunks(chunks) {
    this.chunks = chunks;
    this.embeddings = chunks.map(chunk => this.createSimpleEmbedding(chunk));
    console.log(`✓ Created embeddings for ${chunks.length} chunks`);
  }

  /**
   * Retrieve most relevant chunks based on similarity
   */
  retrieveRelevantChunks(question, topK = 3) {
    const questionEmbedding = this.createSimpleEmbedding(question);
    
    const similarities = this.embeddings.map((embedding, index) => ({
      index,
      score: this.cosineSimilarity(questionEmbedding, embedding),
      chunk: this.chunks[index]
    }));
    
    // Sort by similarity score (highest first)
    similarities.sort((a, b) => b.score - a.score);
    
    // Filter by threshold
    const relevant = similarities.filter(
      item => item.score >= config.similarityThreshold
    );
    
    console.log(`Question: "${question}"`);
    console.log(`Top similarity score: ${similarities[0]?.score.toFixed(3) || 0}`);
    console.log(`Chunks above threshold (${config.similarityThreshold}): ${relevant.length}`);
    
    return {
      found: relevant.length > 0,
      chunks: relevant.slice(0, topK).map(item => item.chunk),
      scores: relevant.slice(0, topK).map(item => item.score)
    };
  }
}

module.exports = new EmbeddingService();
class LLMService {
  /**
   * Format answer using ONLY the provided context chunks
   * Simple text extraction - no external API needed
   */
  async generateAnswer(question, contextChunks) {
    // Clean and extract Q&A pairs from chunks
    const qaPattern = /Q\d+:\s*([^?]+\?)\s*([^Q]+)/g;
    const allQAs = [];
    
    // Extract all Q&A pairs from chunks
    for (const chunk of contextChunks) {
      let match;
      while ((match = qaPattern.exec(chunk)) !== null) {
        allQAs.push({
          question: match[1].trim(),
          answer: match[2].trim().replace(/\s+/g, ' ')
        });
      }
    }
    
    // If no structured Q&A found, fall back to sentence extraction
    if (allQAs.length === 0) {
      return this.extractRelevantSentences(question, contextChunks);
    }
    
    // Find the most relevant Q&A pair
    const questionLower = question.toLowerCase();
    const questionWords = questionLower
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 3);
    
    // Score each Q&A pair
    const scoredQAs = allQAs.map(qa => {
      const qaText = (qa.question + ' ' + qa.answer).toLowerCase();
      const matchCount = questionWords.filter(word => qaText.includes(word)).length;
      
      return {
        ...qa,
        score: matchCount
      };
    });
    
    // Sort by relevance
    scoredQAs.sort((a, b) => b.score - a.score);
    
    // Return the best matching answer(s)
    if (scoredQAs.length > 0 && scoredQAs[0].score > 0) {
      // Get top answer
      const topAnswer = scoredQAs[0].answer;
      
      // If there are multiple highly relevant answers, combine them
      const relevantAnswers = scoredQAs
        .filter(qa => qa.score >= scoredQAs[0].score * 0.7)
        .slice(0, 2)
        .map(qa => qa.answer);
      
      // Remove duplicates and combine
      const uniqueAnswers = [...new Set(relevantAnswers)];
      return uniqueAnswers.join(' ');
    }
    
    // Fallback to sentence extraction
    return this.extractRelevantSentences(question, contextChunks);
  }
  
  /**
   * Fallback method for extracting relevant sentences
   */
  extractRelevantSentences(question, contextChunks) {
    const questionLower = question.toLowerCase();
    const questionWords = questionLower
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 3);
    
    let bestSentences = [];
    
    for (const chunk of contextChunks) {
      // Clean up the chunk
      const cleanChunk = chunk.replace(/Q\d+:/g, '').replace(/\s+/g, ' ');
      const sentences = cleanChunk.split(/(?<=[.?!])\s+/);
      
      for (const sentence of sentences) {
        const sentenceLower = sentence.toLowerCase();
        
        // Skip very short sentences
        if (sentence.trim().length < 20) continue;
        
        const matchCount = questionWords.filter(word => 
          sentenceLower.includes(word)
        ).length;
        
        if (matchCount > 0) {
          bestSentences.push({
            text: sentence.trim(),
            score: matchCount
          });
        }
      }
    }
    
    // Sort by relevance
    bestSentences.sort((a, b) => b.score - a.score);
    
    if (bestSentences.length === 0) {
      return contextChunks.join(' ').replace(/Q\d+:/g, '').trim();
    }
    
    // Get top 2-3 most relevant sentences
    const topSentences = bestSentences
      .slice(0, 3)
      .map(s => s.text)
      .filter((v, i, a) => a.indexOf(v) === i); // Remove duplicates
    
    return topSentences.join(' ');
  }
}

module.exports = new LLMService();
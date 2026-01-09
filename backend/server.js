const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/config');
const pdfService = require('./services/pdfService');
const embeddingService = require('./services/embeddingService');
const llmService = require('./services/llmService');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize PDF processing on startup
let isInitialized = false;

async function initializeSystem() {
  try {
    console.log('🚀 Initializing PDF FAQ Chatbot...');
    
    const pdfPath = path.join(__dirname, 'data', 'FAQ_source.pdf');
    
    // Parse and chunk PDF
    const chunks = await pdfService.initialize(pdfPath);
    
    // Create embeddings
    embeddingService.storeChunks(chunks);
    
    isInitialized = true;
    console.log('✅ System initialized successfully!\n');
  } catch (error) {
    console.error('❌ Failed to initialize system:', error);
    process.exit(1);
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    initialized: isInitialized
  });
});

// Main chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({
        error: 'Please provide a valid question'
      });
    }

    console.log('\n📝 Processing question:', question);

    // Step 1: Retrieve relevant chunks
    const retrievalResult = embeddingService.retrieveRelevantChunks(question);

    // Step 2: Check if relevant information was found
    if (!retrievalResult.found) {
      console.log('❌ No relevant information found in PDF');
      return res.json({
        answer: 'The answer is not present in the document.',
        source: 'retrieval_threshold',
        confidence: 'none'
      });
    }

    console.log(`✓ Found ${retrievalResult.chunks.length} relevant chunks`);

    // Step 3: Use LLM to format/summarize the answer
    const answer = await llmService.generateAnswer(question, retrievalResult.chunks);

    console.log('✅ Answer generated successfully\n');

    res.json({
      answer,
      source: 'pdf_context',
      confidence: 'high',
      relevanceScores: retrievalResult.scores
    });

  } catch (error) {
    console.error('Error processing chat request:', error);
    res.status(500).json({
      error: 'An error occurred while processing your question'
    });
  }
});

// Start server
const PORT = config.port;

initializeSystem().then(() => {
  app.listen(PORT, () => {
    console.log(`🌐 Server running on http://localhost:${PORT}`);
    console.log(`📊 Similarity threshold: ${config.similarityThreshold}`);
    console.log(`🔧 Using simple text-based answer extraction (no external API)`);
  });
});
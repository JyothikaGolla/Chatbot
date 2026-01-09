require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  similarityThreshold: parseFloat(process.env.SIMILARITY_THRESHOLD) || 0.3,
  chunkSize: 300,
  chunkOverlap: 50
};
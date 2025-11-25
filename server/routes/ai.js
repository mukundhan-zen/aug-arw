import express from 'express';
import aiService from '../services/aiService.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Check AI service status (public endpoint)
router.get('/status', (req, res) => {
  try {
    const isEnabled = aiService.isEnabled();
    res.json({
      enabled: isEnabled,
      message: isEnabled ? 'AI service is available' : 'AI service is not configured'
    });
  } catch (error) {
    console.error('AI Status Error:', error);
    res.status(500).json({
      error: 'Failed to check AI service status',
      details: error.stack
    });
  }
});

// Apply authentication to all other AI routes
router.use(authenticateToken);

// Generate insights for data
router.post('/insights', async (req, res) => {
  try {
    const { data, dataType, userQuery } = req.body;

    if (!data) {
      return res.status(400).json({ error: 'Data is required' });
    }

    if (!dataType) {
      return res.status(400).json({ error: 'Data type is required' });
    }

    const result = await aiService.generateInsights(data, dataType, userQuery);
    res.json(result);
  } catch (error) {
    console.error('AI Insights Error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to generate insights',
      details: error.stack
    });
  }
});

// Ask a specific question about data
router.post('/ask', async (req, res) => {
  try {
    const { data, dataType, question } = req.body;

    if (!data) {
      return res.status(400).json({ error: 'Data is required' });
    }

    if (!dataType) {
      return res.status(400).json({ error: 'Data type is required' });
    }

    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const result = await aiService.askQuestion(data, dataType, question);
    res.json(result);
  } catch (error) {
    console.error('AI Ask Error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to process question',
      details: error.stack
    });
  }
});

// Generate summary of data
router.post('/summary', async (req, res) => {
  try {
    const { data, dataType } = req.body;

    if (!data) {
      return res.status(400).json({ error: 'Data is required' });
    }

    if (!dataType) {
      return res.status(400).json({ error: 'Data type is required' });
    }

    const summary = await aiService.summarizeData(data, dataType);
    res.json({ summary });
  } catch (error) {
    console.error('AI Summary Error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to generate summary',
      details: error.stack
    });
  }
});

// Generate recommendations based on data
router.post('/recommendations', async (req, res) => {
  try {
    const { data, dataType, clientProfile } = req.body;

    if (!data) {
      return res.status(400).json({ error: 'Data is required' });
    }

    if (!dataType) {
      return res.status(400).json({ error: 'Data type is required' });
    }

    const recommendations = await aiService.generateRecommendations(data, dataType, clientProfile);
    res.json({ recommendations });
  } catch (error) {
    console.error('AI Recommendations Error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to generate recommendations',
      details: error.stack
    });
  }
});

export default router;
import express from 'express';
import { CohereClient } from 'cohere-ai';

const router = express.Router();

// To set the Cohere API key, add COHERE_API_KEY to the .env file in the backend directory
// You can get an API key from https://dashboard.cohere.ai/
const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY,
});

router.post('/message', async (req, res) => {
  const { message } = req.body;
  console.log('Received message:', message);
  try {
    const response = await cohere.chat({
      model: 'command-r7b-12-2024',
      message: `You are the Dean of Students at a university. Provide helpful, professional, and empathetic responses to student inquiries. Keep responses concise and relevant.\n\nStudent: ${message}\n\nDean:`,
      maxTokens: 100,
      temperature: 0.7,
    });
    console.log('Cohere response:', response);
    const deanResponse = response.text?.trim() || 'Sorry, I could not generate a response.';
    res.json({ response: deanResponse });
  } catch (error) {
    console.error('Cohere error:', error);
    res.status(500).json({ error: 'Failed to get AI response' });
  }
});

export default router;

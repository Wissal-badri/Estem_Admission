/**
 * @file routes/ttsRoutes.js
 * @description Proxy route for ElevenLabs Text-to-Speech API.
 * Keeps the API key server-side for security.
 */

const express = require('express');
const router = express.Router();
const axios = require('axios');

// ElevenLabs voice ID — "Bella" (female, dynamic, faster)
// You can change this to any voice from https://api.elevenlabs.io/v1/voices
const VOICE_ID = 'EXAVITQu4vr4xnSDxMaL';

/**
 * POST /api/tts/speak
 * Body: { text: string }
 * Returns: audio/mpeg stream
 */
router.post('/speak', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Text is required.' });
    }

    // Clean the text: remove markdown, icons, emojis, and links, and fix ESTEM pronunciation
    const cleanText = text
      .replace(/ICON_\w+/g, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/### (.*?)(?:\n|$)/g, '$1. ')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[👋🎓📊💡✅❌🔗📎📄🎯💼🏢🔬⚙️💰⚖️💻🏗️🏭]/g, '')
      .replace(/\bESTEM\b/gi, 'Estème')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) {
      return res.status(400).json({ success: false, message: 'No speakable text after cleaning.' });
    }

    // Limit text length to avoid high API costs (max ~5000 chars)
    const limitedText = cleanText.substring(0, 5000);

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ success: false, message: 'TTS API key not configured.' });
    }

    const response = await axios({
      method: 'POST',
      url: `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      data: {
        text: limitedText,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true,
        },
      },
      responseType: 'arraybuffer',
      timeout: 30000,
    });

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': response.data.byteLength,
      'Cache-Control': 'no-cache',
    });

    return res.send(Buffer.from(response.data));
  } catch (err) {
    console.error('TTS Error:', err?.response?.status, err?.response?.data?.toString?.() || err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate speech.',
    });
  }
});

module.exports = router;

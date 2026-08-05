import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Modality, GenerateVideosOperation } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set in environment variables');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Convert raw 16-bit PCM buffer (mono) into a playable RIFF WAV Buffer
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitDepth = 16): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size
  header.writeUInt16LE(1, 20); // AudioFormat PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * numChannels * (bitDepth / 8), 28); // ByteRate
  header.writeUInt16LE(numChannels * (bitDepth / 8), 32); // BlockAlign
  header.writeUInt16LE(bitDepth, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // 1. Text to Speech Endpoint
  app.post('/api/tts', async (req, res) => {
    try {
      const { text, voice = 'Kore', emotion = '', speakerType = 'single', multiSpeakers = [] } = req.body;
      if (!text || typeof text !== 'string') {
        res.status(400).json({ error: 'Text prompt is required for TTS' });
        return;
      }

      const ai = getAiClient();
      let response;

      if (speakerType === 'multi' && Array.isArray(multiSpeakers) && multiSpeakers.length >= 2) {
        const promptText = `TTS the following conversation:\n${text}`;
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-tts-preview',
          contents: [{ parts: [{ text: promptText }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: multiSpeakers.slice(0, 2).map((sp: any) => ({
                  speaker: sp.speaker || 'Speaker',
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: sp.voice || 'Kore' },
                  },
                })),
              },
            },
          },
        });
      } else {
        const formattedPrompt = emotion ? `Say ${emotion}: ${text}` : text;
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-tts-preview',
          contents: [{ parts: [{ text: formattedPrompt }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice },
              },
            },
          },
        });
      }

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(500).json({ error: 'Failed to generate speech audio from Gemini API' });
        return;
      }

      const pcmBuffer = Buffer.from(base64Audio, 'base64');
      const wavBuffer = pcmToWav(pcmBuffer, 24000, 1, 16);
      const wavBase64 = wavBuffer.toString('base64');

      res.json({
        audioUrl: `data:audio/wav;base64,${wavBase64}`,
        durationEstimate: Math.round((pcmBuffer.length / (24000 * 2)) * 10) / 10,
        voice,
      });
    } catch (err: any) {
      console.error('TTS Error:', err);
      res.status(500).json({ error: err.message || 'Error generating text to speech' });
    }
  });

  // 2. Video Script & Scene Storyboard Generator
  app.post('/api/generate-script', async (req, res) => {
    try {
      const { topic, style = 'Cinematic', targetDuration = 15, voice = 'Kore', aspectRatio = '16:9' } = req.body;
      if (!topic) {
        res.status(400).json({ error: 'Topic is required' });
        return;
      }

      const ai = getAiClient();
      const prompt = `You are a professional video director and screenwriter. Create a complete multi-scene video script for the following topic: "${topic}".
Style: ${style}
Target Duration: ${targetDuration} seconds
Aspect Ratio: ${aspectRatio}

Break down the idea into 2 to 4 detailed video scenes.
Return JSON matching this exact structure:
{
  "title": "Catchy Title",
  "summary": "Brief summary of the video content",
  "estimatedDuration": ${targetDuration},
  "scenes": [
    {
      "sceneNumber": 1,
      "duration": 5,
      "narration": "Exact text to be spoken in TTS voiceover for this scene",
      "visualPrompt": "Detailed photorealistic text-to-video / keyframe prompt describing subject, lighting, camera angle, motion, environment, and visual atmosphere in ${style} style",
      "cameraMotion": "e.g. Slow pan right, Cinematic zoom in, Drone high angle",
      "voiceEmotion": "e.g. Enthusiastic, Soothing, Mysterious, Professional"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const jsonText = response.text || '{}';
      const parsedData = JSON.parse(jsonText);
      res.json(parsedData);
    } catch (err: any) {
      console.error('Script Generation Error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate video script' });
    }
  });

  // 3. Prompt Enhancer Endpoint
  app.post('/api/enhance-prompt', async (req, res) => {
    try {
      const { prompt: userPrompt, style = 'Cinematic' } = req.body;
      if (!userPrompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const ai = getAiClient();
      const systemInstruction = `You are an expert AI video prompt engineer for models like Veo, Sora, and Runway. Enhance simple user ideas into high-definition cinematic video prompts. Include details on lighting, camera motion, atmosphere, surface textures, focal length, color grading, and style aesthetic.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `Enhance this raw prompt for a ${style} video: "${userPrompt}". Provide 3 prompt variations (Cinematic Ultra-Real, Stylized Creative, and Action Dynamic) and a recommended narration script.`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
        },
      });

      const jsonText = response.text || '{}';
      res.json(JSON.parse(jsonText));
    } catch (err: any) {
      console.error('Enhance Prompt Error:', err);
      res.status(500).json({ error: err.message || 'Failed to enhance prompt' });
    }
  });

  // 4. Generate Image Keyframe Endpoint
  app.post('/api/generate-image', async (req, res) => {
    try {
      const { prompt: imagePrompt, aspectRatio = '16:9' } = req.body;
      if (!imagePrompt) {
        res.status(400).json({ error: 'Image prompt is required' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [{ text: `${imagePrompt}, masterpiece, highly detailed, photorealistic render` }],
        },
        config: {
          imageConfig: {
            aspectRatio: (aspectRatio === '9:16' || aspectRatio === '16:9' || aspectRatio === '1:1' || aspectRatio === '4:3' || aspectRatio === '3:4') ? aspectRatio : '16:9',
          },
        },
      });

      let imageUrl = '';
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!imageUrl) {
        res.status(500).json({ error: 'No image data returned from image generation' });
        return;
      }

      res.json({ imageUrl });
    } catch (err: any) {
      console.error('Image Generation Error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate keyframe image' });
    }
  });

  // 5. Veo Video Generation Endpoints (3-step POST pattern)
  app.post('/api/generate-video', async (req, res) => {
    try {
      const { prompt: videoPrompt, imageBase64, aspectRatio = '16:9', resolution = '720p' } = req.body;
      if (!videoPrompt && !imageBase64) {
        res.status(400).json({ error: 'Either prompt or image is required for video generation' });
        return;
      }

      const ai = getAiClient();
      const configObj: any = {
        numberOfVideos: 1,
        resolution: resolution === '1080p' ? '1080p' : '720p',
        aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9',
      };

      const payload: any = {
        model: 'veo-3.1-lite-generate-preview',
        config: configObj,
      };

      if (videoPrompt) {
        payload.prompt = videoPrompt;
      }

      if (imageBase64) {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        payload.image = {
          imageBytes: cleanBase64,
          mimeType: 'image/png',
        };
      }

      const operation = await ai.models.generateVideos(payload);
      res.json({ operationName: operation.name });
    } catch (err: any) {
      console.error('Generate Video Start Error:', err);
      res.status(500).json({ error: err.message || 'Failed to start video generation' });
    }
  });

  app.post('/api/video-status', async (req, res) => {
    try {
      const { operationName } = req.body;
      if (!operationName) {
        res.status(400).json({ error: 'operationName is required' });
        return;
      }

      const ai = getAiClient();
      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });

      res.json({
        done: updated.done,
        error: updated.error ? updated.error.message : undefined,
      });
    } catch (err: any) {
      console.error('Video Status Error:', err);
      res.status(500).json({ error: err.message || 'Failed to check video status' });
    }
  });

  app.post('/api/video-download', async (req, res) => {
    try {
      const { operationName } = req.body;
      if (!operationName) {
        res.status(400).json({ error: 'operationName is required' });
        return;
      }

      const ai = getAiClient();
      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });

      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
      if (!uri) {
        res.status(404).json({ error: 'Video URI not found in operation response' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      const videoRes = await fetch(uri, {
        headers: { 'x-goog-api-key': apiKey || '' },
      });

      if (!videoRes.ok) {
        res.status(videoRes.status).json({ error: `Failed to fetch video stream: ${videoRes.statusText}` });
        return;
      }

      res.setHeader('Content-Type', 'video/mp4');
      if (videoRes.body) {
        const arrayBuffer = await videoRes.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));
      } else {
        res.status(500).json({ error: 'Empty video stream body' });
      }
    } catch (err: any) {
      console.error('Video Download Error:', err);
      res.status(500).json({ error: err.message || 'Failed to download video' });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

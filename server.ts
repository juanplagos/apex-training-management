import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check API
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // AI Workout Routine Generator Endpoint
  app.post('/api/ai/generate-workout', async (req, res) => {
    try {
      const { goal, difficulty, durationMinutes, targetMuscles, equipment, injuryNotes } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        // Fallback intelligent response if API key isn't provided
        return res.json({
          title: `AI ${goal || 'Strength'} Builder`,
          description: `Custom generated workout tailored for ${difficulty || 'Intermediate'} level targeting ${targetMuscles?.join(', ') || 'Full Body'}.`,
          category: goal || 'Strength & Conditioning',
          estimatedDurationMinutes: durationMinutes || 60,
          difficulty: difficulty || 'Intermediate',
          tags: targetMuscles || ['Strength', 'Full Body'],
          exercises: [
            {
              id: `ai-ex-1-${Date.now()}`,
              exerciseId: 'ex-1',
              exerciseName: 'Barbell Back Squat',
              category: 'Strength',
              sets: 4,
              reps: '6-8',
              targetRpe: 8,
              targetWeightLbs: 225,
              restSeconds: 120,
              notes: 'Focus on depth and bracing. Keep knees tracking over toes.',
            },
            {
              id: `ai-ex-2-${Date.now()}`,
              exerciseId: 'ex-2',
              exerciseName: 'Barbell Bench Press',
              category: 'Strength',
              sets: 4,
              reps: '8-10',
              targetRpe: 8,
              targetWeightLbs: 185,
              restSeconds: 90,
              notes: 'Controlled 2-second eccentric phase. Touch chest lightly.',
            },
            {
              id: `ai-ex-3-${Date.now()}`,
              exerciseId: 'ex-6',
              exerciseName: 'Lat Pulldown (Neutral Grip)',
              category: 'Hypertrophy',
              sets: 3,
              reps: '10-12',
              targetRpe: 8.5,
              targetWeightLbs: 120,
              restSeconds: 75,
              notes: 'Depress shoulder blades before pulling. Squeeze lat at bottom.',
            },
            {
              id: `ai-ex-4-${Date.now()}`,
              exerciseId: 'ex-10',
              exerciseName: 'Lateral Dumbbell Raises',
              category: 'Hypertrophy',
              sets: 3,
              reps: '12-15',
              targetRpe: 9,
              targetWeightLbs: 25,
              restSeconds: 60,
              notes: 'Controlled tempo without body swing.',
            }
          ]
        });
      }

      // Initialize Gemini AI Client
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
You are an elite, CSCS-certified strength & conditioning coach designing a bespoke training routine for a client.

Client Profile & Constraints:
- Primary Goal: ${goal || 'Hypertrophy & Strength'}
- Experience Level: ${difficulty || 'Intermediate'}
- Time Cap: ${durationMinutes || 60} minutes
- Target Muscle Groups / Focus: ${targetMuscles ? targetMuscles.join(', ') : 'Chest, Legs, Back'}
- Available Equipment: ${equipment ? equipment.join(', ') : 'Barbell, Dumbbells, Cable Station, Bench'}
- Injury Notes / Restrictions: ${injuryNotes ? JSON.stringify(injuryNotes) : 'None'}

Please output JSON ONLY adhering strictly to this format:
{
  "title": "Short punchy routine name",
  "description": "2-sentence objective description highlighting stimulus and tempo cues",
  "category": "e.g. Strength & Conditioning or Hypertrophy or Mobility & Rehab",
  "estimatedDurationMinutes": ${durationMinutes || 60},
  "difficulty": "${difficulty || 'Intermediate'}",
  "tags": ["Tag1", "Tag2"],
  "exercises": [
    {
      "exerciseId": "ex-1",
      "exerciseName": "Exercise Name",
      "category": "Strength" or "Hypertrophy" or "Mobility" or "Cardio" or "Rehab",
      "sets": 3,
      "reps": "8-10",
      "targetRpe": 8,
      "targetWeightLbs": 185,
      "restSeconds": 90,
      "notes": "Coaching cue for client"
    }
  ]
}
Include 4 to 6 exercise items. Respect injury limitations!
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        }
      });

      const responseText = response.text || '';
      const parsedData = JSON.parse(responseText);

      // Add unique IDs to exercises
      parsedData.exercises = parsedData.exercises.map((ex: any, idx: number) => ({
        ...ex,
        id: `ai-ex-${idx}-${Date.now()}`
      }));

      return res.json(parsedData);
    } catch (error: any) {
      console.error('Error in AI Workout Generation:', error);
      return res.status(500).json({ 
        error: 'Failed to generate AI routine', 
        details: error?.message || String(error) 
      });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Apex Training Management Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});

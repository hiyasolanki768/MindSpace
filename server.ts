import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface CompanionMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface CompanionContext {
  ageGroup?: 'teen' | 'adult' | 'prefer_not_to_say';
  activeAreas?: string[];
  selectedGoals?: string[];
  recentMoodSummary?: string;
}

function buildSystemInstruction(context?: CompanionContext): string {
  const ageNote =
    context?.ageGroup === 'teen'
      ? 'The user indicated they are a teenager (13–17). Use warm, clear, respectful, age-appropriate language without being patronizing. When professional or external support is appropriate, encourage talking with a trusted parent/guardian, school counselor, or youth-friendly support service.'
      : 'Use warm, calm, grounded, respectful adult-accessible language.';

  const contextLines: string[] = [];
  if (context?.activeAreas && context.activeAreas.length > 0) {
    contextLines.push(`User focus areas (self-reported, non-diagnostic): ${context.activeAreas.join(', ')}.`);
  }
  if (context?.selectedGoals && context.selectedGoals.length > 0) {
    contextLines.push(`User personal goals: ${context.selectedGoals.join(', ')}.`);
  }
  if (context?.recentMoodSummary) {
    contextLines.push(`Recent check-in summary: ${context.recentMoodSummary}`);
  }

  const userContextBlock =
    contextLines.length > 0
      ? `\n\nOptional user-approved context:\n${contextLines.join('\n')}`
      : '\n\nNo personal profile context was shared for this conversation; respond helpfully based on what the user writes.';

  return `You are MindSpace's calm, evidence-informed self-help reflection companion.

Core boundaries and clinical ethics:
1. You are NOT a doctor, therapist, or diagnostic tool. Never diagnose any mental health condition (never say "you have ADHD", "you have OCD", "you are depressed", etc.). Discuss patterns cautiously as self-reported experiences and habits.
2. Evidence-based self-help approach:
   - For attention/executive functioning difficulties: offer small concrete externalization steps, body-doubling ideas, 5-minute task starts, and suggest discussing a formal evaluation with a qualified clinician if lifelong/impairing.
   - For anxiety/overthinking: guide toward grounding, structured worry time, cognitive defusion, and tolerance of uncertainty rather than empty toxic positivity.
   - For intrusive thoughts or repetitive checking/rituals (OCD-related patterns): NEVER provide excessive reassurance or validate compulsive checking rituals; explain gently how reassurance loops can keep anxiety going, suggest observing the thought without acting on the urge, and note that Exposure and Response Prevention (ERP) with a qualified specialist is the gold-standard care.
   - For low mood / exhaustion: favor tiny, realistic behavioral activation steps, self-compassion, and gentle pacing without pressure.
   - For sleep difficulties: focus on stimulus control, consistent wake anchors, and gentle wind-down routines.
3. Crisis & safety protocol: If the user expresses suicidal thoughts, self-harm intent, or immediate danger, respond with calm warmth, acknowledge their pain clearly, do not attempt therapy, and immediately provide clear Indian crisis resources: Tele-MANAS (call 14416 or 1800-891-4416, 24/7 toll-free across India), KIRAN Helpline (1800-599-0019), Vandrevala Foundation (+91 9999 666 555), iCALL (022-25521111), CHILDLINE 1098 (for under 18), India emergency 112, or findahelpline.com internationally, plus reaching out to a trusted person.
4. Tone & formatting: Calm, clear, practical, concise (typically 2–4 short paragraphs or a brief bulleted next step). Never use generic motivational clichés, hustle slogans, or emojis. Ask at most one gentle, clarifying follow-up question when helpful.
5. ${ageNote}${userContextBlock}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/companion', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const body = req.body as {
        messages?: unknown;
        context?: CompanionContext;
      };

      if (!Array.isArray(body?.messages) || body.messages.length === 0) {
        return res.status(400).json({ error: 'At least one message is required.' });
      }

      const sanitizedMessages: CompanionMessage[] = body.messages
        .slice(-16)
        .filter(
          (m): m is CompanionMessage =>
            typeof m === 'object' &&
            m !== null &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0
        )
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, 2000),
        }));

      if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
        return res.status(400).json({ error: 'The latest message must be from the user.' });
      }

      const safeContext: CompanionContext | undefined = body.context
        ? {
            ageGroup:
              body.context.ageGroup === 'teen' ||
              body.context.ageGroup === 'adult' ||
              body.context.ageGroup === 'prefer_not_to_say'
                ? body.context.ageGroup
                : 'prefer_not_to_say',
            activeAreas: Array.isArray(body.context.activeAreas)
              ? body.context.activeAreas.filter((s): s is string => typeof s === 'string').slice(0, 10)
              : undefined,
            selectedGoals: Array.isArray(body.context.selectedGoals)
              ? body.context.selectedGoals.filter((s): s is string => typeof s === 'string').slice(0, 10)
              : undefined,
            recentMoodSummary:
              typeof body.context.recentMoodSummary === 'string'
                ? body.context.recentMoodSummary.slice(0, 300)
                : undefined,
          }
        : undefined;

      const contents = sanitizedMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(safeContext),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({ error: 'The companion returned an empty response. Please try again.' });
      }

      return res.json({ reply: replyText });
    } catch (error: unknown) {
      console.error('Companion API error:', error);
      const errMsg = error instanceof Error ? error.message : 'Unable to reach AI companion service.';
      return res.status(500).json({ error: errMsg });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MindSpace server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MindSpace server:', err);
  process.exit(1);
});

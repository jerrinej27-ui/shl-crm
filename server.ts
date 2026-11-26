import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please check your Settings > Secrets panel.');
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

// 1. Live AI Lead Scoring & Next-Best-Action
app.post('/api/ai/score-lead', async (req, res) => {
  try {
    const { lead } = req.body as {
      lead?: {
        name?: string;
        persona?: string;
        organization?: string;
        programInterest?: string;
        source?: string;
        status?: string;
        notes?: string;
      };
    };

    if (!lead || !lead.name) {
      return res.status(400).json({ error: 'Lead payload with name is required.' });
    }

    const ai = getAiClient();
    const prompt = `Evaluate this Social House Learning (SHL) prospective lead and return a realistic lead qualification score (0-100), tier ("Hot", "Warm", or "Nurture"), concise rationale (max 2 sentences), and concrete next-best-action for an SHL counselor.

Lead Details:
- Name: ${lead.name}
- Persona: ${lead.persona || 'Student'}
- Organization / School / College: ${lead.organization || 'Independent'}
- Program Interest: ${lead.programInterest || 'Global Youth Summit'}
- Source: ${lead.source || 'Website'}
- Current Status: ${lead.status || 'New'}
- Counselor Notes / Context: ${lead.notes || 'No prior notes recorded.'}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are the Lead Intelligence Engine for Social House Learning (SHL), an international youth leadership, MUN, policy simulation, and future-skills education organization. Output precise, grounded JSON.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: 'Lead score from 0 to 100' },
            tier: { type: Type.STRING, description: 'One of: Hot, Warm, Nurture' },
            rationale: { type: Type.STRING, description: 'Brief 1-2 sentence explanation' },
            nextAction: { type: Type.STRING, description: 'Specific recommended follow-up action' },
          },
          required: ['score', 'tier', 'rationale', 'nextAction'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const safeScore = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 72)));
    return res.json({
      score: safeScore,
      tier: parsed.tier || (safeScore >= 80 ? 'Hot' : safeScore >= 55 ? 'Warm' : 'Nurture'),
      rationale: String(parsed.rationale || 'High alignment with SHL flagship experiential programs.').slice(0, 580),
      nextAction: String(parsed.nextAction || 'Schedule a 15-minute discovery call and share the program dossier.').slice(0, 240),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to score lead with Gemini AI.';
    console.error('[/api/ai/score-lead]', message);
    return res.status(500).json({ error: message });
  }
});

// 2. Live Personalized SHL Program Recommendations
app.post('/api/ai/recommend-programs', async (req, res) => {
  try {
    const { interests, role, goals, programs } = req.body as {
      interests?: string;
      role?: string;
      goals?: string;
      programs?: Array<{ id: string; title: string; category: string; location: string; summary?: string }>;
    };

    if (!programs || programs.length === 0) {
      return res.status(400).json({ error: 'Available SHL programs list is required.' });
    }

    const ai = getAiClient();
    const catalogText = programs
      .map((p) => `- ID: ${p.id} | Title: ${p.title} | Category: ${p.category} | Location: ${p.location} | Summary: ${p.summary || ''}`)
      .join('\n');

    const prompt = `Recommend the top 3 best-matching Social House Learning (SHL) programs for this user.

User Profile:
- Role: ${role || 'Student'}
- Interests: ${interests || 'Global leadership, diplomacy, public speaking, policy'}
- Goals: ${goals || 'International university exposure and practical leadership credentials'}

Available SHL Programs:
${catalogText}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are the SHL Academic & Opportunity Advisor. Match the user ONLY to program IDs from the provided SHL catalog. Explain why each match fits their goals in 1 concise sentence.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  programId: { type: Type.STRING },
                  matchPercent: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                },
                required: ['programId', 'matchPercent', 'reason'],
              },
            },
          },
          required: ['recommendations'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{"recommendations":[]}').trim());
    return res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate program recommendations.';
    console.error('[/api/ai/recommend-programs]', message);
    return res.status(500).json({ error: message });
  }
});

// 3. Context-Aware AI Customer Assistant (Continuity Enabled)
app.post('/api/ai/assistant', async (req, res) => {
  try {
    const { message, customerName, role, contextSummary, history } = req.body as {
      message?: string;
      customerName?: string;
      role?: string;
      contextSummary?: string;
      history?: Array<{ sender: string; text: string }>;
    };

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const ai = getAiClient();
    const transcript = (history || [])
      .slice(-6)
      .map((h) => `${h.sender}: ${h.text}`)
      .join('\n');

    const prompt = `Customer Context (so they never have to repeat themselves):
- Name: ${customerName || 'SHL Member'}
- Role: ${role || 'Student'}
- Active SHL Summary: ${contextSummary || 'Exploring SHL summits and workshops'}

Recent Thread:
${transcript || '(Start of conversation)'}

Latest Customer Message:
${message.trim()}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are the official Social House Learning (SHL) Student & Partner Advisor inside NEXUS CRM. Be warm, concise (2-4 sentences), accurate, and reference the customer context naturally so they never have to repeat prior enquiry details. SHL programs include London Global Youth Summit (Oxford/Cambridge/London exposure), New Delhi Global Youth Summit, Chandigarh Global Youth Summit, Libre by SHL, Leadership & Policy Simulations, and Institutional Partnerships. Contact: info.socialhouselearning@gmail.com.',
      },
    });

    return res.json({ reply: response.text || 'Thank you for reaching out to Social House Learning. An SHL counselor will follow up shortly.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI assistant request failed.';
    console.error('[/api/ai/assistant]', message);
    return res.status(500).json({ error: message });
  }
});

// 4. Staff Smart Reply & Campaign Draft Composer
app.post('/api/ai/draft-reply', async (req, res) => {
  try {
    const { contactName, channel, context, tone } = req.body as {
      contactName?: string;
      channel?: string;
      context?: string;
      tone?: string;
    };

    if (!context || !context.trim()) {
      return res.status(400).json({ error: 'Conversation or enquiry context is required.' });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Draft a ready-to-send ${channel || 'email'} reply from a Social House Learning (SHL) counselor to ${contactName || 'the student/partner'}.
Tone: ${tone || 'Warm, institutional, trustworthy, concise'}.
Context: ${context.trim()}`,
      config: {
        systemInstruction:
          'Write polished, ready-to-send SHL communications. Keep WhatsApp drafts under 60 words and Email drafts concise (under 120 words) with a clear next step. No placeholder brackets where avoidable.',
      },
    });

    return res.json({ draft: response.text || '' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to draft reply.';
    console.error('[/api/ai/draft-reply]', message);
    return res.status(500).json({ error: message });
  }
});

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'nexus-crm-shl' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist/index.html'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`NEXUS CRM server running on http://0.0.0.0:${port}`);
  });
}

startServer();

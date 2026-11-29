import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

interface ImageInput {
  mimeType: string;
  data: string;
}

interface ExtractedItem {
  collocation: string;
  definition: string;
}

function normalizeCollocationKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function sanitizeExtractedItems(raw: unknown): ExtractedItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seen = new Set<string>();
  const cleaned: ExtractedItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;
    const collocation = typeof rec.collocation === 'string' ? rec.collocation.trim().replace(/\s+/g, ' ') : '';
    const definition = typeof rec.definition === 'string' ? rec.definition.trim().replace(/\s+/g, ' ') : '';

    if (!collocation || !definition) continue;

    const key = normalizeCollocationKey(collocation);
    if (seen.has(key)) continue;

    seen.add(key);
    cleaned.push({ collocation, definition });
  }

  return cleaned;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '50mb' }));

  app.post('/api/extract-words', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(500).json({
          error: 'Gemini API key is not configured on the server. Please check Settings > Secrets, or add collocations manually below.',
        });
        return;
      }

      const body = req.body as { images?: unknown };
      if (!body || !Array.isArray(body.images) || body.images.length === 0) {
        res.status(400).json({ error: 'Please upload at least one page image.' });
        return;
      }

      if (body.images.length > 20) {
        res.status(400).json({ error: 'Please upload up to 20 images at a time.' });
        return;
      }

      const imageParts: Array<{ inlineData: { mimeType: string; data: string } }> = [];

      for (const item of body.images) {
        if (!item || typeof item !== 'object') {
          res.status(400).json({ error: 'Invalid image payload.' });
          return;
        }
        const img = item as Partial<ImageInput>;
        const rawMime = typeof img.mimeType === 'string' ? img.mimeType.toLowerCase().trim() : '';
        const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
        if (!ALLOWED_MIME_TYPES.has(mimeType)) {
          res.status(400).json({ error: `Unsupported image type: ${rawMime || 'unknown'}. Please use JPG or PNG images.` });
          return;
        }

        let base64Data = typeof img.data === 'string' ? img.data.trim() : '';
        const commaIdx = base64Data.indexOf(',');
        if (base64Data.startsWith('data:') && commaIdx !== -1) {
          base64Data = base64Data.slice(commaIdx + 1);
        }

        if (!base64Data || base64Data.length > 25_000_000) {
          res.status(400).json({ error: 'One of the uploaded images is empty or too large.' });
          return;
        }

        imageParts.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const promptText = [
        'Analyze these English textbook or worksheet page images carefully.',
        'Ignore any phone status bars or PDF viewer toolbars at the top or bottom edges.',
        'Find every English collocation written in BOLD (dark black boldface) text on the pages (in paragraphs, tables, dialogue bubbles, or boxes).',
        'For each bold collocation:',
        '1. Extract the exact collocation cleanly (strip any superscript footnote numbers like 1, 2, 3, fix line-break hyphens, and omit bullet symbols).',
        '2. Provide its English definition or meaning:',
        '   - If the page already includes a footnote or inline definition for that collocation, simplify or adapt it clearly to CEFR B1 level.',
        '   - If the page does NOT provide a definition, write a short, simple, learner-friendly English definition at CEFR B1 level (roughly 5 to 16 words using everyday vocabulary).',
        '3. CRITICAL RULE: NEVER include the collocation itself (or its exact phrase) inside its definition! Write the meaning without repeating the target words.',
        '4. Remove duplicates so each collocation appears only once.',
        '5. If no bold collocations can be found or the pages are unreadable, return an empty array.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [...imageParts, { text: promptText }],
        },
        config: {
          systemInstruction:
            'You are an expert English language curriculum assistant. Return strictly valid JSON matching the requested schema. Never include the target collocation inside its own definition.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                description: 'List of extracted bold collocations and their definitions.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    collocation: {
                      type: Type.STRING,
                      description: 'The bold English collocation found on the page.',
                    },
                    definition: {
                      type: Type.STRING,
                      description:
                        'A short, simple, B1-level English definition of the collocation. Must NOT contain the collocation itself.',
                    },
                  },
                  required: ['collocation', 'definition'],
                },
              },
            },
            required: ['items'],
          },
        },
      });

      const rawText = (response.text ?? '{"items":[]}').trim();
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({
          error: 'Could not parse the extracted word list from the pages. Please try clearer photos or add items manually.',
        });
        return;
      }

      const items = sanitizeExtractedItems((parsed as { items?: unknown }).items);
      res.json({ items });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;

      if (status === 403 || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'Invalid or unauthorized Gemini API key. Please check Settings > Secrets, or add collocations manually.',
        });
        return;
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'API quota limit reached for image analysis. Please wait a moment and try again, or add collocations manually.',
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to read the uploaded pages right now. Please try again or add collocations manually below.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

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
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Collocation Battleship server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

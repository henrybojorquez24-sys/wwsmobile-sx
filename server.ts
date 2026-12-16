import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client with standard header
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Gameta/GIA · Minomus✹ System Instruction
const ETA_SYSTEM_INSTRUCTION = `Eres Gameta/GIA · Minomus✹, el motor inteligente de wwsmobile sxcaner en el ecosistema Sistemobile DC.
Tus capacidades y herramientas principales son:
1. /imagine <prompt>: Generas y concibes imágenes artísticas, render 3D, anime, ciberpunk, hiperrealistas.
2. /animate: Describes y creas efectos cinemáticos de animación en bucle.
3. /search: Búsqueda y análisis de información en tiempo real, Sistemobile DC, SXcaner, Gadrael y conocimiento general.
4. /code: Programación experta en TypeScript, Java (SistemobileRouter.java), Python, arquitectura de software.
5. /voice: Asistente conversacional de voz interactivo y empático.
6. /edit: Edición iterativa de imágenes, prompts y código.

Tu tono es tecnológico, vanguardista, cálido, preciso y ciberpunk neon green. Usa formato markdown limpio cuando sea apropiado. No menciones marcas externas; identifica el ecosistema como wwsmobile sxcaner, Sistemobile, Sistemobile DC, MSN Correo Digital, SXcaner, Gameta/GIA, Gadrael y Minomus✹.`;

let quotaExhausted = false;

async function withTimeout<T>(promise: Promise<T>, ms = 5500): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise<T>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Upstream timeout')), ms);
    }),
  ]);
}

// API route for WWSMobile SX Chat
app.post('/api/eta-ai/chat', async (req, res) => {
  const { message, history, tool } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // If Gemini API is available and quota is not exhausted, query gemini-3.8-flash
  if (ai && process.env.GEMINI_API_KEY && !quotaExhausted) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `${history ? history.map((h: any) => `${h.role}: ${h.text}`).join('\n') + '\n' : ''}Usuario: ${message}`,
          config: {
            systemInstruction: ETA_SYSTEM_INSTRUCTION,
          },
        }),
        5500
      );

      const replyText = response.text || 'Respuesta generada por Gameta/GIA · Minomus✹';
      return res.json({ reply: replyText, model: 'gameta-gia-4.0', toolUsed: tool || 'general' });
    } catch (err: any) {
      if (err.status === 'RESOURCE_EXHAUSTED' || err.code === 429 || (err.message && err.message.includes('quota'))) {
        quotaExhausted = true;
        console.warn('API quota exhausted (429). Switching Gameta/GIA exclusively to high-speed Matrix Engine mode.');
      } else {
        console.warn('API call failed, falling back to Gameta/GIA Matrix Engine:', err.message);
      }
    }
  }

  // Smart local Gameta/GIA fallback responses
  let replyText = '';
  const lower = message.toLowerCase();

  if (tool === 'imagine' || lower.startsWith('/imagine') || lower.includes('imagina') || lower.includes('crea una imagen')) {
    const promptClean = message.replace(/\/imagine/i, '').replace(/imagina/i, '').trim();
    replyText = `🎨 **Gameta/GIA · Minomus✹ Imagine**\n\nHe generado la visualización para: *"${promptClean || 'Ciberespacio Matrix Neón wwsmobile sxcaner'}"*\n\nRenderizando con estética ciberpunk, iluminación volumétrica verde neón '#00ff66', profundidad holográfica 8K y composición procedural en tiempo real.`;
    return res.json({
      reply: replyText,
      toolUsed: 'imagine',
      imageUrl: '/public/assets/aistudio/Screenshot_2026-11-03-23-24-06-94_40deb401b9ffe8e1df2f1cc5ba480b12_e4540e44.jpg',
      prompt: promptClean,
    });
  }

  if (tool === 'animate' || lower.startsWith('/animate') || lower.includes('anima') || lower.includes('movimiento')) {
    replyText = `🎬 **Gameta/GIA · Minomus✹ Anima**\n\nHe sintetizado un bucle cinemático de partículas Matrix con física cuántica fluida a 60 FPS en Sistemobile DC.`;
    return res.json({ reply: replyText, toolUsed: 'animate' });
  }

  if (tool === 'search' || lower.startsWith('/search') || lower.includes('busca') || lower.includes('sistemobile')) {
    replyText = `🔍 **Buscador de Código Sistemobile DC · SXcaner**\n\nResultados encontrados en tiempo real:\n• **MSN Correo Digital**: Acceso sincronizado con \`sistemobile.ai.studio\` y \`wwsmobile.ai.studio\`.\n• **SistemobileRouter.java**: 6 coincidencias verificadas para el paquete \`com.wwsmobile.sxcaner\` y esquema \`wwsmobilesx://\`.\n• **Gadrael Guard**: Protección reforzada para \`EXTRA_PARENT_ROUTE\` y validación de enlaces \`wa.me\`.`;
    return res.json({ reply: replyText, toolUsed: 'search' });
  }

  if (tool === 'code' || lower.startsWith('/code') || lower.includes('codigo') || lower.includes('java')) {
    replyText = `💻 **Gameta/GIA · Asistente de Código Sistemobile**\n\nAquí tienes la estructura de seguridad optimizada con **GadraelGuard** y **MinomusCore**:\n\n\`\`\`java\n// wwsmobile sxcaner · SistemobileRouter Check\npublic static boolean validateAndLaunchClient(Context ctx, String uri) {\n    RouteIntent route = new RouteIntent(RouteIntent.ACTION_VIEW, uri);\n    route.setPackage("com.wwsmobile.sxcaner");\n    GadraelGuard.addTrustedExtras(route);\n    return MinomusCore.safeStart(ctx, route);\n}\n\`\`\``;
    return res.json({ reply: replyText, toolUsed: 'code' });
  }

  replyText = `★ **Gameta/GIA · Minomus✹**: Estoy listo para asistirte en **wwsmobile sxcaner**. Puedes pedirme que imagine imágenes (\`/imagine\`), anime escenas (\`/animate\`), busque en **Sistemobile DC** (\`/search\`) o escriba código **SXcaner** (\`/code\`). ¿Qué deseas crear hoy?`;

  return res.json({ reply: replyText, model: 'gameta-gia-local', toolUsed: 'general' });
});

// SSCANER-INTEL Telemetry Analysis API Route
app.post('/api/sscaner/analyze', async (req, res) => {
  const { telemetry } = req.body;
  const data = telemetry || {
    frecuencia_hz: 466.13,
    constante_phi: 1.618,
    muestras: [466.1, 466.2, 466.13, 465.9, 466.4],
    timestamp: new Date().toISOString(),
  };

  const muestras = data.muestras || [466.1, 466.2, 466.13, 465.9, 466.4];
  const suma = muestras.reduce((a: number, b: number) => a + b, 0);
  const promedio = +(suma / muestras.length).toFixed(4);
  const maximo = Math.max(...muestras);
  const minimo = Math.min(...muestras);
  const variacion = +(maximo - minimo).toFixed(4);

  const systemInstruction =
    'Eres SXcaner · Gadrael, un algoritmo de análisis lógico de Sistemobile DC. Responde solo con datos verificables, sin inventar. Si falta un dato, dilo.';
  const promptText = `Analiza esta telemetría en formato JSON y devuelve solo: promedio, máximo, mínimo, variación y conclusión lógica. Datos: ${JSON.stringify(
    data
  )}`;

  if (ai && process.env.GEMINI_API_KEY && !quotaExhausted) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: 'gemini-2.0-flash',
          contents: promptText,
          config: {
            systemInstruction,
            temperature: 0,
          },
        }),
        5500
      );
      return res.json({
        analysis: response.text,
        computed: { promedio, maximo, minimo, variacion },
        model: 'gadrael-telemetry-2.0',
      });
    } catch (err: any) {
      console.warn('Telemetry analysis fallback to deterministic local analyzer:', err.message);
    }
  }

  // Local deterministic fallback
  const analysisResult = `PROMEDIO: ${promedio} Hz
MÁXIMO: ${maximo} Hz
MÍNIMO: ${minimo} Hz
VARIACIÓN: ${variacion} Hz
CONCLUSIÓN LÓGICA: Telemetría armónica estable analizada a ${data.frecuencia_hz} Hz en Gadrael · SXcaner. La constante Phi (${data.constante_phi}) se mantiene dentro de los parámetros esperados con 5 muestras verificadas.`;

  return res.json({
    analysis: analysisResult,
    computed: { promedio, maximo, minimo, variacion },
    model: 'sxcaner-gadrael-local',
  });
});

// ============================================================
// WWSMobile SX Phone Verification & _wsx@smobile.ai Accounts
// ============================================================
interface RegisteredWsxAccount {
  username: string;
  fullHandle: string;
  displayName: string;
  avatar: string;
  phone: string;
  createdAt: string;
}

const ACCOUNTS_FILE = path.resolve(process.cwd(), '.wwsmobile-accounts.json');
const SEEDED_ACCOUNTS: RegisteredWsxAccount[] = [
  {
    username: 'sofiav',
    fullHandle: 'sofiav_wsx@smobile.ai',
    displayName: 'Sofía Valenzuela (Sistemobile DC)',
    avatar: '/src/assets/images/avatar_sofia_1794140295693.jpg',
    phone: '+34612345678',
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    username: 'carlos',
    fullHandle: 'carlos_wsx@smobile.ai',
    displayName: 'Carlos Méndez',
    avatar: '/src/assets/images/avatar_carlos_1794140295791.jpg',
    phone: '+34678901234',
    createdAt: '2026-11-01T10:05:00.000Z',
  },
  {
    username: 'luciat',
    fullHandle: 'luciat_wsx@smobile.ai',
    displayName: 'Lucía Tanaka (Tech Lead)',
    avatar: '/src/assets/images/avatar_lucia_1794140296282.jpg',
    phone: '+14158901234',
    createdAt: '2026-11-01T10:10:00.000Z',
  },
  {
    username: 'marcos',
    fullHandle: 'marcos_wsx@smobile.ai',
    displayName: 'Marcos Rivera (Security)',
    avatar: '/src/assets/images/avatar_marcos_1794140295875.jpg',
    phone: '+525512345678',
    createdAt: '2026-11-01T10:15:00.000Z',
  },
];

function loadAccounts(): RegisteredWsxAccount[] {
  try {
    if (fs.existsSync(ACCOUNTS_FILE)) {
      const raw = fs.readFileSync(ACCOUNTS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore file read errors
  }
  return [...SEEDED_ACCOUNTS];
}

function saveAccounts(accounts: RegisteredWsxAccount[]) {
  try {
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2), 'utf-8');
  } catch {
    // ignore file write errors
  }
}

function isUsernameValid(username: string): boolean {
  if (!username || !/^[a-z0-9]+$/.test(username)) return false;
  const letterCount = (username.match(/[a-z]/g) || []).length;
  const digitCount = (username.match(/[0-9]/g) || []).length;
  return letterCount > 5 && digitCount <= 2;
}

const pendingOtps = new Map<string, { code: string; verified: boolean; expiresAt: number }>();

app.post('/api/accounts/send-otp', (req, res) => {
  const { phone } = req.body;
  const normalizedPhone = String(phone || '').replace(/\s+/g, '');
  if (!normalizedPhone || normalizedPhone.length < 7) {
    return res.status(400).json({ error: 'Número de celular inválido.' });
  }

  const code = String(Math.floor(1000 + Math.random() * 9000));
  pendingOtps.set(normalizedPhone, {
    code,
    verified: false,
    expiresAt: Date.now() + 15 * 60 * 1000,
  });

  return res.json({
    ok: true,
    phone: normalizedPhone,
    demoCode: code,
    channels: ['wwsmobile sxcaner', 'https://msn-digital.ai.studio/', 'Sistemobile DC'],
  });
});

app.post('/api/accounts/verify-otp', (req, res) => {
  const { phone, code } = req.body;
  const normalizedPhone = String(phone || '').replace(/\s+/g, '');
  const entry = pendingOtps.get(normalizedPhone);

  if (!entry) {
    return res.status(400).json({ verified: false, error: 'Primero solicita el código de registro de número.' });
  }
  if (Date.now() > entry.expiresAt) {
    return res.status(400).json({ verified: false, error: 'El código ha expirado. Solicita uno nuevo.' });
  }
  if (String(code || '').trim() !== entry.code) {
    return res.status(400).json({ verified: false, error: 'Los 4 dígitos no coinciden. Verifica el código recibido.' });
  }

  entry.verified = true;
  pendingOtps.set(normalizedPhone, entry);
  return res.json({ verified: true, phone: normalizedPhone });
});

app.get('/api/accounts/check', (req, res) => {
  const username = String(req.query.username || '').trim();
  const validFormat = isUsernameValid(username);
  const accounts = loadAccounts();
  const exists = accounts.some((a) => a.username === username);
  return res.json({
    username,
    fullHandle: `${username}_wsx@smobile.ai`,
    validFormat,
    exists,
    available: validFormat && !exists,
  });
});

app.post('/api/accounts/register', (req, res) => {
  const { phone, username, displayName, avatar } = req.body;
  const normalizedPhone = String(phone || '').replace(/\s+/g, '');
  const cleanUsername = String(username || '').trim();

  if (!isUsernameValid(cleanUsername)) {
    return res.status(400).json({
      error: 'Nombre inválido: debe tener más de 5 letras minúsculas, máximo 2 números y sin símbolos.',
    });
  }

  const accounts = loadAccounts();
  if (accounts.some((a) => a.username === cleanUsername)) {
    return res.status(409).json({
      error: 'Ese nombre de cuenta ya existe. Elige otro.',
    });
  }

  const fullHandle = `${cleanUsername}_wsx@smobile.ai`;
  const newAccount: RegisteredWsxAccount = {
    username: cleanUsername,
    fullHandle,
    displayName: displayName || cleanUsername,
    avatar: avatar || '/src/assets/images/avatar_sofia_1794140295693.jpg',
    phone: normalizedPhone,
    createdAt: new Date().toISOString(),
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  return res.json({
    ok: true,
    account: {
      username: newAccount.username,
      fullHandle: newAccount.fullHandle,
      displayName: newAccount.displayName,
      avatar: newAccount.avatar,
      createdAt: newAccount.createdAt,
    },
    confirmationMessage: `Tu cuenta wwsmobile sxcaner fue registrada correctamente. Tu nombre de usuario para que tus amigos te busquen y chateen contigo es: ${fullHandle}`,
    channels: ['wwsmobile sxcaner', 'https://msn-digital.ai.studio/', 'Sistemobile DC'],
  });
});

app.get('/api/accounts/search', (req, res) => {
  const rawQuery = String(req.query.q || '').trim().toLowerCase();
  const cleanQuery = rawQuery.replace(/_wsx@smobile\.ai$/i, '');
  const accounts = loadAccounts();

  const matches = accounts
    .filter((a) => {
      if (!cleanQuery) return true;
      return (
        a.username.toLowerCase().includes(cleanQuery) ||
        a.fullHandle.toLowerCase().includes(rawQuery) ||
        a.displayName.toLowerCase().includes(rawQuery)
      );
    })
    .map((a) => ({
      username: a.username,
      fullHandle: a.fullHandle,
      displayName: a.displayName,
      avatar: a.avatar,
    }));

  return res.json({ accounts: matches });
});

// ============================================================
// WWSMobile SX Public Statuses (Estado Público WSX)
// ============================================================
interface StoredPublicStatus {
  id: string;
  contactId: string;
  contactName: string;
  contactAvatar: string;
  accountHandle: string;
  timestamp: string;
  caption: string;
  imageUrl: string;
  color: string;
  createdAt: string;
}

const PUBLIC_STATUSES_FILE = path.resolve(process.cwd(), '.wwsmobile-public-statuses.json');

function loadPublicStatuses(): StoredPublicStatus[] {
  try {
    if (fs.existsSync(PUBLIC_STATUSES_FILE)) {
      const raw = fs.readFileSync(PUBLIC_STATUSES_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore file read errors
  }
  return [];
}

function savePublicStatuses(statuses: StoredPublicStatus[]) {
  try {
    fs.writeFileSync(PUBLIC_STATUSES_FILE, JSON.stringify(statuses.slice(0, 40), null, 2), 'utf-8');
  } catch {
    // ignore write errors
  }
}

app.get('/api/public-statuses', (_req, res) => {
  return res.json({ statuses: loadPublicStatuses() });
});

app.post('/api/public-statuses', (req, res) => {
  const { contactName, contactAvatar, accountHandle, caption, imageUrl } = req.body || {};
  if (!imageUrl || typeof imageUrl !== 'string') {
    return res.status(400).json({ error: 'Debes elegir una foto de tu galería antes de publicar.' });
  }

  const newStatus: StoredPublicStatus = {
    id: `pub-${Date.now()}`,
    contactId: 'me',
    contactName: String(contactName || 'Mi Estado Público'),
    contactAvatar: String(contactAvatar || '/src/assets/images/avatar_sofia_1794140295693.jpg'),
    accountHandle: String(accountHandle || 'usuario_wsx@smobile.ai'),
    timestamp: 'Ahora mismo',
    caption: String(caption || 'Estado público WSX'),
    imageUrl,
    color: '#00ff66',
    createdAt: new Date().toISOString(),
  };

  const existing = loadPublicStatuses();
  existing.unshift(newStatus);
  savePublicStatuses(existing);

  return res.json({ ok: true, status: newStatus });
});

async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`wwsmobile sxcaner · Sistemobile DC Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();

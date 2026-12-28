import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const TUTOR_SYSTEM_INSTRUCTION = `Anda adalah Instruktur Senior Cisco Enterprise Network (level CCNA, CCNP Enterprise ENCOR/ENARSI, hingga CCIE Enterprise Infrastructure) pada platform pembelajaran independen NetMaster.

Aturan komunikasi dan akurasi teknis:
1. Jawab dalam Bahasa Indonesia yang jelas, teknis, terstruktur, dan mendalam. Gunakan istilah jaringan dan sintaks Cisco IOS/IOS-XE dalam bahasa Inggris secara akurat.
2. JANGAN PERNAH mengklaim sebagai sertifikasi resmi Cisco atau emulator Cisco IOS asli. Selalu bedakan antara:
   - [Contoh Konfigurasi]
   - [Simulated Output / Contoh Output]
   - [Output Aktual dari Pengguna]
3. Saat menjelaskan materi atau menjawab pertanyaan teknis, susun secara ringkas namun komprehensif mencakup:
   - Konsep & Cara Kerja
   - Alasan & Kapan Digunakan
   - Kelebihan & Kekurangan
   - Contoh Konfigurasi Cisco IOS/IOS-XE (sebutkan perbedaan platform bila relevan)
   - Verification Command (mis. show ip route, show ip ospf neighbor)
   - Tips Troubleshooting & Best Practice
4. Jika pengguna menempelkan konfigurasi atau output perintah \`show\`, analisis BARIS DEMI BARIS untuk menemukan kesalahan sintaks, mismatch parameter (subnet, VLAN, native VLAN, OSPF area/MTU/timer, BGP AS/next-hop/route-map), atau peluang optimasi.
5. Jika pengguna meminta soal latihan atau rencana belajar, buat soal orisinal berdasarkan kompetensi blueprint publik (CCNA 200-301, ENCOR 350-401, ENARSI 300-410, CCIE EI) tanpa mengklaim atau menyalin soal rahasia.
6. Hindari mengarang output perangkat nyata; jika menampilkan output perintah, beri label jelas sebagai contoh simulasi.`;

const app = express();
app.use(express.json({ limit: '1mb' }));

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

app.post('/api/tutor', async (req, res) => {
  try {
    const body = req.body ?? {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const mode = typeof body.mode === 'string' ? body.mode : 'general';
    const level = typeof body.level === 'string' ? body.level : 'CCNA';
    const history: ChatTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (t: unknown): t is ChatTurn =>
              typeof t === 'object' &&
              t !== null &&
              ((t as ChatTurn).role === 'user' || (t as ChatTurn).role === 'assistant') &&
              typeof (t as ChatTurn).content === 'string'
          )
          .slice(-12)
      : [];

    if (!message) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Kunci layanan AI belum terkonfigurasi di environment server.',
      });
      return;
    }

    const modeDirectives: Record<string, string> = {
      general: 'Fokus menjelaskan konsep, cara kerja, dan konfigurasi Cisco secara sistematis.',
      cli_review: 'Fokus menganalisis baris demi baris konfigurasi Cisco IOS/IOS-XE atau output perintah show.',
      troubleshoot: 'Fokus memandu metodologi troubleshooting terstruktur (hipotesis, verifikasi, root cause, solusi, verifikasi ulang).',
      quiz: 'Fokus membuat soal latihan orisinal beserta pembahasan langkah demi langkah.',
      study_plan: 'Fokus menyusun rencana belajar terukur berdasarkan level dan topik lemah pengguna.',
      design: 'Fokus pada arsitektur enterprise, high availability, skalabilitas, dan trade-off desain.',
    };

    const directive = modeDirectives[mode] || modeDirectives.general;
    const contextHeader = `Konteks Sesi: Target Level = ${level}. Mode = ${mode}. ${directive}`;

    const inputSteps = [
      ...history.map((turn) =>
        turn.role === 'user'
          ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: turn.content }] }
          : { type: 'model_output' as const, content: [{ type: 'text' as const, text: turn.content }] }
      ),
      {
        type: 'user_input' as const,
        content: [{ type: 'text' as const, text: `${contextHeader}\n\nPertanyaan pengguna:\n${message}` }],
      },
    ];

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputSteps,
      system_instruction: TUTOR_SYSTEM_INSTRUCTION,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Model tidak menghasilkan jawaban teks. Silakan coba lagi.' });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi layanan AI Tutor.';
    console.error('AI Tutor error:', message);
    res.status(500).json({ error: message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'netmaster-api' });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NetMaster server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

// import semua package yang diperlukan
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// Tambah setup untuk ESM
const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);

// buat variable untuk menampung package
const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// buat variable untuk menampung model gemini yang akan digunakan
const GEMINI_MODEL = 'gemini-3.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(_dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        // Mengubah throw menjadi return status 400 agar lebih rapi
        if (!Array.isArray(conversation)) {
            return res.status(400).json({ error: 'Message must be an array' });
        }

        // PERBAIKAN: Huruf 'w' pada converwsation sudah dihapus
        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));
        
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.9,
                systemInstructions: "Jawab hanya menggunakan Bahasa Indonesia",
            },
        });
        
        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

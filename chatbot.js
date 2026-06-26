// import semua package yang diperlukan
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import{ fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

//menghubungkan ke file public untuk browser
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

//untuk gemini ai 
//gemini-2.5-flashlite
//gemini-3.5-flash
//gemini-3.5-flashlite
const GEMINI_MODEL = 'gemini-2.5-flash'; // Ganti dengan model Gemini yang sesuai

//untuk akses dari frontend
app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));


//endpoint untuk chat tanpa database, dan datanya tidak ada database maka akan tersimpan dalam array
app.post('/api/chat', async (req, res) => {
  //tipe data conversation adalah array
    const{conversation} = req.body;
    try {
        if(!Array.isArray(conversation)) throw new Error('Messages must be an array');
        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text}]
        }));
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {//untuk mengatur suhu, dan system instruction
                temperature: 0.9,
                //mengambil dari file
                //systemInstruction: 'Jawab hanya menggunakan Bahasa Indonesia'
                maxOutputTokens: 500,
                
                systemInstruction: 'Anda adalah asisten AI guru teknik komputer dan jaringan, jawab hanya terkait materi teknik komputer dan jaringan, sapa terlebih dahulu pengguna dengan ramah, lalu tanyakan ingin bertanya dengan materi apa, dan jawab dengan bahasa yang mudah dimengerti, gunakan bahasa Indonesia, dan jangan menyinggung SARA, dan jangan memberikan jawaban yang tidak relevan dengan materi teknik komputer dan jaringan'
            }
        });
        res.status(200).json({ result: response.text })

    } catch (e) {
        res.status(500).json({ message: e.message });
        
    }



});
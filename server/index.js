require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const { OpenAI } = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 55300;

const fs = require('fs');
let SHLOKAS = {};
try {
    const raw = fs.readFileSync('./shlokas.json', 'utf8');
    SHLOKAS = JSON.parse(raw);
} catch (e) {
    console.warn('No shlokas.json found or invalid JSON');
}

let openai = null;
if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Helper to call free dictionary API
async function fetchDictionary(word) {
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    return data;
}

app.post('/api/word-info', async (req, res) => {
    try {
        const { word } = req.body;
        if (!word) return res.status(400).json({ error: 'word required' });

        const data = await fetchDictionary(word);
        if (!data) return res.status(404).json({ error: 'not found' });

        // Parse first entry
        const entry = data[0] || {};
        const meanings = (entry.meanings || []).flatMap(m => (m.definitions || []).map(d => d.definition));
        const antonyms = (entry.meanings || []).flatMap(m => (m.definitions || []).flatMap(d => d.antonyms || []));
        const origin = entry.origin || null;
        // Extract phonetics (array of text and audio)
        const phonetics = (entry.phonetics || []).map(p => ({
            text: p.text || '',
            audio: p.audio || ''
        })).filter(p => p.text || p.audio);

        res.json({ word, meanings, antonyms, origin, phonetics, raw: entry });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'server error' });
    }
});

app.post('/api/generate', async (req, res) => {
    try {
        const { word, type } = req.body; // type: poem | paragraph | story
        if (!word) return res.status(400).json({ error: 'word required' });

        const promptType = (type || 'poem').toLowerCase();

        if (openai) {
            // Use OpenAI to generate creative content
            const prompt = `Create a ${promptType} that features the word "${word}" prominently. Keep it evocative, creative, and concise (approx 120-200 words for story/paragraph, 6-20 lines for poem).`;
            const response = await openai.completions.create({
                model: 'text-davinci-003',
                prompt,
                max_tokens: 400,
                temperature: 0.8,
            });
            const text = response.choices?.[0]?.text?.trim() || '';
            return res.json({ generated: text, model: 'openai' });
        }

        // Fallback generator (simple templates)
        let generated = '';
        if (promptType === 'poem') {
            generated = `A robotic hum sings ${word},\nCircuits pulse with meaning untold.\nIn metal dreams ${word} grows bold,\nEchoes of a language old.`;
        } else if (promptType === 'story') {
            generated = `In a small town, the word ${word} arrived like a letter from the future. People whispered it and found unusual courage. Over days, ${word} stitched strangers together into a single curious map of kindness.`;
        } else {
            generated = `The sun parked itself on the horizon and ${word} lingered—simple, sharp, and somehow full of memory. People used it to begin sentences that led to new days.`;
        }

        res.json({ generated, model: 'fallback' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'server error' });
    }
});

app.get('/', (req, res) => res.json({ status: 'MSG Wordsmith AI backend running' }));

// Get shloka by number (e.g., /api/shloka/2.47 or /api/shloka/1.1)
app.get('/api/shloka/:id', async (req, res) => {
    const id = req.params.id;
    try {
        console.log(`[shloka] Requested: ${id}`);
        const sh = SHLOKAS[id];
        if (sh) return res.json(sh);

        // Fallback: try OpenAI to fetch shloka + explanations if available
        if (!openai) {
            console.error(`[shloka] OpenAI not configured for id: ${id}`);
            return res.status(404).json({ error: 'shloka not found' });
        }

        const prompt = `Provide the Bhagavad Gita shloka for number ${id} in Devanagari (exact Sanskrit), then give a concise English explanation (2-3 sentences), a Telugu explanation (2-3 sentences), and list up to 3 authoritative sources or links. Return as JSON with keys: shloka, explanation_en, explanation_te, sources (array).`;

        let response, text;
        try {
            response = await openai.completions.create({
                model: 'text-davinci-003',
                prompt,
                max_tokens: 500,
                temperature: 0.2
            });
            text = response.choices?.[0]?.text?.trim() || '';
        } catch (apiErr) {
            console.error(`[shloka] OpenAI API error for id: ${id}`, apiErr);
            return res.status(500).json({ error: 'openai error', details: apiErr.message });
        }

        // Try to parse JSON from model; if not JSON, return plain text under explanation
        let parsed = null;
        try {
            // If model returned JSON, extract it
            const jsonStart = text.indexOf('{');
            const jsonText = jsonStart >= 0 ? text.slice(jsonStart) : text;
            parsed = JSON.parse(jsonText);
        } catch (e) {
            console.error(`[shloka] JSON parse error for id: ${id}`, e, text);
            // Fallback: put the full reply into explanation_en
            parsed = {
                number: id,
                shloka: text.split('\n').slice(0, 2).join('\n'),
                explanation_en: text,
                explanation_te: '',
                sources: []
            };
        }

        // Save this fetched shloka in-memory and persist to shlokas.json
        const result = {
            number: id,
            shloka: parsed.shloka || '',
            explanation_en: parsed.explanation_en || parsed.explanation || '',
            explanation_te: parsed.explanation_te || '',
            sources: parsed.sources || []
        };
        SHLOKAS[id] = result;
        // Persist to shlokas.json (append or update)
        try {
            const file = './shlokas.json';
            let all = {};
            try {
                all = JSON.parse(fs.readFileSync(file, 'utf8'));
            } catch { }
            all[id] = result;
            fs.writeFileSync(file, JSON.stringify(all, null, 2), 'utf8');
        } catch (e) {
            console.warn(`[shloka] Failed to persist shloka for id: ${id}`, e);
        }
        return res.json(result);
    } catch (err) {
        console.error(`[shloka] Unexpected error for id: ${id}`, err);
        res.status(500).json({ error: 'server error', details: err.message });
    }
});


// Get all shlokas as an array
app.get('/api/shlokas', (req, res) => {
    // return as sorted array by numeric chapter. Sort by key string
    const list = Object.keys(SHLOKAS).sort((a, b) => {
        const pa = a.split('.').map(Number);
        const pb = b.split('.').map(Number);
        return (pa[0] - pb[0]) || ((pa[1] || 0) - (pb[1] || 0));
    }).map(k => SHLOKAS[k]);
    res.json(list);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

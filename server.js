
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const REPOSITORY = process.env.GITHUB_REPOSITORY || 'mejirokyo/vivid';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const FILE_PATH = 'database.json';

const API_URL = `https://api.github.com/repos/${REPOSITORY}/contents/${FILE_PATH}`;

app.use(express.json({ limit: '1mb' }));

function githubHeaders() {
    if (!process.env.GITHUB_TOKEN) {
        throw new Error('GITHUB_TOKEN is not configured');
    }

    return {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
    };
}

async function readDatabaseFile() {
    const response = await fetch(
        `${API_URL}?ref=${encodeURIComponent(BRANCH)}`,
        { headers: githubHeaders(), cache: 'no-store' }
    );

    if (!response.ok) {
        throw new Error(`GitHub read error: ${response.status}`);
    }

    const file = await response.json();

    return {
        data: JSON.parse(
            Buffer.from(file.content, 'base64').toString('utf8')
        ),
        sha: file.sha
    };
}

app.get('/api/database', async (req, res) => {
    try {
        const { data } = await readDatabaseFile();
        res.set('Cache-Control', 'no-store');
        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(502).json({ error: 'Не удалось загрузить базу данных' });
    }
});

let writeQueue = Promise.resolve();

app.put('/api/database', (req, res) => {
    const data = req.body;

    if (
        !data ||
        !Array.isArray(data.items) ||
        !Array.isArray(data.requests) ||
        !Array.isArray(data.notifications)
    ) {
        return res.status(400).json({ error: 'Некорректный формат базы данных' });
    }

    writeQueue = writeQueue.then(async () => {
        const { sha } = await readDatabaseFile();

        const content = Buffer.from(
            JSON.stringify(data, null, 4),
            'utf8'
        ).toString('base64');

        const response = await fetch(API_URL, {
            method: 'PUT',
            headers: {
                ...githubHeaders(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: 'Обновлены данные Vivid',
                content,
                sha,
                branch: BRANCH
            })
        });

        if (!response.ok) {
            throw new Error(`GitHub write error: ${response.status}`);
        }

        return response.json();
    });

    writeQueue
        .then(result => {
            res.json({ success: true, commit: result.commit.sha });
        })
        .catch(error => {
            console.error(error);
            res.status(502).json({ error: 'Не удалось сохранить данные' });
        });
});

app.get('/health', (req, res) => res.json({ ok: true }));

app.use(express.static(path.join(__dirname)));

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on port ${PORT}`);
});

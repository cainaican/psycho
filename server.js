const express = require('express');
const path = require('path');

// Load .env variables
try {
    require('dotenv').config();
} catch (e) {
    console.log('dotenv not found, using environment variables directly');
}

const app = express();
const PORT = process.env.PORT || 3000;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// Send message to Telegram
// ==========================================
async function sendTelegramMessage(text) {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
        console.warn('⚠️  Telegram credentials not configured. Message not sent.');
        console.warn('   Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env file.');
        return { ok: false, description: 'Telegram credentials not configured' };
    }

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: text,
            parse_mode: 'HTML'
        })
    });

    return response.json();
}

// ==========================================
// API: Contact form
// ==========================================
app.post('/api/contact', async (req, res) => {
    try {
        const { name, phone, message } = req.body;

        // Validation
        if (!name || !phone) {
            return res.status(400).json({
                error: 'Пожалуйста, укажите имя и телефон'
            });
        }

        // Format message for Telegram
        const now = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' });
        const telegramMessage = [
            '📩 <b>Новая заявка с сайта</b>',
            '',
            `👤 <b>Имя:</b> ${escapeHtml(name)}`,
            `📞 <b>Телефон:</b> ${escapeHtml(phone)}`,
            message ? `💬 <b>Сообщение:</b> ${escapeHtml(message)}` : '',
            '',
            `🕐 <i>${now}</i>`
        ].filter(Boolean).join('\n');

        // Send to Telegram
        const result = await sendTelegramMessage(telegramMessage);

        if (result.ok || !TELEGRAM_BOT_TOKEN) {
            // Log to console even if Telegram is not configured
            console.log(`\n✅ New contact request:`);
            console.log(`   Name: ${name}`);
            console.log(`   Phone: ${phone}`);
            console.log(`   Message: ${message || '—'}`);
            console.log(`   Time: ${now}\n`);

            res.json({ success: true, message: 'Заявка отправлена!' });
        } else {
            console.error('Telegram API error:', result);
            res.status(500).json({
                error: 'Ошибка при отправке. Попробуйте позже.'
            });
        }
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({
            error: 'Внутренняя ошибка сервера'
        });
    }
});

// ==========================================
// Serve index.html for all other routes
// ==========================================
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ==========================================
// Helper: Escape HTML to prevent injection
// ==========================================
function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// ==========================================
// Start server
// ==========================================
app.listen(PORT, () => {
    console.log(`\n🌿 Сайт психолога запущен: http://localhost:${PORT}`);
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
        console.log('⚠️  Telegram-бот не настроен. Укажите TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID в .env');
    } else {
        console.log('✅ Telegram-бот подключён');
    }
    console.log('');
});

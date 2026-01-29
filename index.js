require('dotenv').config();
const { Telegraf } = require('telegraf');
const { createClient } = require('@supabase/supabase-js');
const cron = require('node-cron');
const express = require('express');

// --- CONFIGURATION ---
const bot = new Telegraf(process.env.BOT_TOKEN);
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const app = express();
const PORT = process.env.PORT || 3000;

// --- 1. TELEGRAM LOGIC ---
bot.start(async (ctx) => {
    const user = ctx.from;
    const message = `Welcome, ${user.first_name}! I am Clawbot. 🦞`;
    
    // Save user to Supabase
    const { error } = await supabase
        .from('bot_users')
        .upsert({ 
            id: user.id, 
            username: user.username, 
            first_name: user.first_name 
        });

    if (error) console.error('Supabase Error:', error);
    ctx.reply(message);
});

bot.command('status', (ctx) => {
    ctx.reply('I am awake and hunting. 🟢');
});

// --- 2. CRON JOB (The Scheduler) ---
// Runs every day at 8:00 AM UTC (Adjust as needed)
cron.schedule('0 8 * * *', async () => {
    console.log('⏰ Cron Job Triggered!');
    
    // Example: Send a message to YOU (Replace with your Chat ID)
    // await bot.telegram.sendMessage('YOUR_TELEGRAM_ID', 'Daily Report: I am still running.');
    
    // Log to Supabase
    await supabase.from('logs').insert({ message: 'Cron run successful' });
});

// --- 3. THE "KEEP ALIVE" SERVER ---
// Render requires a web server to bind to a port, or it crashes.
app.get('/', (req, res) => {
    res.send('Clawbot is breathing. 🦞');
});

// Self-Ping to prevent sleep (The Hack)
setInterval(() => {
    console.log('💓 Heartbeat...');
}, 1000 * 60 * 14); // Log every 14 minutes

// --- START EVERYTHING ---
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    bot.launch(); 
    console.log('Clawbot has launched!');
});

// Graceful Stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
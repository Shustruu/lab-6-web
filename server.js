require('dotenv').config();
const Koa = require('koa');
const serve = require('koa-static');
const bodyParser = require('koa-bodyparser');
const Router = require('@koa/router');
const path = require('path');
const { Resend } = require('resend');

const app = new Koa();
const router = new Router();
const resend = new Resend(process.env.RESEND_API_KEY);

// 1. Обробка JSON та статичних файлів
app.use(bodyParser());
app.use(serve(path.join(__dirname, 'public')));

// 2. Маршрут для форми зворотного зв'язку
router.post('/api/contact', async (ctx) => {
    const { name, email, phone, message } = ctx.request.body;

    // Валідація
    if (!name || !email || !message) {
        ctx.status = 400;
        ctx.body = { message: 'Заповніть усі обов’язкові поля!' };
        return;
    }

    try {
        // Відправка через Resend
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: 'leon2006maz@gmail.com', // Твоя пошта
            subject: `Lab 6 (Koa): Message from ${name}`,
            html: `
                <h3>Нове повідомлення з сайту</h3>
                <p><strong>Ім'я:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Телефон:</strong> ${phone}</p>
                <p><strong>Повідомлення:</strong> ${message}</p>
            `
        });

        ctx.status = 200;
        ctx.body = { message: 'Лист успішно надіслано через Koa + Resend!' };
    } catch (error) {
        console.error('Помилка Resend:', error);
        ctx.status = 500;
        ctx.body = { message: 'Помилка сервера при відправці.' };
    }
});

// Підключення роутера
app.use(router.routes()).use(router.allowedMethods());

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Сервер Koa запущено: http://localhost:${PORT}`);
});
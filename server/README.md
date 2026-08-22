# Portfolio Mailer

This simple Express server receives contact form submissions and forwards them as email using Nodemailer.

Setup

1. Copy `.env.example` to `.env` and fill SMTP credentials and `TO_EMAIL`.

2. Install dependencies:

```bash
cd server
npm install
```

3. Run locally:

```bash
npm start
# or for development with auto-reload
npm run dev
```

4. Update your frontend (already done) to POST to `http://localhost:3000/send`.

Notes

- Use a transactional email provider (SendGrid, Mailgun, SMTP relay) credentials in `.env` for reliable delivery.
- When deploying, set environment variables securely on the host (Vercel, Render, Railway, Heroku).
- If you host the frontend on a different origin, ensure CORS is configured appropriately.

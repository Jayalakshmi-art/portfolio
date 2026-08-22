require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health
app.get('/ping', (req, res) => res.json({ ok: true }));

let transporter;
let usingTestAccount = false;

async function initMailer() {
  // If SMTP_HOST is not set or left as the example placeholder, create an Ethereal test account
  const host = process.env.SMTP_HOST || '';
  if (!host || host.includes('example.com')) {
    console.log('No real SMTP configured — creating Ethereal test account for development');
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    usingTestAccount = true;
    console.log('Ethereal account created. Messages will be available via preview URLs in the server logs.');
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: String(process.env.SMTP_PORT) === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  // verify transporter
  try {
    await transporter.verify();
    console.log('Mailer transporter is ready');
  } catch (err) {
    console.warn('Mailer transporter verification failed:', err && err.message ? err.message : err);
  }
}

app.post('/send', async (req, res) => {
  try {
    const { firstName, lastName, email, message } = req.body || {};
    if (!firstName || !email || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!transporter) {
      return res.status(500).json({ error: 'Mail transporter not initialized' });
    }

    const mailOptions = {
      from: `${process.env.FROM_NAME || 'Portfolio Contact'} <${process.env.FROM_EMAIL || 'no-reply@example.com'}>`,
      to: process.env.TO_EMAIL || process.env.FROM_EMAIL || email,
      subject: `New contact from ${firstName} ${lastName || ''}`,
      text: `Name: ${firstName} ${lastName || ''}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `<p><strong>Name:</strong> ${firstName} ${lastName || ''}</p>
             <p><strong>Email:</strong> ${email}</p>
             <p><strong>Message:</strong></p>
             <p>${message.replace(/\n/g, '<br>')}</p>`
    };

    const info = await transporter.sendMail(mailOptions);

    const result = { ok: true, message: 'Email sent' };
    if (usingTestAccount) {
      const preview = nodemailer.getTestMessageUrl(info);
      result.preview = preview;
      console.log('Preview URL:', preview);
    }

    return res.json(result);
  } catch (err) {
    console.error('Send error', err);
    return res.status(500).json({ error: 'Failed to send email', detail: err && err.message });
  }
});

// Initialize mailer then start server
initMailer().then(() => {
  app.listen(PORT, () => {
    console.log(`Mailer server listening on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize mailer:', err);
  process.exit(1);
});

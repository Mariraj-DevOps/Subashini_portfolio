import nodemailer from 'nodemailer';

// Contact form mail (Vercel serverless function at /api/send-mail).
// Set these in Vercel -> Project -> Settings -> Environment Variables:
//   MAIL_USER  the Gmail address that sends the mail
//   MAIL_PASS  a Gmail *App Password* for that account (not the normal password)
//   MAIL_TO    where the messages should arrive
const DEFAULT_USER = 'cxndy.mee@gmail.com';
const DEFAULT_TO = 'subashinioffcl@gmail.com';

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed. Please use POST.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const name = String(body.name || '').trim().slice(0, 120);
  const email = String(body.email || '').trim().slice(0, 200);
  const subject = String(body.subject || '').trim().slice(0, 200);
  const message = String(body.message || '').trim().slice(0, 5000);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  const user = process.env.MAIL_USER || DEFAULT_USER;
  const pass = process.env.MAIL_PASS;
  if (!pass) {
    console.error('MAIL_PASS is not set');
    return res.status(500).json({ success: false, message: 'Email is not configured yet. Please try again later.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"${name.replace(/["\r\n]/g, '')} via Subashini portfolio" <${user}>`,
      replyTo: email,
      to: process.env.MAIL_TO || DEFAULT_TO,
      subject: `Portfolio contact: ${subject.replace(/[\r\n]/g, ' ')}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}\n\n-- Sent from the Subashini portfolio contact form`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; color: #222;">
          <h3 style="margin: 0 0 12px;">New message from the Subashini portfolio contact form</h3>
          <p style="margin: 4px 0;"><b>Name:</b> ${escapeHtml(name)}</p>
          <p style="margin: 4px 0;"><b>Email:</b> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
          <p style="margin: 4px 0;"><b>Subject:</b> ${escapeHtml(subject)}</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;">
          <div style="white-space: pre-line;">${escapeHtml(message)}</div>
        </div>`,
    });

    return res.status(200).json({ success: true, message: 'Thank you! Your message has been sent.' });
  } catch (error) {
    console.error('Mail error:', error);
    const message =
      error && error.code === 'EAUTH'
        ? 'Email login failed. Please check MAIL_USER and MAIL_PASS.'
        : 'Failed to send the message. Please try again later.';
    return res.status(500).json({ success: false, message });
  }
}

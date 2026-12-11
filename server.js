import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Contact route
app.post("/send-mail", async (req, res) => {
  const { name, email, subject, message } = req.body;

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",     // Gmail SMTP
      port: 587,
      secure: false,               // true for 465, false for 587
      auth: {
        user: "cxndy.mee@gmail.com",      // your Gmail
        pass: "hrimvokdbhuclkae",        // Gmail App Password (NOT normal password)
      },
    });

    await transporter.sendMail({
  from: "cxndy.mee@gmail.com",
  to: "ranimeerainmee@gmail.com",
  subject,
  text: `Message from: ${name} (${email})\n\n${message}`,
  html: `<p><b>From:</b> ${name} (${email})</p><p>${message}</p>`,
});


    res.json({ success: true, message: "Mail sent successfully!" });
  } catch (err) {
    console.error("Mail error:", err);
    res.status(500).json({ success: false, message: "Mail failed to send" });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

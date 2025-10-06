const express = require("express");
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.post("/send", async (req, res) => {
  try {
    const { name, email, number, message } = req.body;

    // ✅ Check environment variables
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.EMAIL_TO) {
      throw new Error("Missing email environment variables");
    }

    // ✅ Create transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // matches your .env file
      },
    });

    // ✅ Verify transporter
    await transporter.verify();
    console.log("✅ Email transporter verified successfully");

    // ✅ Email to admin
    const adminMail = {
      from: `"${name}" <${email}>`,
      to: process.env.EMAIL_TO,
      subject: "New Contact Message from Website",
      html: `
        <h3>New Message Received</h3>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Phone:</b> ${number || "N/A"}</p>
        <p><b>Message:</b> ${message}</p>
      `,
    };

    // ✅ Confirmation email to user
    const userMail = {
      from: `"GSK FOOD CROP" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Thank You for Contacting Us",
      html: `
        <h3>Hello ${name},</h3>
        <p>Thank you for reaching out to us 🙏</p>
        <p>We’ve received your message and will get back to you soon.</p>
        <br>
        <p>Best Regards,<br>GSK FOOD CROP</p>
      `,
    };

    // ✅ Send emails
    await transporter.sendMail(adminMail);
    await transporter.sendMail(userMail);

    console.log("📧 Emails sent successfully");
    res.status(200).json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ success: false, message: "Something went wrong while sending email." });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

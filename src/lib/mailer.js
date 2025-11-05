import nodemailer from "nodemailer";

const { EMAIL_USER, EMAIL_PASS } = process.env;

if (!EMAIL_USER || !EMAIL_PASS) {
  // Fail early so API can surface a clear error instead of "success" without delivery
  // Consumers should check for 500s from the send endpoints when env is missing
  console.warn("EMAIL_USER or EMAIL_PASS is not set. Email sending will fail.");
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS, // Must be a Gmail App Password
  },
});

export async function sendEmail(to, subject, html) {
  return transporter.sendMail({
    from: `"AuthFlow" <${EMAIL_USER}>`,
    to,
    subject,
    html,
  });
}
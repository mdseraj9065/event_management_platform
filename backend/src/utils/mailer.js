import nodemailer from "nodemailer";

export async function sendRegistrationEmail(to, eventName, registrationId) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log(`Email not sent (SMTP not configured). Registration: ${registrationId}`);
    return;
  }


  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER, to,
    subject: `Registration confirmed: ${eventName}`,
    text: `Your registration for ${eventName} is confirmed. Registration ID: ${registrationId}`
  });
}

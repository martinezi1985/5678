const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const nodemailer = require("nodemailer");

const requiredEnv = [
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASS",
  "TO_EMAIL",
];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  throw new Error(`Faltan variables de entorno: ${missingEnv.join(", ")}`);
}

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.urlencoded({ extended: false, limit: "10kb" }));

app.use("/Index", express.static(path.join(__dirname, "Index")));
app.use("/acerca_de", express.static(path.join(__dirname, "acerca_de")));
app.use("/contacto", express.static(path.join(__dirname, "contacto")));
app.use("/servicios", express.static(path.join(__dirname, "servicios")));
app.use("/img", express.static(path.join(__dirname, "img")));
app.use("/video", express.static(path.join(__dirname, "video")));

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "Index", "index.html"));
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

app.post("/api/contact", async (req, res) => {
  const { nombre, email, mensaje } = req.body;

  if (
    typeof nombre !== "string" ||
    !nombre.trim() ||
    nombre.length > 100 ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof mensaje !== "string" ||
    !mensaje.trim() ||
    mensaje.length > 5000
  ) {
    return res.status(400).send("Revisa los datos del formulario.");
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.TO_EMAIL,
      replyTo: email,
      subject: "Nuevo mensaje desde la página web",
      text: `Nombre: ${nombre}\nCorreo: ${email}\n\nMensaje:\n${mensaje}`,
    });

    return res.send("Mensaje enviado correctamente.");
  } catch (error) {
    console.error("No se pudo enviar el mensaje del formulario:", error);
    return res.status(500).send("No se pudo enviar el mensaje. Inténtalo más tarde.");
  }
});

app.listen(port, () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);
});
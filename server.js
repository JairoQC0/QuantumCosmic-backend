// server.js
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 10000;

// Habilitar CORS para todos los orígenes
app.use(cors());

// Parsear JSON en el body de las peticiones
app.use(express.json({ limit: "10mb" }));

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ message: "Exoplanet Proxy is running ✅" });
});

// Ruta proxy para la API de exoplanetas
app.post("/predict", async (req, res) => {
  try {
    // Reenviar la petición al backend real
    const response = await axios.post(
      "https://ml-test-exoplanets.onrender.com/predict",
      req.body,
      {
        headers: { "Content-Type": "application/json" },
        timeout: 10000, // 10 segundos máximo
      }
    );

    // Devolver la respuesta original
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error("Error en el proxy:", error.message);

    if (error.code === "ECONNABORTED") {
      return res.status(408).json({ error: "Timeout al conectar con la API" });
    }

    if (error.response) {
      // El backend respondió con un error (4xx, 5xx)
      return res.status(error.response.status).json(error.response.data);
    }

    // Error de red u otro
    res.status(502).json({ error: "No se pudo conectar con la API externa" });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Proxy corriendo en http://localhost:${PORT}`);
});

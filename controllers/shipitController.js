// controllers/shipitController.js
const axios = require("axios");

const SHIPIT_API_KEY = process.env.SHIPIT_API_KEY; 
const SHIPIT_BASE_URL = "https://sandbox.shipit.cl/v";

module.exports = {
  // Crear un despacho en Shipit
  crearEnvio: async (req, res) => {
    try {
      const { nombre, direccion, comuna, telefono, email } = req.body;

      const response = await axios.post(
        `${SHIPIT_BASE_URL}/shipments`,
        {
          name: nombre,
          address: direccion,
          commune_id: comuna, // id de comuna válido según Shipit
          phone: telefono,
          email: email,
          length: 10,
          width: 15,
          height: 5,
          weight: 1
        },
        {
          headers: {
            "Authorization": `Bearer ${SHIPIT_API_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );

      res.json({ success: true, data: response.data });
    } catch (error) {
      console.error("Error al crear envío:", error.response?.data || error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // Consultar tracking de un despacho
  obtenerTracking: async (req, res) => {
    try {
      const { id } = req.params;

      const response = await axios.get(
        `${SHIPIT_BASE_URL}/shipments/${id}`,
        {
          headers: {
            "Authorization": `Bearer ${SHIPIT_API_KEY}`
          }
        }
      );

      res.json({ success: true, data: response.data });
    } catch (error) {
      console.error("Error al obtener tracking:", error.response?.data || error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
};


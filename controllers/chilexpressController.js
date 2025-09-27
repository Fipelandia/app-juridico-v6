const axios = require("axios");

const CHILEXPRESS_API_KEY = process.env.CHILEXPRESS_API_KEY;
const CHILEXPRESS_BASE_URL = "https://testservices.wschilexpress.com";

module.exports = {
  crearOrden: async (req, res) => {
    try {
      const { nombre, direccion, comuna, telefono, email } = req.body;

      if (!nombre || !direccion || !comuna || !telefono || !email) {
        return res.status(400).json({ 
          success: false, 
          error: "Todos los campos son obligatorios" 
        });
      }

      // Mapeo de comunas a códigos de cobertura
      const codigosComunas = {
        "providencia": "PROV",
        "santiago": "STGO",
        "las condes": "LACO",
        "vitacura": "VIAC",
        "la reina": "LARE",
        "ñuñoa": "NUÑO"
      };

      const comunaNormalizada = comuna.toLowerCase();
      const codigoComuna = codigosComunas[comunaNormalizada] || "PROV";

      const ordenData = {
        header: {
          certificateNumber: 712678521472,
          customerCardNumber: "18578680",
          countyOfOriginCoverageCode: "PUDA",
          labelType: 2,
          marketplaceRut: "",
          sellerRut: "DEFAULT"
        },
        details: [{
          addresses: [{
            addressId: 0,
            countyCoverageCode: codigoComuna,
            streetName: direccion,
            streetNumber: 1234,
            supplement: "",
            addressType: "DEST",
            deliveryOnCommercialOffice: false,
            observation: "DEFAULT"
          }, {
            addressId: 0,
            countyCoverageCode: "PUDA",
            streetName: "LOS NOGALES",
            streetNumber: 150,
            supplement: "DEFAULT",
            addressType: "DEV",
            deliveryOnCommercialOffice: false,
            observation: "DEFAULT"
          }],
          contacts: [{
            name: "Estudio Juridico",
            phoneNumber: "123456789",
            mail: "contacto@estudiojuridico.cl",
            contactType: "R"
          }, {
            name: nombre,
            phoneNumber: telefono,
            mail: email,
            contactType: "D"
          }],
          packages: [{
            weight: "1",
            height: "10",
            width: "10",
            length: "10",
            serviceDeliveryCode: "3",
            productCode: "3",
            deliveryReference: `REF-${Date.now()}`,
            groupReference: "DOCUMENTOS",
            declaredValue: "5000",
            declaredContent: "1",
            receivableAmountInDelivery: 0
          }]
        }]
      };

      console.log("📦 Enviando a Chilexpress:", JSON.stringify(ordenData, null, 2));

      const response = await axios.post(
        `${CHILEXPRESS_BASE_URL}/transport-orders/api/v1.0/transport-orders`,
        ordenData,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": CHILEXPRESS_API_KEY,
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          }
        }
      );

      console.log("✅ Respuesta Chilexpress:", JSON.stringify(response.data, null, 2));

      res.json({ 
        success: true, 
        mensaje: "Orden creada exitosamente",
        data: response.data,
        ordenNumero: response.data?.data?.detail?.[0]?.transportOrderNumber,
        referencia: ordenData.details[0].packages[0].deliveryReference
      });

    } catch (error) {
      console.error("❌ Error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json({ 
        success: false, 
        error: error.response?.data || error.message 
      });
    }
  },

  obtenerTrackingPorOrden: async (req, res) => {
  try {
    const { ordenNumero } = req.params;

    const trackingData = {
      transportOrderNumber: parseInt(ordenNumero),
      rut: 96756430, // RUT de pruebas según documentación
      showTrackingEvents: 1
    };

    const response = await axios.post(
      `${CHILEXPRESS_BASE_URL}/transport-orders/api/v1.0/tracking`,
      trackingData,
      {
        headers: {
          "Ocp-Apim-Subscription-Key": CHILEXPRESS_API_KEY,
          "Content-Type": "application/json",
          "Cache-Control": "no-cache"
        }
      }
    );

    res.json({ success: true, data: response.data });

  } catch (error) {
    console.error("❌ Error en tracking:", error.response?.data || error.message);
    res.status(500).json({ 
      success: false, 
      error: error.response?.data || error.message 
    });
  }
},

obtenerTrackingPorReferencia: async (req, res) => {
  try {
    const { referencia } = req.params;

    const trackingData = {
      reference: referencia,
      rut: 96756430,
      showTrackingEvents: 1
    };

    const response = await axios.post(
      `${CHILEXPRESS_BASE_URL}/transport-orders/api/v1.0/tracking`,
      trackingData,
      {
        headers: {
          "Ocp-Apim-Subscription-Key": CHILEXPRESS_API_KEY,
          "Content-Type": "application/json",
          "Cache-Control": "no-cache"
        }
      }
    );

    res.json({ success: true, data: response.data });

  } catch (error) {
    console.error("❌ Error:", error.response?.data || error.message);
    res.status(500).json({ 
      success: false, 
      error: error.response?.data || error.message 
    });
  }
},

  obtenerTrackingPorReferencia: async (req, res) => {
    try {
      const { referencia } = req.params;

      const response = await axios.get(
        `${CHILEXPRESS_BASE_URL}/transport-orders/api/v1.0/tracking/references/${referencia}`,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": CHILEXPRESS_API_KEY
          }
        }
      );

      res.json({ success: true, data: response.data });

    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error.response?.data || error.message 
      });
    }
  },

  obtenerHistorialEnvio: async (req, res) => {
    try {
      const { ordenNumero } = req.params;

      const response = await axios.get(
        `${CHILEXPRESS_BASE_URL}/transport-orders/api/v1.0/transport-orders/${ordenNumero}/events`,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": CHILEXPRESS_API_KEY
          }
        }
      );

      res.json({ success: true, data: response.data });

    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error.response?.data || error.message 
      });
    }
  },

  obtenerRegiones: async (req, res) => {
    try {
      const response = await axios.get(
        `${CHILEXPRESS_BASE_URL}/georeference/api/v1.0/regions`,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": CHILEXPRESS_API_KEY
          }
        }
      );

      res.json({ success: true, data: response.data });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  obtenerComunas: async (req, res) => {
    try {
      const { regionId } = req.params;

      const response = await axios.get(
        `${CHILEXPRESS_BASE_URL}/georeference/api/v1.0/coverage-areas?RegionCode=${regionId}&type=0`,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": CHILEXPRESS_API_KEY
          }
        }
      );

      res.json({ success: true, data: response.data });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
};
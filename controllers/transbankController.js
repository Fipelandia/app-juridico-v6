// controllers/transbankController.js
const {
  WebpayPlus,
  Options,
  IntegrationApiKeys,
  IntegrationCommerceCodes,
  Environment,
} = require("transbank-sdk");

const Pago = require("../models/Pago");
const db = require("../config/db");

// Sandbox Webpay Plus
const tx = new WebpayPlus.Transaction(
  new Options(
    IntegrationCommerceCodes.WEBPAY_PLUS, // 597055555532
    IntegrationApiKeys.WEBPAY,
    Environment.Integration
  )
);

// Iniciar transacción
exports.iniciarPago = async (req, res) => {
  try {
    const { reserva_id, monto } = req.body;
    if (!reserva_id || !monto) {
      return res.status(400).json({ error: "reserva_id y monto requeridos" });
    }

    const buyOrder = "TXN" + Date.now();
    const sessionId = "SES" + Date.now();
    const returnUrl = "http://localhost:3000/api/pagos/confirmar";

    // Guardar pago pendiente
    await Pago.create(reserva_id, buyOrder, monto);

    // Crear en Transbank
    const { url, token } = await tx.create(buyOrder, sessionId, monto, returnUrl);

    res.json({ reserva_id, transaccion_id: buyOrder, url, token });
  } catch (err) {
    console.error("Error iniciarPago:", err);
    res.status(500).json({ error: err.message });
  }
};

// Confirmar transacción (acepta POST o GET desde las rutas)
exports.confirmarPago = async (req, res) => {
  try {
    const token_ws = req.body.token_ws || req.query.token_ws;
    if (!token_ws) return res.status(400).json({ error: "'token_ws' es requerido" });

    const result = await tx.commit(token_ws);
    const estado = result.response_code === 0 ? "pagado" : "fallido";

    // Actualizar tabla pagos con metadatos
    await Pago.updateInfo(result.buy_order, estado, {
      authorization_code: result.authorization_code || null,
      card_last4: result.card_detail?.card_number || null,
      payment_type: result.payment_type_code || null,
    });

    // Reflejar estado en reservas
    const reservaId = await Pago.getReservaIdByTransaccion(result.buy_order);
    if (reservaId) {
      await db.query(
        "UPDATE reservas SET estado_pago=?, fecha_pago=NOW() WHERE id=?",
        [estado, reservaId]
      );
    }

    // Redirigir a la vista correspondiente con buy_order
    const dest =
      estado === "pagado"
        ? `/pago_exito.html?buy_order=${encodeURIComponent(result.buy_order)}`
        : `/pago_fallo.html?buy_order=${encodeURIComponent(result.buy_order)}`;

    return res.redirect(dest);
  } catch (err) {
    console.error("Error confirmarPago:", err);
    res.status(500).json({ error: err.message });
  }
};


// Obtener comprobante
exports.getComprobante = async (req, res) => {
  try {
    const { buyOrder } = req.params;

    // Buscar en la tabla pagos
    const pago = await Pago.obtenerPagoPorOrden(buyOrder); 
    if (!pago) {
      return res.status(404).json({ ok: false, error: "Pago no encontrado" });
    }

    // Buscar la reserva vinculada
    const [reservas] = await db.query(
      "SELECT * FROM reservas WHERE id = ?",
      [pago.reserva_id]
    );
    const reserva = reservas[0] || {};

    const comprobante = {
      buy_order: pago.transaccion_id,
      monto: pago.monto,
      estado_pago: pago.estado,
      fecha_pago: reserva.fecha_pago || null,
      authorization_code: pago.authorization_code,
      card_last4: pago.card_last4,
      payment_type: pago.payment_type,
      reserva,
    };

    res.json({ ok: true, comprobante });
  } catch (err) {
    console.error("Error getComprobante:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
};
const db = require("../config/db");
const Pago = require("../models/Pago");

// Crear pago pendiente
exports.crearPago = async (req, res) => {
  try {
    const { reserva_id, transaccion_id, monto } = req.body;
    const id = await Pago.create(reserva_id, transaccion_id, monto);
    res.status(201).json({ id, reserva_id, transaccion_id, monto, estado: "pendiente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Actualizar estado
exports.actualizarEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    await Pago.updateEstado(id, estado);
    res.json({ id, estado });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Consultar pagos por reserva
exports.obtenerPorReserva = async (req, res) => {
  try {
    const { reserva_id } = req.params;
    const pagos = await Pago.getByReserva(reserva_id);
    res.json(pagos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Obtener todos los pagos
exports.obtenerTodos = async (req, res) => {
  try {
    const pagos = await Pago.getAll();
    res.json(pagos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Eliminar pago por ID
exports.eliminarPago = async (req, res) => {
  try {
    const { id } = req.params;
    const affected = await Pago.deleteById(id);
    if (affected === 0) {
      return res.status(404).json({ message: "Pago no encontrado" });
    }
    res.json({ message: "Pago eliminado correctamente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//Endpoint para recuperar el resumen (JOIN pago + reserva)
// ========= ACTUALIZADO: comprobante con todos los campos =========
exports.obtenerComprobante = async (req, res) => {
  try {
    const { buy_order } = req.params;

    // Trae pago + reserva asociada CON TODOS LOS CAMPOS DE PAGO
    const [rows] = await db.query(
      `
      SELECT 
        p.id           AS pago_id,
        p.transaccion_id AS buy_order,
        p.monto,
        p.estado       AS estado_pago,
        p.fecha        AS fecha_pago,
        p.authorization_code,
        p.card_last4,
        p.payment_type,
        r.id           AS reserva_id,
        r.nombre,
        r.email,
        r.telefono,
        r.motivo       AS tipo_consulta,
        r.hora,
        r.fecha        AS fecha_reserva
      FROM pagos p
      JOIN reservas r ON r.id = p.reserva_id
      WHERE p.transaccion_id = ?
      LIMIT 1
      `,
      [buy_order]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ ok: false, error: "No existe el comprobante." });
    }

    const c = rows[0];

    res.json({
      ok: true,
      comprobante: {
        buy_order: c.buy_order,
        monto: Number(c.monto),
        estado_pago: c.estado_pago,
        fecha_pago: c.fecha_pago,
        authorization_code: c.authorization_code,
        card_last4: c.card_last4,
        payment_type: c.payment_type,
        // Datos reserva
        reserva: {
          id: c.reserva_id,
          nombre: c.nombre,
          email: c.email,
          telefono: c.telefono,
          tipo_consulta: c.tipo_consulta,
          fecha: c.fecha_reserva,
          hora: c.hora,
        },
      },
    });
  } catch (err) {
    console.error("Error obtenerComprobante:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
};
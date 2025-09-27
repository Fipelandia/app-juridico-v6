const db = require("../config/db");

// mapa de precios por tipo de consulta
const PRECIOS = {
  "Consulta Civil": 19000,
  "Consulta Laboral": 15000,
  "Consulta General": 10000,
  "Penal": 35000
};

function normalizarFecha(fechaStr) {
  // Acepta "2025-09-20" o "2025-09-20 00:00:00" y devuelve solo YYYY-MM-DD
  return (fechaStr || "").slice(0, 10);
}

// === NUEVO: disponibilidad por fecha ===
exports.getDisponibilidad = async (req, res) => {
  try {
    const fecha = normalizarFecha(req.query.fecha);
    if (!fecha) return res.status(400).json({ error: "fecha requerida (YYYY-MM-DD)" });

    // horas ya tomadas ese día (todas las reservas que no estén fallidas)
    const [rows] = await db.query(
      "SELECT hora FROM reservas WHERE DATE(fecha)=? AND estado_pago <> 'fallido'",
      [fecha]
    );
    const ocupadas = rows.map(r => r.hora); // p.ej. "09:30"

    res.json({ fecha, ocupadas });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// === LISTAR ===
exports.getReservas = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM reservas ORDER BY fecha, hora");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// === CREAR (CARRITO TEMPORAL) ===
exports.createReserva = async (req, res) => {
  try {
    const { nombre, email, telefono, motivo, fecha, hora, tipo_consulta } = req.body;

    if (!nombre || !email || !telefono || !fecha || !hora || !tipo_consulta) {
      return res.status(400).json({ error: "Faltan campos requeridos" });
    }

    const fechaISO = normalizarFecha(fecha);

    // 1) valida que el bloque horario siga libre
    const [existe] = await db.query(
      "SELECT id FROM reservas WHERE DATE(fecha)=? AND hora=? AND estado_pago<>'fallido' LIMIT 1",
      [fechaISO, hora]
    );
    if (existe.length) return res.status(409).json({ error: "Ese horario ya está tomado" });

    // 2) monto según tipo_consulta
    const monto = PRECIOS[tipo_consulta] ?? 30000;

    // 3) Inserta con estado_pago 'pendiente'
    const [result] = await db.query(
      "INSERT INTO reservas (nombre, email, telefono, motivo, fecha, hora, tipo_consulta, monto, estado_pago) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')",
      [nombre, email, telefono, motivo || tipo_consulta, fechaISO, hora, tipo_consulta, monto]
    );

    res.status(201).json({
      id: result.insertId,
      nombre, email, telefono,
      motivo: motivo || tipo_consulta,
      tipo_consulta,
      fecha: fechaISO,
      hora,
      monto,
      estado_pago: "pendiente"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// === UPDATE (permite actualización parcial) ===
exports.updateReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const campos = req.body;

    if (!id || !campos || Object.keys(campos).length === 0) {
      return res.status(400).json({ error: "Datos inválidos para actualizar" });
    }

    // Construir dinámicamente los campos
    const keys = Object.keys(campos);
    const values = Object.values(campos);

    const setClause = keys.map(k => `${k}=?`).join(", ");

    await db.query(
      `UPDATE reservas SET ${setClause} WHERE id=?`,
      [...values, id]
    );

    res.json({ id, ok: true, updated: campos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// === DELETE ===
exports.deleteReserva = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM reservas WHERE id=?", [id]);
    res.json({ message: "Reserva eliminada correctamente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// === Buscar por email (para reservas.html histórico) ===
exports.getByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    const [rows] = await db.query("SELECT * FROM reservas WHERE email=? ORDER BY fecha DESC, hora DESC", [email]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// === MARCAR ATENDIDA ===
exports.marcarAtendida = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("UPDATE reservas SET estado_atencion='Atendida' WHERE id=?", [id]);
    res.json({ id, estado_atencion: "Atendida" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// === GET por ID ===
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM reservas WHERE id=?", [id]);
    if (!rows.length) return res.status(404).json({ error: "Reserva no encontrada" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const db = require("../config/db");

class Pago {
  // Crear pago en estado pendiente
  static async create(reserva_id, buy_order, monto) {
    const [result] = await db.query(
      `INSERT INTO pagos 
       (reserva_id, transaccion_id, monto, estado, fecha) 
       VALUES (?, ?, ?, 'pendiente', NOW())`,
      [reserva_id, buy_order, monto]
    );
    return result.insertId;
  }

  // Actualizar estado y datos adicionales de Transbank
  static async updateInfo(buy_order, estado, extra = {}) {
    const { authorization_code, card_last4, payment_type } = extra;

    await db.query(
      `UPDATE pagos 
       SET estado=?, 
           authorization_code=?, 
           card_last4=?, 
           payment_type=?, 
           fecha=NOW()
       WHERE transaccion_id=?`,
      [
        estado,
        authorization_code || null,
        card_last4 || null,
        payment_type || null,
        buy_order,
      ]
    );
  }

  // Obtener reserva_id desde la transacción
  static async getReservaIdByTransaccion(buy_order) {
    const [rows] = await db.query(
      "SELECT reserva_id FROM pagos WHERE transaccion_id=? LIMIT 1",
      [buy_order]
    );
    return rows.length ? rows[0].reserva_id : null;
  }

  // Obtener comprobante de pago con JOIN reservas
  static async getComprobante(buy_order) {
    const [rows] = await db.query(
      `SELECT p.*, r.nombre, r.email, r.telefono, r.tipo_consulta, 
              r.fecha, r.hora, r.estado_pago, r.fecha_pago
         FROM pagos p 
    LEFT JOIN reservas r ON r.id=p.reserva_id 
        WHERE p.transaccion_id=? LIMIT 1`,
      [buy_order]
    );
    return rows.length ? rows[0] : null;
  }

  // Obtener un pago por transacción (simple)
  static async obtenerPagoPorOrden(buy_order) {
    const [rows] = await db.query(
      "SELECT * FROM pagos WHERE transaccion_id=? LIMIT 1",
      [buy_order]
    );
    return rows.length ? rows[0] : null;
  }

  // Alias para compatibilidad con transbankController
  static async getByTransaccion(buy_order) {
    return this.obtenerPagoPorOrden(buy_order);
  }

  // Listar todos los pagos (para admin)
  static async listarPagos() {
    const [rows] = await db.query("SELECT * FROM pagos ORDER BY fecha DESC");
    return rows;
  }
}

module.exports = Pago;


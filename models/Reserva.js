const db = require("../config/db");

class Reserva {
  // Obtener todas las reservas
  static async getAll() {
    const [rows] = await db.query("SELECT * FROM reservas ORDER BY fecha, hora");
    return rows;
  }

  // Crear nueva reserva
  static async create({ nombre, email, telefono, motivo, fecha, hora }) {
    const [result] = await db.query(
      "INSERT INTO reservas (nombre, email, telefono, motivo, fecha, hora) VALUES (?, ?, ?, ?, ?, ?)",
      [nombre, email, telefono, motivo, fecha, hora]
    );

    return { id: result.insertId, nombre, email, telefono, motivo, fecha, hora };
  }

  // Actualizar una reserva por ID
  static async update(id, { nombre, email, telefono, motivo, fecha, hora }) {
    await db.query(
      "UPDATE reservas SET nombre=?, email=?, telefono=?, motivo=?, fecha=?, hora=? WHERE id=?",
      [nombre, email, telefono, motivo, fecha, hora, id]
    );

    return { id, nombre, email, telefono, motivo, fecha, hora };
  }

  // Eliminar una reserva por ID
  static async delete(id) {
    await db.query("DELETE FROM reservas WHERE id=?", [id]);
    return { message: "Reserva eliminada correctamente" };
  }

  // Buscar reservas por email
  static async getByEmail(email) {
    const [rows] = await db.query("SELECT * FROM reservas WHERE email=?", [email]);
    return rows;
  }
}

module.exports = Reserva;

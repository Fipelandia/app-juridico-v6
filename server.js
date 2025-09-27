const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const reservasRoutes = require('./routes/reservas');
const pagosRoutes = require("./routes/pagos");
const shipitRoutes = require('./routes/shipit');
const chilexpressRoutes = require('./routes/chilexpress');




dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Rutas
app.use("/api/reservas", reservasRoutes);
app.use("/api/pagos", pagosRoutes);
app.use("/api/shipit", shipitRoutes);
app.use("/api/chilexpress", chilexpressRoutes);

// Prueba
app.get('/', (req, res) => {
  res.send('Servidor funcionando !!!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

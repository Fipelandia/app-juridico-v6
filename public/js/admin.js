let reservas = [];
let pagos = [];

// ==================== RESERVAS ====================
async function cargarReservas() {
  try {
    const res = await fetch("/api/reservas");
    reservas = await res.json();
    renderReservas(reservas);
  } catch (error) {
    console.error("Error al cargar reservas:", error);
  }
}

function renderReservas(lista) {
  const tbody = document.querySelector("#tabla-reservas tbody");
  tbody.innerHTML = "";

  lista.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.id}</td>
      <td>${r.nombre}</td>
      <td>${r.email}</td>
      <td>${r.telefono}</td>
      <td>${r.motivo}</td>
      <td>${new Date(r.fecha).toLocaleDateString()}</td>
      <td>${r.hora}</td>
      <td>
        <button onclick="editarReserva(${r.id})" class="btn-edit">Editar</button>
        <button onclick="eliminarReserva(${r.id})" class="btn-delete">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function eliminarReserva(id) {
  if (!confirm("¿Seguro que quieres eliminar esta reserva?")) return;

  try {
    const res = await fetch(`/api/reservas/${id}`, { method: "DELETE" });
    if (res.ok) {
      alert("Reserva eliminada");
      cargarReservas();
    }
  } catch (error) {
    console.error("Error al eliminar reserva:", error);
  }
}

function editarReserva(id) {
  const reserva = reservas.find(r => r.id === id);
  if (!reserva) return alert("Reserva no encontrada");

  const nuevoNombre = prompt("Nuevo nombre:", reserva.nombre);
  if (!nuevoNombre) return;

  fetch(`/api/reservas/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...reserva, nombre: nuevoNombre })
  }).then(() => cargarReservas());
}

// ==================== PAGOS ====================
async function cargarPagos() {
  try {
    const res = await fetch("/api/pagos");
    pagos = await res.json();
    renderPagos(pagos);
  } catch (error) {
    console.error("Error al cargar pagos:", error);
  }
}

function renderPagos(lista) {
  const tbody = document.querySelector("#tabla-pagos tbody");
  tbody.innerHTML = "";

  lista.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.reserva_id}</td>
      <td>${p.monto}</td>
      <td>${p.estado}</td>
      <td>
        <button onclick="cambiarEstadoPago(${p.id})" class="btn-edit">Cambiar estado</button>
        <button onclick="eliminarPago(${p.id})" class="btn-delete">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function eliminarPago(id) {
  if (!confirm("¿Seguro que quieres eliminar este pago?")) return;

  try {
    const res = await fetch(`/api/pagos/${id}`, { method: "DELETE" });
    if (res.ok) {
      alert("Pago eliminado");
      cargarPagos();
    }
  } catch (error) {
    console.error("Error al eliminar pago:", error);
  }
}

function cambiarEstadoPago(id) {
  const pago = pagos.find(p => p.id === id);
  if (!pago) return alert("Pago no encontrado");

  const nuevoEstado = prompt("Nuevo estado (pendiente/pagado/fallido):", pago.estado);
  if (!nuevoEstado) return;

  fetch(`/api/pagos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...pago, estado: nuevoEstado })
  }).then(() => cargarPagos());
}

// ==================== FILTROS ====================
document.getElementById("buscarReserva").addEventListener("input", e => {
  const filtro = e.target.value.toLowerCase();
  const filtradas = reservas.filter(r =>
    r.nombre.toLowerCase().includes(filtro) ||
    r.email.toLowerCase().includes(filtro)
  );
  renderReservas(filtradas);
});

document.getElementById("filtroPagos").addEventListener("change", e => {
  const estado = e.target.value;
  const filtrados = estado ? pagos.filter(p => p.estado === estado) : pagos;
  renderPagos(filtrados);
});

// ==================== INICIAL ====================
document.addEventListener("DOMContentLoaded", () => {
  cargarReservas();
  cargarPagos();
});

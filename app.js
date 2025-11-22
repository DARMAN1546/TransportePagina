// Datos de rutas y estado de la app
const state = {
  routes: [
    {
      id: "r1",
      name: "Norte ⇄ Sur",
      vehicle: "Bus A",
      description: "Recorre toda la ciudad de norte a sur con múltiples paradas.",
      price: 2500,
      available: 10,
      icon: '<img src="./images/microbus.jpg" alt="Bus" /><span class="icon-letter">A</span>',
      barrios: ["Terminal Norte", "El Progreso", "Centro", "La Esmeralda", "San Juan", "Terminal Sur"],
    },
    {
      id: "r2",
      name: "Oriente ⇄ Occidente",
      vehicle: "Bus B",
      description: "Conecta los extremos este y oeste de la ciudad.",
      price: 2500,
      available: 10,
      icon: '<img src="./images/microbus.jpg" alt="Bus" /><span class="icon-letter">B</span>',
      barrios: ["Parque del Este", "Villa Hermosa", "Centro Comercial", "La Aurora", "Fátima", "Terminal Occidente"],
    },
    {
      id: "r3",
      name: "Norte ⇄ Oriente",
      vehicle: "Microbús C",
      description: "Servicio diagonal conectando zona norte con oriente.",
      price: 2500,
      available: 10,
      icon: '<img src="./images/microbus.jpg" alt="Bus" /><span class="icon-letter">C</span>',
      barrios: ["Terminal Norte", "Miraflores", "Las Palmas", "El Bosque", "San Andrés", "Parque del Este"],
    },
    {
      id: "r4",
      name: "Sur ⇄ Occidente",
      vehicle: "Tranvía D",
      description: "Ruta diagonal desde el sur hacia el sector occidental.",
      price: 2500,
      available: 10,
      icon: '<img src="./images/microbus.jpg" alt="Bus" /><span class="icon-letter">D</span>',
      barrios: ["Terminal Sur", "Santa Bárbara", "La Primavera", "Los Andes", "Panorama", "Terminal Occidente"],
    },
  ],
  cart: [], // {routeId, qty}
  reservations: [], // {routeId, qty, total, name}
};

const fmtCOP = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP" });

// Elementos del DOM
const routesContainer = document.getElementById("routesContainer");
const cartList = document.getElementById("cartList");
const cartEmpty = document.getElementById("cartEmpty");
const confirmBtn = document.getElementById("confirmBtn");
const clearBtn = document.getElementById("clearBtn");
const reservationsList = document.getElementById("reservationsList");

// Utilidades de estado
function getRoute(id) {
  return state.routes.find((r) => r.id === id);
}
function cartItem(routeId) {
  return state.cart.find((c) => c.routeId === routeId);
}
function remainingSeats(routeId) {
  const route = getRoute(routeId);
  return route ? route.available : 0;
}

// Renderizado de tarjetas de rutas
function renderRoutes() {
  routesContainer.innerHTML = "";
  state.routes.forEach((r) => {
    const soldOut = r.available <= 0;
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-head">
        <div class="card-icon" data-route-id="${r.id}">${r.icon}</div>
        <div>
          <h4 class="card-title">${r.name}</h4>
          <div class="meta">${r.vehicle}</div>
        </div>
      </div>
      <div class="card-body">
        <div>${r.description}</div>
        <div class="card-meta">
          <span class="badge">${fmtCOP.format(r.price)} / tiquete</span>
          <span class="badge ${soldOut ? "soldout" : ""}">
            ${soldOut ? "Agotado" : `${r.available} asientos`}
          </span>
        </div>
        <div class="qty">
          <label for="qty-${r.id}">Cantidad:</label>
          <input id="qty-${r.id}" type="number" min="1" max="${Math.max(
            1,
            r.available
          )}" value="1" ${soldOut ? "disabled" : ""} />
        </div>
      </div>
      <div class="card-actions">
        <button class="btn" data-action="add" data-id="${r.id}" ${soldOut ? "disabled" : ""}>Agregar</button>
        <button class="btn success" data-action="reserve" data-id="${r.id}" ${soldOut ? "disabled" : ""}>Reservar</button>
      </div>
    `;

    // Evento clic en ícono para mostrar barrios
    const iconElement = card.querySelector(".card-icon");
    iconElement.addEventListener("click", () => {
      showRouteInfo(r.id);
    });

    // Eventos de acciones
    card.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const qtyInput = card.querySelector(`#qty-${id}`);
        const qty = Math.max(1, Math.min(parseInt(qtyInput.value || "1", 10), remainingSeats(id)));
        if (btn.getAttribute("data-action") === "add") {
          handleAddToCart(id, qty);
        } else {
          handleReserveNow(id, qty);
        }
      });
    });

    routesContainer.appendChild(card);
  });
}

// Carrito
function renderCart() {
  cartList.innerHTML = "";
  if (state.cart.length === 0) {
    cartEmpty.style.display = "block";
    confirmBtn.disabled = true;
    clearBtn.disabled = true;
    return;
  }
  cartEmpty.style.display = "none";
  confirmBtn.disabled = false;
  clearBtn.disabled = false;

  state.cart.forEach((item) => {
    const r = getRoute(item.routeId);
    const li = document.createElement("li");
    const total = r.price * item.qty;
    const maxQty = remainingSeats(item.routeId) + item.qty; // permitir reducir sin bloqueo
    li.innerHTML = `
      <div>
        <div><strong>${r.name}</strong> · ${r.vehicle}</div>
        <div class="meta">${item.qty} × ${fmtCOP.format(r.price)} = <strong>${fmtCOP.format(total)}</strong></div>
      </div>
      <div class="actions">
        <input type="number" min="1" max="${maxQty}" value="${item.qty}" style="width:72px" aria-label="Cantidad" />
        <button class="btn ghost" data-action="update">Actualizar</button>
        <button class="btn danger" data-action="remove">Quitar</button>
      </div>
    `;

    const qtyInput = li.querySelector("input");
    li.querySelector('[data-action="update"]').addEventListener("click", () => {
      const newQty = Math.max(1, Math.min(parseInt(qtyInput.value || "1", 10), maxQty));
      updateCartQty(item.routeId, newQty);
    });
    li.querySelector('[data-action="remove"]').addEventListener("click", () => {
      removeFromCart(item.routeId);
    });

    cartList.appendChild(li);
  });
}

function handleAddToCart(routeId, qty) {
  const remaining = remainingSeats(routeId);
  if (remaining <= 0) return alert("No hay asientos disponibles en esta ruta.");
  if (qty > remaining) return alert(`La cantidad máxima disponible es ${remaining}.`);

  const existing = cartItem(routeId);
  if (existing) {
    const newQty = existing.qty + qty;
    if (newQty > remaining) return alert(`La cantidad máxima disponible es ${remaining}.`);
    existing.qty = newQty;
  } else {
    state.cart.push({ routeId, qty });
  }
  renderCart();
}

function handleReserveNow(routeId, qty) {
  const r = getRoute(routeId);
  if (!r) return;
  if (r.available <= 0) return alert("No hay asientos disponibles en esta ruta.");
  if (qty > r.available) return alert(`La cantidad máxima disponible es ${r.available}.`);

  r.available -= qty;
  state.reservations.push({ routeId, qty, total: r.price * qty, name: r.name });
  renderRoutes();
  renderReservations();
}

function updateCartQty(routeId, qty) {
  const item = cartItem(routeId);
  if (!item) return;
  const remaining = remainingSeats(routeId) + item.qty; // actual permitido
  if (qty > remaining) return alert(`La cantidad máxima disponible es ${remaining}.`);
  item.qty = qty;
  renderCart();
}

function removeFromCart(routeId) {
  state.cart = state.cart.filter((c) => c.routeId !== routeId);
  renderCart();
}

function confirmCart() {
  // Verificar disponibilidad y confirmar
  for (const item of state.cart) {
    const r = getRoute(item.routeId);
    if (!r) continue;
    if (item.qty > r.available) {
      alert(`La ruta "${r.name}" no tiene suficientes asientos. Disponible: ${r.available}.`);
      return;
    }
  }
  // Descontar y registrar reservas
  state.cart.forEach((item) => {
    const r = getRoute(item.routeId);
    r.available -= item.qty;
    state.reservations.push({ routeId: item.routeId, qty: item.qty, total: r.price * item.qty, name: r.name });
  });
  state.cart = [];
  renderRoutes();
  renderCart();
  renderReservations();
  alert("¡Reserva confirmada! Gracias por usar nuestro servicio.");
}

function clearCart() {
  state.cart = [];
  renderCart();
}

function renderReservations() {
  reservationsList.innerHTML = "";
  if (state.reservations.length === 0) return;
  state.reservations.forEach((res) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <div><strong>${res.name}</strong></div>
        <div class="meta">${res.qty} tiquete(s) · Total ${fmtCOP.format(res.total)}</div>
      </div>
    `;
    reservationsList.appendChild(li);
  });
}

// Event Listeners globales
confirmBtn.addEventListener("click", confirmCart);
clearBtn.addEventListener("click", clearCart);

// Modal de bienvenida
const welcomeModal = document.getElementById("welcomeModal");
const closeModalBtn = document.getElementById("closeModal");

function showWelcomeModal() {
  setTimeout(() => {
    welcomeModal.classList.add("active");
  }, 300); // pequeño delay para que cargue suave
}

function hideWelcomeModal() {
  welcomeModal.classList.remove("active");
}

closeModalBtn.addEventListener("click", hideWelcomeModal);
// También cerrar al hacer clic en el overlay
welcomeModal.querySelector(".modal-overlay").addEventListener("click", hideWelcomeModal);

// Modal de información de ruta
const routeInfoModal = document.getElementById("routeInfoModal");
const closeRouteModalBtn = document.getElementById("closeRouteModal");
const barriosList = document.getElementById("barriosList");

function showRouteInfo(routeId) {
  const route = getRoute(routeId);
  if (!route) return;

  // Actualizar contenido del modal
  const modalIcon = routeInfoModal.querySelector(".route-modal-icon");
  const modalTitle = routeInfoModal.querySelector(".route-modal-title");
  const modalVehicle = routeInfoModal.querySelector(".route-modal-vehicle");

  modalIcon.innerHTML = route.icon;
  modalTitle.textContent = route.name;
  modalVehicle.textContent = route.vehicle;

  // Llenar lista de barrios
  barriosList.innerHTML = "";
  route.barrios.forEach((barrio) => {
    const li = document.createElement("li");
    li.textContent = barrio;
    barriosList.appendChild(li);
  });

  // Mostrar modal
  routeInfoModal.classList.add("active");
}

function hideRouteInfo() {
  routeInfoModal.classList.remove("active");
}

closeRouteModalBtn.addEventListener("click", hideRouteInfo);
routeInfoModal.querySelector(".modal-overlay").addEventListener("click", hideRouteInfo);

// Inicialización
window.addEventListener("load", () => {
  showWelcomeModal();
});

document.addEventListener("DOMContentLoaded", () => {
  renderRoutes();
  renderCart();
  renderReservations();
});

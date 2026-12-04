const customerEventsGrid = document.getElementById("customerEventsGrid");
const customerEmptyState = document.getElementById("customerEmptyState");
const ticketsGrid = document.getElementById("ticketsGrid");
const ticketsEmptyState = document.getElementById("ticketsEmptyState");

async function onWalletConnected() {
  await Promise.all([loadCustomerEvents(), loadMyTickets()]);
}

async function loadCustomerEvents() {
  if (!contract) {
    customerEventsGrid.innerHTML = "";
    customerEmptyState.classList.remove("hidden");
    return;
  }

  try {
    const events = await contract.getEvents();
    const availableEvents = events.filter(item =>
      item.active && Number(item.ticketsSold) < Number(item.maxTickets)
    );

    customerEventsGrid.innerHTML = "";

    if (availableEvents.length === 0) {
      customerEmptyState.classList.remove("hidden");
      return;
    }

    customerEmptyState.classList.add("hidden");

    availableEvents.forEach(item => {
      const remaining = Number(item.maxTickets) - Number(item.ticketsSold);
      const card = document.createElement("article");

      card.className = "card";
      card.innerHTML = `
        <span class="badge available">Available</span>
        <h3>${item.name}</h3>
        <div class="meta">
          <span>📅 ${item.date}</span>
          <span>📍 ${item.venue}</span>
          <span>🎟 Remaining: ${remaining}</span>
          <span>🪙 ${ethers.formatEther(item.ticketPrice)} ETH each</span>
          <span>👤 Organizer: ${shortAddress(item.organizer)}</span>
        </div>
        <div class="card-actions">
          <input id="quantity-${item.id}" type="number" min="1" max="${remaining}" value="1">
          <button class="primary-button book-button"
                  data-event-id="${item.id}"
                  data-price="${item.ticketPrice}">
            Book Ticket
          </button>
        </div>
      `;
      customerEventsGrid.appendChild(card);
    });

    document.querySelectorAll(".book-button").forEach(button => {
      button.addEventListener("click", () => {
        bookTicket(button.dataset.eventId, button.dataset.price);
      });
    });
  } catch (error) {
    console.error(error);
    showToast(getErrorMessage(error), "error");
  }
}

async function bookTicket(eventId, priceWei) {
  if (!(await ensureWallet())) return;

  const quantityInput = document.getElementById(`quantity-${eventId}`);
  const quantity = Number(quantityInput.value);

  if (!Number.isInteger(quantity) || quantity < 1) {
    showToast("Enter a valid quantity.", "error");
    return;
  }

  const total = BigInt(priceWei) * BigInt(quantity);

  try {
    showLoading("Confirm ticket purchase in MetaMask...");

    const tx = await contract.bookTicket(
      eventId,
      BigInt(quantity),
      { value: total }
    );

    loadingMessage.textContent = "Saving booking on the blockchain...";
    await tx.wait();

    await Promise.all([loadCustomerEvents(), loadMyTickets()]);
    hideLoading();
    showToast("Ticket booked successfully.");
  } catch (error) {
    hideLoading();
    console.error(error);
    showToast(getErrorMessage(error), "error");
  }
}

async function loadMyTickets() {
  if (!contract || !currentAccount) {
    ticketsGrid.innerHTML = "";
    ticketsEmptyState.classList.remove("hidden");
    return;
  }

  try {
    const bookings = await contract.getMyTickets();
    ticketsGrid.innerHTML = "";

    if (bookings.length === 0) {
      ticketsEmptyState.classList.remove("hidden");
      return;
    }

    ticketsEmptyState.classList.add("hidden");

    for (const booking of bookings) {
      const eventInfo = await contract.events(booking.eventId);

      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <span class="badge available">Confirmed</span>
        <h3>${eventInfo.name}</h3>
        <div class="meta">
          <span>🎫 Booking ID: ${booking.id}</span>
          <span>📅 ${eventInfo.date}</span>
          <span>📍 ${eventInfo.venue}</span>
          <span>🔢 Quantity: ${booking.quantity}</span>
          <span>💳 Paid: ${ethers.formatEther(booking.totalPrice)} ETH</span>
        </div>
      `;
      ticketsGrid.appendChild(card);
    }
  } catch (error) {
    console.error(error);
    showToast(getErrorMessage(error), "error");
  }
}

document.getElementById("refreshEventsButton")
  .addEventListener("click", loadCustomerEvents);

document.getElementById("refreshTicketsButton")
  .addEventListener("click", loadMyTickets);

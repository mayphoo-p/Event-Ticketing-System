const createEventForm = document.getElementById("createEventForm");
const ownerEventsGrid = document.getElementById("ownerEventsGrid");
const ownerEmptyState = document.getElementById("ownerEmptyState");

async function onWalletConnected() {
  await loadOwnerEvents();
}

createEventForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!(await ensureWallet())) return;

  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  const venue = document.getElementById("eventVenue").value.trim();
  const price = document.getElementById("eventPrice").value;
  const maxTickets = document.getElementById("eventMaxTickets").value;

  try {
    showLoading("Confirm event creation in MetaMask...");

    const tx = await contract.createEvent(
      name,
      date,
      venue,
      ethers.parseEther(price),
      BigInt(maxTickets)
    );

    loadingMessage.textContent = "Creating event on the blockchain...";
    await tx.wait();

    createEventForm.reset();
    await loadOwnerEvents();
    hideLoading();
    showToast("Event created successfully.");
  } catch (error) {
    hideLoading();
    console.error(error);
    showToast(getErrorMessage(error), "error");
  }
});

async function loadOwnerEvents() {
  if (!contract || !currentAccount) {
    ownerEventsGrid.innerHTML = "";
    ownerEmptyState.classList.remove("hidden");
    return;
  }

  try {
    const events = await contract.getEvents();
    const mine = events.filter(
      item => item.organizer.toLowerCase() === currentAccount.toLowerCase()
    );

    ownerEventsGrid.innerHTML = "";

    if (mine.length === 0) {
      ownerEmptyState.classList.remove("hidden");
      return;
    }

    ownerEmptyState.classList.add("hidden");

    for (const item of mine) {
      const revenue = await contract.eventRevenue(item.id);
      const remaining = Number(item.maxTickets) - Number(item.ticketsSold);

      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <span class="badge ${item.active ? "available" : "inactive"}">
          ${item.active ? "Active" : "Inactive"}
        </span>
        <h3>${item.name}</h3>
        <div class="meta">
          <span>📅 ${item.date}</span>
          <span>📍 ${item.venue}</span>
          <span>🎟 Sold: ${item.ticketsSold} / ${item.maxTickets}</span>
          <span>🪙 Price: ${ethers.formatEther(item.ticketPrice)} ETH</span>
          <span>💰 Revenue: ${ethers.formatEther(revenue)} ETH</span>
          <span>✅ Remaining: ${remaining}</span>
        </div>
        <div class="card-actions">
          <button class="primary-button withdraw-button"
                  data-event-id="${item.id}"
                  ${revenue === 0n ? "disabled" : ""}>
            Withdraw
          </button>
        </div>
      `;
      ownerEventsGrid.appendChild(card);
    }

    document.querySelectorAll(".withdraw-button").forEach(button => {
      button.addEventListener("click", () => withdrawFunds(button.dataset.eventId));
    });
  } catch (error) {
    console.error(error);
    showToast(getErrorMessage(error), "error");
  }
}

async function withdrawFunds(eventId) {
  if (!(await ensureWallet())) return;

  try {
    showLoading("Confirm withdrawal in MetaMask...");
    const tx = await contract.withdrawFunds(eventId);
    loadingMessage.textContent = "Withdrawing event revenue...";
    await tx.wait();
    await loadOwnerEvents();
    hideLoading();
    showToast("Funds withdrawn successfully.");
  } catch (error) {
    hideLoading();
    console.error(error);
    showToast(getErrorMessage(error), "error");
  }
}

document.getElementById("refreshOwnerEventsButton")
  .addEventListener("click", loadOwnerEvents);

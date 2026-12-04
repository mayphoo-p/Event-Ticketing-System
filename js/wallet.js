let provider = null;
let signer = null;
let contract = null;
let currentAccount = "";

const connectWalletButton = document.getElementById("connectWalletButton");
const toast = document.getElementById("toast");
const loadingOverlay = document.getElementById("loadingOverlay");
const loadingMessage = document.getElementById("loadingMessage");

function shortAddress(address) {
  return address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "";
}

function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.className = "toast";
  }, 4000);
}

function showLoading(message) {
  loadingMessage.textContent = message;
  loadingOverlay.classList.remove("hidden");
}

function hideLoading() {
  loadingOverlay.classList.add("hidden");
}

function getErrorMessage(error) {
  const message =
    error?.shortMessage ||
    error?.reason ||
    error?.info?.error?.message ||
    error?.message ||
    "Something went wrong.";

  if (message.toLowerCase().includes("user rejected")) {
    return "Transaction rejected in MetaMask.";
  }

  return message.replace("execution reverted: ", "");
}

async function connectWallet() {
  if (!window.ethereum) {
    showToast("MetaMask is not detected. Open this page in the browser where MetaMask is installed.", "error");
    return false;
  }

  if (!ethers.isAddress(CONTRACT_ADDRESS)) {
    showToast("Paste your deployed contract address into js/config.js.", "error");
    return false;
  }

  try {
    await window.ethereum.request({ method: "eth_requestAccounts" });
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    currentAccount = await signer.getAddress();
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

    connectWalletButton.textContent = shortAddress(currentAccount);
    showToast("Wallet connected.");

    if (typeof onWalletConnected === "function") {
      await onWalletConnected();
    }

    return true;
  } catch (error) {
    console.error(error);
    showToast(getErrorMessage(error), "error");
    return false;
  }
}

async function ensureWallet() {
  if (contract && currentAccount) return true;
  return connectWallet();
}

connectWalletButton.addEventListener("click", connectWallet);

if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => location.reload());
  window.ethereum.on("chainChanged", () => location.reload());
}

async function restoreWallet() {
  if (!window.ethereum || !ethers.isAddress(CONTRACT_ADDRESS)) return;

  const accounts = await window.ethereum.request({ method: "eth_accounts" });
  if (accounts.length > 0) {
    await connectWallet();
  }
}

restoreWallet();

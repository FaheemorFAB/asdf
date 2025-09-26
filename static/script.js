const API_BASE = "http://localhost:8000";
const STORAGE_KEY = "authUser";
const THEME_KEY = "theme";

let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
let items = [];
const sections = document.querySelectorAll(".section");
const navBtns = document.querySelectorAll(".nav-btn");
const homeBtn = document.getElementById("homeBtn");
const reportBtn = document.getElementById("reportBtn");
const contactBtn = document.getElementById("contactBtn");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const logoutBtn = document.getElementById("logoutBtn");
const darkModeToggle = document.getElementById("darkModeToggle");
const authModal = document.getElementById("authModal");
const closeModal = document.querySelector(".close");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const filterBtn = document.getElementById("filterBtn");
const refreshBtn = document.getElementById("refreshBtn");
const itemsList = document.getElementById("itemsList");
const reportForm = document.getElementById("reportForm");
const contactForm = document.getElementById("contactForm");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const switchToSignup = document.getElementById("switchToSignup");
const switchToLogin = document.getElementById("switchToLogin");
const resetBtn = document.getElementById("resetBtn");
const loading = document.getElementById("loading");
const toast = document.getElementById("toast");
const confettiCanvas = document.getElementById("confettiCanvas");
const foundCount = document.getElementById("foundCount");
const reunitedCount = document.getElementById("reunitedCount");
const activeCount = document.getElementById("activeCount");
function createConfetti() {
  const canvas = confettiCanvas;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.display = "block";

  const particles = [];
  const colors = [
    "#ff0000",
    "#00ff00",
    "#0000ff",
    "#ffff00",
    "#ff00ff",
    "#00ffff",
  ];

  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 10 + 5,
      speedX: Math.random() * 6 - 3,
      speedY: Math.random() * 6 - 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      life: 100,
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    particles.forEach((particle) => {
      if (particle.life > 0) {
        alive = true;
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        particle.life--;
        particle.opacity = particle.life / 100;

        ctx.save();
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
        ctx.restore();
      }
    });

    if (alive) {
      requestAnimationFrame(animate);
    } else {
      canvas.style.display = "none";
    }
  }

  animate();
}
function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.style.display = "flex";

  setTimeout(() => {
    toast.style.display = "none";
  }, 3000);
}
function showLoading(show = true) {
  loading.style.display = show ? "block" : "none";
}
function showSection(sectionId) {
  sections.forEach((s) => s.classList.remove("active"));
  document.getElementById(sectionId).classList.add("active");

  navBtns.forEach((btn) => btn.classList.remove("active"));
  const activeBtn = document.getElementById(sectionId + "Btn");
  if (activeBtn) activeBtn.classList.add("active");
}
async function apiCall(url, options = {}) {
  showLoading(true);
  try {
    const response = await fetch(API_BASE + url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Request failed");
    }
    return data;
  } catch (error) {
    showToast(error.message, "error");
    throw error;
  } finally {
    showLoading(false);
  }
}
async function formApiCall(url, formData) {
  showLoading(true);
  try {
    const response = await fetch(API_BASE + url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(formData),
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Request failed");
    }
    return data;
  } catch (error) {
    showToast(error.message, "error");
    throw error;
  } finally {
    showLoading(false);
  }
}
async function loadItems(status = "", category = "") {
  try {
    const params = new URLSearchParams();
    if (status) params.append("status", status);
    if (category) params.append("category", category);

    const url = `/items?${params.toString()}`;
    const { data } = await apiCall(url);
    items = data;
    renderItems();
    updateStats();
  } catch (error) {
    console.error("Failed to load items:", error);
  }
}
function renderItems() {
  itemsList.innerHTML = "";

  if (items.length === 0) {
    itemsList.innerHTML = `
            <div class="no-items">
                <i class="fas fa-search" style="font-size: 3rem; color: var(--text-tertiary); margin-bottom: 1rem;"></i>
                <p>No items found matching your criteria</p>
            </div>
        `;
    return;
  }
  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
            ${
              item.image
                ? `<img src="${item.image}" alt="${item.name}" class="item-image" onerror="this.style.display='none'">`
                : ""
            }
            <h4>${item.name}</h4>
            <div class="item-meta">
                <span><i class="fas fa-tag"></i> ${item.category}</span>
                <span><i class="fas fa-map-marker-alt"></i> ${
                  item.location
                }</span>
                <span class="status-badge status-${item.status}">${
      item.status
    }</span>
            </div>
            <p class="item-description">${item.description}</p>
            <div class="item-details">
                <p><strong>Date:</strong> ${item.date}</p>
                ${
                  item.claimed_date
                    ? `<p><strong>Claimed:</strong> ${item.claimed_date}</p>`
                    : ""
                }
                <p><strong>Contact:</strong> ${item.contact}</p>
            </div>
            <div class="item-actions">
                ${
                  item.status !== "claimed"
                    ? `<button class="btn-claim" onclick="claimItem(${item.id})">
                        <i class="fas fa-check-circle"></i> Claim
                    </button>`
                    : ""
                }
                ${
                  currentUser
                    ? `<button class="btn-delete" onclick="deleteItem(${item.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>`
                    : ""
                }
            </div>
        `;
    itemsList.appendChild(card);
  });
}

function updateStats() {
  const found = items.filter((item) => item.status === "found").length;
  const claimed = items.filter((item) => item.status === "claimed").length;
  const active = items.filter((item) => item.status !== "claimed").length;
  animateCount(foundCount, found);
  animateCount(reunitedCount, claimed);
  animateCount(activeCount, active);
}

function animateCount(element, target) {
  let current = parseInt(element.textContent);
  const increment = target > current ? 1 : -1;
  const stepTime = Math.max(50, Math.abs(target - current) * 10);

  function update() {
    current += increment;
    element.textContent = current;

    if (
      (increment > 0 && current < target) ||
      (increment < 0 && current > target)
    ) {
      setTimeout(update, stepTime);
    }
  }

  update();
}
window.claimItem = async function (id) {
  if (!confirm("Are you sure you want to claim this item?")) return;

  try {
    const { data, message } = await apiCall(`/items/${id}/claim`, {
      method: "POST",
    });

    showToast("🎉 Item claimed successfully!", "success");
    createConfetti();
    loadItems(statusFilter.value, categoryFilter.value);
  } catch (error) {
    console.error("Claim failed:", error);
  }
};
window.deleteItem = async function (id) {
  if (!confirm("Are you sure you want to delete this item?")) return;

  try {
    const { message } = await apiCall(`/items/${id}`, {
      method: "DELETE",
    });

    showToast("Item deleted successfully", "success");
    loadItems(statusFilter.value, categoryFilter.value);
  } catch (error) {
    console.error("Delete failed:", error);
  }
};
reportForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = {
    name: document.getElementById("name").value,
    category: document.getElementById("category").value,
    description: document.getElementById("description").value,
    location: document.getElementById("location").value,
    date: document.getElementById("date").value,
    status: document.getElementById("status").value,
    image: document.getElementById("image").value || "",
    contact: document.getElementById("contact").value,
  };
  try {
    const { data, message } = await apiCall("/items", {
      method: "POST",
      body: JSON.stringify(formData),
    });

    showToast("Report submitted successfully!", "success");
    reportForm.reset();
    showSection("homeSection");
    loadItems();
  } catch (error) {
    console.error("Report submission failed:", error);
  }
});
contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = {
    name: document.getElementById("contactName").value,
    email: document.getElementById("contactEmail").value,
    message: document.getElementById("contactMessage").value,
  };
  try {
    const { message } = await formApiCall("/contact", formData);
    showToast("Message sent successfully!", "success");
    contactForm.reset();
  } catch (error) {
    console.error("Contact failed:", error);
  }
});
function updateAuthUI() {
  if (currentUser) {
    loginBtn.style.display = "none";
    signupBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
  } else {
    loginBtn.style.display = "inline-block";
    signupBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
  }
}
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = {
    email: document.getElementById("loginEmail").value,
    password: document.getElementById("loginPassword").value,
  };
  try {
    const { message, user } = await formApiCall("/login", formData);
    currentUser = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
    showToast("Welcome back!", "success");
    authModal.style.display = "none";
    loginForm.reset();
    updateAuthUI();
    loadItems();
  } catch (error) {
    console.error("Login failed:", error);
  }
});
signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = {
    username: document.getElementById("signupUsername").value,
    email: document.getElementById("signupEmail").value,
    password: document.getElementById("signupPassword").value,
  };
  try {
    const { message, user } = await formApiCall("/signup", formData);
    currentUser = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
    showToast("Account created successfully!", "success");
    authModal.style.display = "none";
    signupForm.reset();
    updateAuthUI();
    loadItems();
  } catch (error) {
    console.error("Signup failed:", error);
  }
});
logoutBtn.addEventListener("click", async () => {
  if (!currentUser) return;
  try {
    const { message } = await formApiCall("/logout", {
      email: currentUser.email,
    });
    currentUser = null;
    localStorage.removeItem(STORAGE_KEY);
    showToast("Logged out successfully", "success");
    updateAuthUI();
    loadItems();
  } catch (error) {
    console.error("Logout failed:", error);
  }
});
loginBtn.addEventListener("click", () => {
  authModal.style.display = "block";
  document.getElementById("loginFormDiv").style.display = "block";
  document.getElementById("signupFormDiv").style.display = "none";
});
signupBtn.addEventListener("click", () => {
  authModal.style.display = "block";
  document.getElementById("loginFormDiv").style.display = "none";
  document.getElementById("signupFormDiv").style.display = "block";
});
closeModal.addEventListener("click", () => {
  authModal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === authModal) authModal.style.display = "none";
});

switchToSignup.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("loginFormDiv").style.display = "none";
  document.getElementById("signupFormDiv").style.display = "block";
});

switchToLogin.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("loginFormDiv").style.display = "block";
  document.getElementById("signupFormDiv").style.display = "none";
});

resetBtn.addEventListener("click", async () => {
  const email = prompt("Enter your email for password reset:");
  if (!email) return;

  try {
    const { message } = await formApiCall("/reset", { email });
    showToast("Password reset email sent!", "success");
  } catch (error) {
    console.error("Reset failed:", error);
  }
});
function toggleDarkMode() {
  const currentTheme = document.body.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  document.body.setAttribute("data-theme", newTheme);
  localStorage.setItem(THEME_KEY, newTheme);

  const icon = darkModeToggle.querySelector("i");
  icon.className = newTheme === "dark" ? "fas fa-sun" : "fas fa-moon";

  showToast(
    `${newTheme === "dark" ? "Dark" : "Light"} mode enabled`,
    "success"
  );
}
homeBtn.addEventListener("click", () => showSection("homeSection"));
reportBtn.addEventListener("click", () => showSection("reportSection"));
contactBtn.addEventListener("click", () => showSection("contactSection"));

filterBtn.addEventListener("click", () => {
  loadItems(statusFilter.value, categoryFilter.value);
});

refreshBtn.addEventListener("click", () => {
  statusFilter.value = "";
  categoryFilter.value = "";
  loadItems();
});

darkModeToggle.addEventListener("click", toggleDarkMode);

document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  document.body.setAttribute("data-theme", savedTheme);

  const icon = darkModeToggle.querySelector("i");
  icon.className = savedTheme === "dark" ? "fas fa-sun" : "fas fa-moon";

  updateAuthUI();
  showSection("homeSection");
  loadItems();
  window.addEventListener("resize", () => {
    if (confettiCanvas.style.display === "block") {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
  });
});

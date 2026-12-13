// ALL PAGES: dark / light theme button
const themeButton = document.getElementById("theme-toggle");

function applyTheme(isLight) {
  document.body.classList.toggle("light", isLight);
  themeButton.textContent = isLight ? "Dark mode" : "Light mode";
  themeButton.setAttribute("aria-pressed", String(isLight));
  localStorage.setItem("omorfiTheme", isLight ? "light" : "dark");
}

themeButton.addEventListener("click", function () {
  applyTheme(!document.body.classList.contains("light"));
});

applyTheme(localStorage.getItem("omorfiTheme") === "light");

// MENU PAGE (menu.html): search and order
const menuArea = document.getElementById("menu-area");

if (menuArea) {
  const searchBox = document.getElementById("search");
  const noResults = document.getElementById("no-results");
  const cartList = document.getElementById("cart-list");
  const cartTemplate = document.getElementById("cart-item-template");

  let cart = JSON.parse(localStorage.getItem("omorfiCart")) || [];

  function saveCart() {
    localStorage.setItem("omorfiCart", JSON.stringify(cart));
  }

  function renderCart() {
    cartList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    let total = 0;
    let count = 0;

    cart.forEach(function (item) {
      const li = cartTemplate.content.cloneNode(true);
      const row = li.querySelector("li");
      row.dataset.id = item.id;
      li.querySelector(".cart-name").textContent =
        item.size ? item.name + " (" + item.size + ")" : item.name;
      li.querySelector(".cart-qty").textContent = "x" + item.qty;
      li.querySelector(".cart-price").textContent =
        "€" + (item.price * item.qty).toFixed(2);
      fragment.append(li);

      total += item.price * item.qty;
      count += item.qty;
    });

    cartList.append(fragment);
    document.getElementById("cart-count").textContent = count;
    document.getElementById("cart-total").textContent = "€" + total.toFixed(2);

    const hasItems = cartList.children.length > 0;
    document.getElementById("cart-empty").hidden = hasItems;
    document.getElementById("clear-cart").hidden = !hasItems;
    saveCart();
  }

  menuArea.addEventListener("click", function (e) {
    const button = e.target.closest(".add");
    if (!button) return;

    const name = button.dataset.name;
    const size = button.dataset.size;
    const price = Number(button.dataset.price);
    const id = name + "|" + size;

    const found = cart.find(function (item) { return item.id === id; });
    if (found) {
      found.qty++;
    } else {
      cart.push({ id: id, name: name, size: size, price: price, qty: 1 });
    }
    renderCart();

    button.classList.toggle("added");
    setTimeout(function () { button.classList.toggle("added"); }, 400);
  });

  cartList.addEventListener("click", function (e) {
    if (!e.target.matches(".remove")) return;
    const id = e.target.parentElement.dataset.id;
    const item = cart.find(function (i) { return i.id === id; });
    item.qty--;
    if (item.qty === 0) {
      cart = cart.filter(function (i) { return i.id !== id; });
    }
    renderCart();
  });

  document.getElementById("clear-cart").addEventListener("click", function () {
    cart = [];
    renderCart();
  });

  searchBox.addEventListener("input", function () {
    const query = searchBox.value.trim().toLowerCase();
    const rows = document.querySelectorAll("#menu-area tr");
    let shown = 0;

    rows.forEach(function (row) {
      if (!row.querySelector(".add")) return;

      const text = row.textContent.toLowerCase();
      const match = text.includes(query);
      row.style.display = match ? "" : "none";
      if (match) shown++;
    });
    noResults.hidden = shown > 0;
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== searchBox) {
      e.preventDefault();
      searchBox.focus();
    }
  });
  searchBox.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      searchBox.value = "";
      searchBox.dispatchEvent(new Event("input"));
    }
  });

  renderCart();
}

// RESERVE PAGE (reserve.html): booking form and saved bookings
const form = document.querySelector("#reserve-form");

if (form) {
  const bookingList = document.getElementById("booking-list");
  const bookingTemplate = document.getElementById("booking-template");
  const message = document.getElementById("form-message");

  let bookings = JSON.parse(localStorage.getItem("omorfiBookings")) || [];

  function saveBookings() {
    localStorage.setItem("omorfiBookings", JSON.stringify(bookings));
  }

  function renderBookings() {
    bookingList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    bookings.forEach(function (b) {
      const clone = bookingTemplate.content.cloneNode(true);
      clone.querySelector("li").dataset.id = b.id;
      clone.querySelector(".b-name").textContent = b.name;
      clone.querySelector(".b-details").textContent =
        b.date + " - " + b.guests + " guest(s) - " + b.seat + " - " + b.occasion;
      fragment.append(clone);
    });

    bookingList.append(fragment);
    document.getElementById("booking-empty").hidden = bookings.length > 0;
    saveBookings();
  }

  function showError(input, text) {
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");

    let error = input.nextElementSibling;
    if (!error || !error.classList.contains("error")) {
      error = document.createElement("span");
      error.className = "error";
      input.after(error);
    }
    error.textContent = text;
  }

  function clearError(input) {
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    const error = input.nextElementSibling;
    if (error && error.classList.contains("error")) {
      error.remove();
    }
  }

  form.addEventListener("input", function (e) {
    if (e.target.classList.contains("invalid")) clearError(e.target);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    message.textContent = "";
    message.classList.remove("ok");

    const data = new FormData(form);
    const name = data.get("name").trim();
    const email = data.get("email").trim();
    const guests = Number(data.get("guests"));
    const date = data.get("date");
    const occasion = data.get("occasion");

    form.querySelectorAll(".invalid").forEach(clearError);

    let valid = true;
    const today = new Date().toLocaleDateString("en-CA");

    if (name === "") {
      showError(form.elements["name"], "Please enter your full name.");
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError(form.elements["email"], "Please enter a valid email, like you@example.com.");
      valid = false;
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
      showError(form.elements["guests"], "Guests must be a number from 1 to 20.");
      valid = false;
    }
    if (date === "") {
      showError(form.elements["date"], "Please choose a date.");
      valid = false;
    } else if (date < today) {
      showError(form.elements["date"], "The date cannot be in the past.");
      valid = false;
    }
    if (!occasion) {
      showError(form.elements["occasion"], "Please select an occasion.");
      valid = false;
    }

    if (!valid) {
      message.textContent = "Please fix the highlighted fields.";
      return;
    }

    bookings.push({
      id: Date.now(),
      name: name,
      email: email,
      guests: guests,
      date: date,
      seat: data.get("seat"),
      occasion: occasion,
      cravings: data.getAll("craving"),
      notes: data.get("notes")
    });
    renderBookings();

    form.reset();
    message.textContent = "Thank you " + name + "! Your table is booked for " + date + ".";
    message.classList.add("ok");
  });

  bookingList.addEventListener("click", function (e) {
    if (!e.target.matches(".remove")) return;
    const li = e.target.closest("li");
    const id = Number(li.dataset.id);
    bookings = bookings.filter(function (b) { return b.id !== id; });
    renderBookings();
  });

  renderBookings();
}

const products = [
  { id: 1, name: "كرواسون زبدة", category: "pastry", price: 35, description: "طبقات زبدية مقرمشة وحشوة هشة.", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=85" },
  { id: 2, name: "خبز حبوب كامل", category: "bread", price: 25, description: "خبز بلدي غني بالألياف وصنع يومي.", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=85" },
  { id: 3, name: "كيك شوكولاتة", category: "sweets", price: 280, description: "كيك غني بالشوكولاتة ولمسات الكاكاو.", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=85" },
  { id: 4, name: "خبز باغيت", category: "bread", price: 30, description: "قشرة مقرمشة ولبّة طازجة خفيفة.", image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=800&q=85" },
  { id: 5, name: "دانش بالتوت", category: "pastry", price: 45, description: "عجينة زبدية بحشوة التوت الطازجة.", image: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=800&q=85" },
  { id: 6, name: "لفائف القرفة", category: "sweets", price: 40, description: "لفائف طرية بنكهة القرفة السخية.", image: "https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=85" }
];

let cart = [];

const productsGrid = document.getElementById("productsGrid");
const cartDrawer = document.querySelector(".cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartItems = document.getElementById("cartItems");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.getElementById("cartTotal");

function renderProducts(category = "all") {
  productsGrid.innerHTML = products
    .filter(product => category === "all" || product.category === category)
    .map(product => `
      <article class="product-card">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        <div class="product-info">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="product-bottom">
            <span class="price">${product.price} ج.م</span>
            <button class="add-button" type="button" data-id="${product.id}" aria-label="إضافة ${product.name} للسلة">+</button>
          </div>
        </div>
      </article>
    `).join("");
}

function renderCart() {
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = quantity;
  cartTotal.textContent = `${total} ج.م`;

  if (!cart.length) {
    cartItems.innerHTML = `<p class="empty-cart">سلتك فارغة حاليًا</p>`;
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div>
        <h4>${item.name}</h4>
        <strong>${item.price * item.quantity} ج.م</strong>
        <div class="quantity">
          <button type="button" data-action="decrease" data-id="${item.id}" aria-label="تقليل الكمية">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${item.id}" aria-label="زيادة الكمية">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-action="remove" data-id="${item.id}" aria-label="حذف ${item.name}">حذف</button>
    </div>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartBackdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartBackdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

productsGrid.addEventListener("click", event => {
  const button = event.target.closest(".add-button");
  if (!button) return;
  const product = products.find(item => item.id === Number(button.dataset.id));
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  renderCart();
  openCart();
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = cart.find(product => product.id === id);
  if (!item) return;
  if (button.dataset.action === "increase") item.quantity += 1;
  if (button.dataset.action === "decrease") item.quantity -= 1;
  if (button.dataset.action === "remove" || item.quantity <= 0) cart = cart.filter(product => product.id !== id);
  renderCart();
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderProducts(button.dataset.category);
  });
});

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".close-cart").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.querySelector(".menu-toggle").addEventListener("click", event => {
  const links = document.querySelector(".nav-links");
  links.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", links.classList.contains("open"));
});

document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
  document.querySelector(".nav-links").classList.remove("open");
}));

function goToOrder() {
  closeCart();
  document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
}

document.querySelector(".checkout-button").addEventListener("click", goToOrder);

document.getElementById("orderForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.length) {
    alert("أضف منتجات إلى السلة أولاً.");
    openCart();
    return;
  }

  const data = new FormData(event.currentTarget);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const items = cart.map(item => `• ${item.name} × ${item.quantity} = ${item.price * item.quantity} ج.م`).join("\n");
  const message = `مرحبًا Bakery House 👋\n\nأرغب في تقديم طلب:\n\n${items}\n\nالإجمالي: ${total} ج.م\n\nالاسم: ${data.get("name")}\nالهاتف: ${data.get("phone")}\nالمنطقة: ${data.get("area")}\nالعنوان: ${data.get("address")}\nالملاحظات: ${data.get("notes") || "لا توجد"}`;
  window.open(`https://wa.me/201021112029?text=${encodeURIComponent(message)}`, "_blank");
});

renderProducts();
renderCart();

const defaultProducts = [
  { id: 1, name: "كرواسون زبدة", category: "pastry", price: 35 },
  { id: 2, name: "خبز حبوب كامل", category: "bread", price: 25 },
  { id: 3, name: "كيك شوكولاتة", category: "sweets", price: 280 },
  { id: 4, name: "خبز باغيت", category: "bread", price: 30 },
  { id: 5, name: "دانش بالتوت", category: "pastry", price: 45 },
  { id: 6, name: "لفائف القرفة", category: "sweets", price: 40 }
];

const ordersKey = "bakeryHouseOrders";
const productsKey = "bakeryHouseProducts";
let orders = JSON.parse(localStorage.getItem(ordersKey) || "[]");
let products = JSON.parse(localStorage.getItem(productsKey) || "null") || defaultProducts;
let editingProductId = null;

function saveProducts() {
  localStorage.setItem(productsKey, JSON.stringify(products));
}

function saveOrders() {
  localStorage.setItem(ordersKey, JSON.stringify(orders));
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderOrders() {
  const body = document.getElementById("ordersBody");

  if (!orders.length) {
    body.innerHTML = `<tr><td colspan="6">لا توجد طلبات حتى الآن</td></tr>`;
  } else {
    body.innerHTML = orders.map((order, index) => `
      <tr>
        <td>#${index + 1}</td>
        <td>${escapeHtml(order.name)}</td>
        <td dir="ltr">${escapeHtml(order.phone)}</td>
        <td>${escapeHtml(order.area)}</td>
        <td>${escapeHtml(order.total)} ج.م</td>
        <td>
          <select class="status-select" data-index="${index}" aria-label="حالة الطلب رقم ${index + 1}">
            ${["جديد", "قيد التحضير", "قيد التوصيل", "مكتمل", "ملغي"].map(status => `<option ${order.status === status ? "selected" : ""}>${status}</option>`).join("")}
          </select>
          <button type="button" class="reset-data order-details-toggle" data-index="${index}" aria-expanded="false">عرض الطلب</button>
        </td>
      </tr>`).join("");
  }

  const completed = orders.filter(order => order.status === "مكتمل").length;
  const pending = orders.filter(order => order.status && order.status !== "مكتمل" && order.status !== "ملغي").length;
  const sales = orders.filter(order => order.status === "مكتمل").reduce((sum, order) => sum + Number(order.total || 0), 0);
  document.getElementById("orderCount").textContent = orders.length;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("salesTotal").textContent = `${sales} ج.م`;
}

function renderOrderDetails(order, index) {
  const items = Array.isArray(order.items) ? order.items : [];
  const itemsContent = items.length
    ? `<ul>${items.map(item => `
        <li>${escapeHtml(item.name)} — الكمية: ${escapeHtml(item.quantity)} — السعر: ${escapeHtml(item.price)} ج.م</li>
      `).join("")}</ul>`
    : `<p>لا تتوفر تفاصيل المنتجات لهذا الطلب.</p>`;

  return `
    <tr class="order-details-row">
      <td colspan="6">
        <div class="order-details-content">
          <strong>تفاصيل الطلب #${index + 1}</strong>
          ${itemsContent}
          <p><strong>العنوان:</strong> ${escapeHtml(order.address || "غير محدد")}</p>
          <p><strong>ملاحظات:</strong> ${escapeHtml(order.notes || "لا توجد")}</p>
          <p><strong>الإجمالي:</strong> ${escapeHtml(order.total)} ج.م</p>
        </div>
      </td>
    </tr>`;
}

function renderProducts() {
  const body = document.getElementById("productsBody");
  body.innerHTML = products.length ? products.map(product => `
    <tr>
      <td>${escapeHtml(product.name)}</td>
      <td>${escapeHtml(product.category)}</td>
      <td>${escapeHtml(product.price)} ج.م</td>
      <td>
        <button type="button" class="save-product" data-edit="${escapeHtml(product.id)}">تعديل</button>
        <button type="button" class="reset-data" data-remove="${escapeHtml(product.id)}">حذف</button>
      </td>
    </tr>`).join("") : `<tr><td colspan="4">لا توجد منتجات</td></tr>`;
}

const productForm = document.getElementById("productForm");
const submitButton = productForm.querySelector('button[type="submit"]');
const cancelEditButton = document.createElement("button");
cancelEditButton.type = "button";
cancelEditButton.className = "reset-data";
cancelEditButton.textContent = "إلغاء التعديل";
cancelEditButton.hidden = true;
submitButton.insertAdjacentElement("afterend", cancelEditButton);

function finishEditing() {
  editingProductId = null;
  productForm.reset();
  submitButton.textContent = "حفظ";
  cancelEditButton.hidden = true;
}

document.getElementById("ordersBody").addEventListener("change", event => {
  if (!event.target.matches(".status-select")) return;
  const index = Number(event.target.dataset.index);
  orders[index].status = event.target.value;
  saveOrders();
  renderOrders();
});

document.getElementById("ordersBody").addEventListener("click", event => {
  const button = event.target.closest(".order-details-toggle");
  if (!button) return;

  const index = Number(button.dataset.index);
  const currentRow = button.closest("tr");
  const detailsRow = currentRow.nextElementSibling;
  if (detailsRow?.classList.contains("order-details-row")) {
    detailsRow.remove();
    button.setAttribute("aria-expanded", "false");
    button.textContent = "عرض الطلب";
    return;
  }

  currentRow.insertAdjacentHTML("afterend", renderOrderDetails(orders[index], index));
  button.setAttribute("aria-expanded", "true");
  button.textContent = "إخفاء الطلب";
});

document.getElementById("clearOrders").addEventListener("click", () => {
  if (confirm("هل تريد مسح جميع الطلبات؟")) {
    orders = [];
    saveOrders();
    renderOrders();
  }
});

productForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(productForm);
  const productData = {
    name: String(data.get("name")).trim(),
    price: Number(data.get("price")),
    category: String(data.get("category")).trim(),
    image: String(data.get("image") || "").trim()
  };

  if (editingProductId !== null) {
    const index = products.findIndex(product => String(product.id) === String(editingProductId));
    if (index !== -1) {
      productData.id = products[index].id;
      productData.image = productData.image || products[index].image || "";
      products[index] = { ...products[index], ...productData };
    }
  } else {
    productData.id = Date.now();
    products.push(productData);
  }

  saveProducts();
  finishEditing();
  renderProducts();
});

cancelEditButton.addEventListener("click", finishEditing);

document.getElementById("productsBody").addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  if (editButton) {
    const product = products.find(item => String(item.id) === editButton.dataset.edit);
    if (!product) return;

    editingProductId = product.id;
    productForm.elements.name.value = product.name || "";
    productForm.elements.price.value = product.price ?? "";
    productForm.elements.category.value = product.category || "";
    productForm.elements.image.value = product.image || "";
    submitButton.textContent = "تحديث المنتج";
    cancelEditButton.hidden = false;
    productForm.scrollIntoView({ behavior: "smooth", block: "center" });
    productForm.elements.name.focus();
    return;
  }

  const removeButton = event.target.closest("[data-remove]");
  if (!removeButton) return;
  products = products.filter(product => String(product.id) !== removeButton.dataset.remove);
  if (String(editingProductId) === removeButton.dataset.remove) finishEditing();
  saveProducts();
  renderProducts();
});

renderOrders();
renderProducts();

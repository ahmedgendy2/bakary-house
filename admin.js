const defaultProducts = [
  {id:1,name:"كرواسون زبدة",category:"pastry",price:35},
  {id:2,name:"خبز حبوب كامل",category:"bread",price:25},
  {id:3,name:"كيك شوكولاتة",category:"sweets",price:280},
  {id:4,name:"خبز باغيت",category:"bread",price:30},
  {id:5,name:"دانش بالتوت",category:"pastry",price:45},
  {id:6,name:"لفائف القرفة",category:"sweets",price:40}
];

const ordersKey = "bakeryHouseOrders";
const productsKey = "bakeryHouseProducts";
let orders = JSON.parse(localStorage.getItem(ordersKey) || "[]");
let products = JSON.parse(localStorage.getItem(productsKey) || "null") || defaultProducts;

function saveProducts(){localStorage.setItem(productsKey,JSON.stringify(products));}
function saveOrders(){localStorage.setItem(ordersKey,JSON.stringify(orders));}

function renderOrders(){
  const body=document.getElementById("ordersBody");
  if(!orders.length){body.innerHTML=`<tr><td colspan="6">لا توجد طلبات حتى الآن</td></tr>`;}
  else{body.innerHTML=orders.map((order,index)=>`
    <tr>
      <td>#${index+1}</td><td>${order.name}</td><td dir="ltr">${order.phone}</td><td>${order.area}</td>
      <td>${order.total} ج.م</td>
      <td><select class="status-select" data-index="${index}">
        ${["جديد","قيد التحضير","قيد التوصيل","مكتمل","ملغي"].map(status=>`<option ${order.status===status?"selected":""}>${status}</option>`).join("")}
      </select></td>
    </tr>`).join("");}

  const completed=orders.filter(order=>order.status==="مكتمل").length;
  const pending=orders.filter(order=>order.status&&order.status!=="مكتمل"&&order.status!=="ملغي").length;
  const sales=orders.filter(order=>order.status==="مكتمل").reduce((sum,order)=>sum+Number(order.total||0),0);
  document.getElementById("orderCount").textContent=orders.length;
  document.getElementById("pendingCount").textContent=pending;
  document.getElementById("completedCount").textContent=completed;
  document.getElementById("salesTotal").textContent=`${sales} ج.م`;
}

function renderProducts(){
  document.getElementById("productsBody").innerHTML=products.map(product=>`
    <tr><td>${product.name}</td><td>${product.category}</td><td>${product.price} ج.م</td>
    <td><button type="button" class="reset-data" data-remove="${product.id}">حذف</button></td></tr>`).join("");
}

document.getElementById("ordersBody").addEventListener("change",event=>{
  if(!event.target.matches(".status-select"))return;
  const index=Number(event.target.dataset.index);
  orders[index].status=event.target.value;
  saveOrders();renderOrders();
});

document.getElementById("clearOrders").addEventListener("click",()=>{
  if(confirm("هل تريد مسح جميع الطلبات؟")){orders=[];saveOrders();renderOrders();}
});

document.getElementById("productForm").addEventListener("submit",event=>{
  event.preventDefault();const data=new FormData(event.currentTarget);
  products.push({id:Date.now(),name:data.get("name"),price:Number(data.get("price")),category:data.get("category"),image:data.get("image")||"https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=85"});
  saveProducts();event.currentTarget.reset();renderProducts();
});

document.getElementById("productsBody").addEventListener("click",event=>{
  const button=event.target.closest("[data-remove]");if(!button)return;
  products=products.filter(product=>product.id!==Number(button.dataset.remove));saveProducts();renderProducts();
});

renderOrders();renderProducts();

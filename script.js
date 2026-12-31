const dishes = [
  {id:1,name:"Margherita Pizza",category:"Pizza",price:329,rating:"4.9",tag:"BESTSELLER",description:"Classic tomato, creamy mozzarella, fresh basil.",image:"https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=800&q=85"},
  {id:2,name:"Smoky House Burger",category:"Burgers",price:249,rating:"4.8",tag:"CHEF'S PICK",description:"Juicy grilled patty, cheddar, lettuce and house sauce.",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=85"},
  {id:3,name:"Creamy Alfredo Pasta",category:"Asian",price:289,rating:"4.9",tag:"POPULAR",description:"Silky parmesan sauce, herbs and perfectly cooked pasta.",image:"https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=85"},
  {id:4,name:"Crispy Veggie Sushi",category:"Asian",price:359,rating:"4.7",tag:"FRESH FAVOURITE",description:"Avocado, cucumber and crisp vegetables in sushi rice.",image:"https://www.easydinnerecipe.com/wp-content/uploads/2024/12/5-13.png"},
  {id:5,name:"Loaded Cheese Fries",category:"Burgers",price:179,rating:"4.8",tag:"GREAT TO SHARE",description:"Golden fries topped with melted cheese and herbs.",image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=85"},
  {id:6,name:"Peppermint Chocolate Mousse Cake",category:"Desserts",price:399,rating:"5.0",tag:"SWEET TOOTH",description:"Rich chocolate layers with a soft fudge centre.",image:"https://empirerecipes.com/wp-content/uploads/2025/12/Image_x1-232.png"}
];

let cart = [];
let activeCategory = "All";
const foodGrid = document.getElementById("foodGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");

function money(value){ return "₹" + value.toLocaleString("en-IN"); }
function renderDishes(){
  const term = document.getElementById("searchInput").value.trim().toLowerCase();
  const filtered = dishes.filter(d => (activeCategory === "All" || d.category === activeCategory) &&
    (d.name.toLowerCase().includes(term) || d.description.toLowerCase().includes(term)));
  foodGrid.innerHTML = filtered.map(d => `
    <article class="food-card">
      <div class="food-image-wrap">
      <img class="food-image" src="${d.image}" alt="${d.name}" loading="lazy"><span class="food-tag">${d.tag}</span></div>
      <div class="food-info"><div class="food-topline"><h3 class="food-title">${d.name}</h3><span class="food-rating">★ ${d.rating}</span></div>
      <p class="food-description">${d.description}</p><div class="food-bottom"><span class="food-price">${money(d.price)}</span><button class="add-button" data-add="${d.id}">＋ Add to cart</button></div></div>
    </article>`).join("");
  document.getElementById("emptyState").hidden = filtered.length !== 0;
}
function showToast(message){
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer = setTimeout(()=>toast.classList.remove("show"),2200);
}
function addToCart(id){
  const item = cart.find(x=>x.id===id);
  if(item) item.qty++; else cart.push({...dishes.find(d=>d.id===id),qty:1});
  renderCart(); showToast("Added to your cart — nice choice!");
}
function changeQty(id,amount){
  const item=cart.find(x=>x.id===id); 
  if(!item)
     return;
  item.qty+=amount; 
  if(item.qty<=0)
     cart=cart.filter(x=>x.id!==id);
  renderCart();
}
function renderCart(){
  const count=cart.reduce((sum,x)=>sum+x.qty,0);
  const subtotal=cart.reduce((sum,x)=>sum+x.price*x.qty,0);
  const delivery=count ? (subtotal>=499?0:40) : 40;
  document.getElementById("cartCount").textContent=count;
  document.getElementById("drawerCount").textContent=`(${count})`;
  document.getElementById("cartSubtotal").textContent=money(subtotal);
  document.getElementById("deliveryFee").textContent=delivery===0?"FREE":money(delivery);
  document.getElementById("cartTotal").textContent=money(subtotal+delivery);
  document.getElementById("cartItems").innerHTML=cart.length ? cart.map(x=>`
    <div class="cart-item"><img src="${x.image}" alt="${x.name}"><div><h4>${x.name}</h4><small>${money(x.price)} each</small>
    <div class="quantity"><button data-qty="${x.id}" data-change="-1" aria-label="Decrease quantity">−</button>
    <span>${x.qty}</span><button data-qty="${x.id}" data-change="1" aria-label="Increase quantity">+</button>
    </div></div>
    <span class="cart-item-price">${money(x.price*x.qty)}</span></div>`).join("") :
    `<div class="cart-empty"><span>🛍️</span><h3>Your cart is waiting</h3><p>Add something delicious from our menu.
    </p></div>`;
}
function openCart(){
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden","false");
}
function closeCart(){
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden","true");
}

foodGrid.addEventListener("click",e=>{const button=e.target.closest("[data-add]");
  if(button)
    addToCart(Number(button.dataset.add));
  });
document.getElementById("cartItems").addEventListener("click",e=>{const button=e.target.closest("[data-qty]");
  if(button)changeQty(Number(button.dataset.qty),Number(button.dataset.change));
});
document.querySelectorAll(".category-chip").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".category-chip").forEach(x=>x.classList.remove("selected"));
  button.classList.add("selected");activeCategory=button.dataset.category;renderDishes();
}));
document.getElementById("searchInput").addEventListener("input",renderDishes);
document.getElementById("cartOpen").addEventListener("click",openCart);
document.getElementById("cartClose").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart();});
document.getElementById("checkoutButton").addEventListener("click",()=>{
  if(!cart.length){showToast("Your cart is empty. Add a dish first!");return;}
  showToast("Demo checkout — connect a payment service to accept orders.");
});
document.getElementById("copyCoupon").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText("FIRSTBITE20");showToast("Coupon code copied!");}
  catch{showToast("Your code: FIRSTBITE20");}
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(link=>link.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));

renderDishes();
renderCart();

/* Simple front-end cart + liked manager */
const productGrid = document.getElementById('product-grid');
const cartBtn = document.getElementById('cart-btn');
const likedBtn = document.getElementById('liked-btn');
const cartCountEl = document.getElementById('cart-count');
const likedCountEl = document.getElementById('liked-count');
const cartPanel = document.getElementById('cart-panel');
const likedPanel = document.getElementById('liked-panel');
const cartItemsEl = document.getElementById('cart-items');
const likedItemsEl = document.getElementById('liked-items');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout');
const toast = document.getElementById('toast');

let cart = {};      // cart[id] = {id,title,price,img,qty}
let liked = {};     // liked[id] = {id,title,price,img}

function showToast(text){
  toast.textContent = text;
  toast.style.opacity = 1;
  setTimeout(()=>toast.style.opacity = 0, 1400);
}

/* open/close panels */
cartBtn.addEventListener('click', ()=> {
  cartPanel.classList.toggle('open');
  likedPanel.classList.remove('open');
  renderCart();
});
likedBtn.addEventListener('click', ()=> {
  likedPanel.classList.toggle('open');
  cartPanel.classList.remove('open');
  renderLiked();
});
document.querySelectorAll('.close-panel').forEach(b=>{
  b.addEventListener('click', ()=> {
    document.getElementById(b.dataset.target).classList.remove('open');
  });
});

/* handle card actions */
productGrid.addEventListener('click', e => {
  const likeBtn = e.target.closest('button.like');
  const addBtn  = e.target.closest('button.add');
  const cardEl  = e.target.closest('.card');
  if(likeBtn && cardEl){
    toggleLike(cardEl);
    return;
  }
  if(addBtn && cardEl){
    addToCart(cardEl);
    return;
  }
});

/* toggle like */
function toggleLike(card){
  const id = card.dataset.id;
  if(liked[id]){
    delete liked[id];
    // update card style
    const btn = card.querySelector('button.like');
    if(btn) btn.classList.remove('liked');
    showToast('Removed from liked');
  } else {
    liked[id] = {
      id,
      title: card.dataset.title,
      price: Number(card.dataset.price),
      img: card.dataset.img
    };
    const btn = card.querySelector('button.like');
    if(btn) btn.classList.add('liked');
    showToast('Added to liked');
  }
  updateBadges();
  renderLiked();
}

/* add to cart */
function addToCart(card){
  const id = card.dataset.id;
  if(cart[id]){
    cart[id].qty += 1;
  } else {
    cart[id] = {
      id,
      title: card.dataset.title,
      price: Number(card.dataset.price),
      img: card.dataset.img,
      qty: 1
    };
  }
  updateBadges();
  renderCart();
  showToast('Added to cart');
}

/* update badges */
function updateBadges(){
  const cartCount = Object.values(cart).reduce((s,i)=>s+i.qty,0);
  const likedCount = Object.keys(liked).length;
  cartCountEl.textContent = cartCount;
  likedCountEl.textContent = likedCount;
}

/* render cart panel */
function renderCart(){
  cartItemsEl.innerHTML = '';
  const items = Object.values(cart);
  if(items.length === 0){
    cartItemsEl.innerHTML = '<p style="color:#666">Your cart is empty.</p>';
    cartTotalEl.textContent = '₹0';
    return;
  }
  let total = 0;
  items.forEach(item=>{
    total += item.price * item.qty;
    const node = document.createElement('div');
    node.className = 'panel-item';
    node.innerHTML = `
      <img src="${item.img}" alt="${item.title}">
      <div class="meta">
        <h4>${item.title}</h4>
        <p>₹${item.price} × ${item.qty}</p>
        <div class="qty-control">
          <button class="dec" data-id="${item.id}">−</button>
          <span>${item.qty}</span>
          <button class="inc" data-id="${item.id}">+</button>
          <button class="remove" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `;
    cartItemsEl.appendChild(node);
  });
  cartTotalEl.textContent = `₹${total}`;
  // attach handlers
  cartItemsEl.querySelectorAll('.inc').forEach(b => {
    b.addEventListener('click', e=>{
      const id = e.target.dataset.id;
      cart[id].qty++;
      updateBadges();
      renderCart();
    });
  });
  cartItemsEl.querySelectorAll('.dec').forEach(b => {
    b.addEventListener('click', e=>{
      const id = e.target.dataset.id;
      cart[id].qty--;
      if(cart[id].qty <= 0) delete cart[id];
      updateBadges();
      renderCart();
    });
  });
  cartItemsEl.querySelectorAll('.remove').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.target.dataset.id;
      delete cart[id];
      updateBadges();
      renderCart();
    });
  });
}

/* render liked panel */
function renderLiked(){
  likedItemsEl.innerHTML = '';
  const items = Object.values(liked);
  if(items.length === 0){
    likedItemsEl.innerHTML = '<p style="color:#666">No items liked yet.</p>';
    return;
  }
  items.forEach(item=>{
    const node = document.createElement('div');
    node.className = 'panel-item';
    node.innerHTML = `
      <img src="${item.img}" alt="${item.title}">
      <div class="meta">
        <h4>${item.title}</h4>
        <p>₹${item.price}</p>
        <div style="margin-top:6px">
          <button class="add-like" data-id="${item.id}">Add to Cart</button>
          <button class="remove-like" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `;
    likedItemsEl.appendChild(node);
  });

  likedItemsEl.querySelectorAll('.add-like').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.target.dataset.id;
      const card = document.querySelector(`.card[data-id="${id}"]`);
      if(card) addToCart(card);
    });
  });
  likedItemsEl.querySelectorAll('.remove-like').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = e.target.dataset.id;
      delete liked[id];
      updateBadges();
      renderLiked();
    });
  });
}

/* checkout */
checkoutBtn.addEventListener('click', ()=>{
  if(Object.keys(cart).length === 0){
    showToast('Cart is empty');
    return;
  }
  showToast('Checkout simulated — thank you!');
  cart = {};
  updateBadges();
  renderCart();
});

/* initialize: update badges */
updateBadges();
// ----- FILTERING BY GENRE -----
const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.card');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    // remove active from all buttons
    filterButtons.forEach(b => b.classList.remove('active'));
    // add active to clicked button
    btn.classList.add('active');

    const genre = btn.dataset.genre;

    cards.forEach(card => {
      // each card has data-genre too
      if (genre === 'all' || card.dataset.genre === genre) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
  // ----- SEARCH FUNCTIONALITY -----
const searchInput = document.getElementById('searchInput');

searchInput.addEventListener('keyup', () => {
  const searchTerm = searchInput.value.toLowerCase();
  cards.forEach(card => {
    const title = card.dataset.title.toLowerCase();
    const author = (card.dataset.author || '').toLowerCase();

    if (title.includes(searchTerm) || author.includes(searchTerm)) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
});


});


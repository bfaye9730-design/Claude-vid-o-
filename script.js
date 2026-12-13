// ---------- Illustrations SVG des articles ----------
const SHAPES = {
  tshirt: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M35 12 20 18 6 34l12 10 8-7v51h48V37l8 7 12-10-14-16-15-6c-2 6-8 10-15 10s-13-4-15-10z"/><path fill="rgba(0,0,0,.12)" d="M35 12c2 6 8 10 15 10s13-4 15-10l-4-1c-2 4-6 7-11 7s-9-3-11-7z"/></svg>`,
  sweat: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M36 10 20 15 10 30 4 80l12 2 8-38v46h52V44l8 38 12-2-6-50-10-15-16-5c-3 5-8 8-14 8s-11-3-14-8z"/><rect x="24" y="84" width="52" height="6" fill="rgba(0,0,0,.15)"/><rect x="4" y="76" width="12" height="5" fill="rgba(0,0,0,.15)"/><rect x="84" y="76" width="12" height="5" fill="rgba(0,0,0,.15)"/></svg>`,
  jacket: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M34 8 18 14 8 30 3 84h13l7-40v48h54V44l7 40h13l-5-54-10-16-16-6-16 22z"/><path fill="rgba(0,0,0,.18)" d="M34 8l16 22 16-22 4 2-10 26-10-6-10 6-10-26z"/><line x1="50" y1="30" x2="50" y2="92" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><circle cx="46" cy="46" r="1.8" fill="rgba(0,0,0,.35)"/><circle cx="46" cy="60" r="1.8" fill="rgba(0,0,0,.35)"/><circle cx="46" cy="74" r="1.8" fill="rgba(0,0,0,.35)"/></svg>`,
  dress: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M38 6h6l2 8c2 3 6 3 8 0l2-8h6l2 18-4 14 22 52c-24 6-40 6-64 0l22-52-4-14z"/><path fill="rgba(0,0,0,.15)" d="M36 38h28l-1 4H37z"/></svg>`,
  pants: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M28 6h44l6 88H58L50 32l-8 62H22z"/><rect x="28" y="6" width="44" height="7" fill="rgba(0,0,0,.18)"/><path stroke="rgba(0,0,0,.2)" stroke-width="1.2" fill="none" d="M36 13c0 6-2 10-6 12M64 13c0 6 2 10 6 12"/></svg>`,
  skirt: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M32 14h36l14 70c-22 6-42 6-64 0z"/><rect x="32" y="14" width="36" height="8" fill="rgba(0,0,0,.18)"/><path stroke="rgba(0,0,0,.15)" stroke-width="1.2" d="M42 22 36 88M50 22v68M58 22l6 66"/></svg>`,
  bag: (c) => `<svg viewBox="0 0 100 100"><path fill="none" stroke="${c}" stroke-width="5" d="M34 38V28a16 16 0 0 1 32 0v10"/><path fill="${c}" d="M18 36h64l-6 54H24z"/><rect x="18" y="36" width="64" height="8" fill="rgba(0,0,0,.15)"/></svg>`,
  cap: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M14 62c0-24 16-38 36-38s36 14 36 38z"/><path fill="rgba(0,0,0,.2)" d="M6 62h70c10 0 18 4 18 8H6z"/><circle cx="50" cy="24" r="3" fill="rgba(0,0,0,.25)"/><path stroke="rgba(0,0,0,.15)" stroke-width="1.2" fill="none" d="M50 24v38M32 30c-4 10-5 20-5 32M68 30c4 10 5 20 5 32"/></svg>`,
  scarf: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M24 14c16-6 36-6 52 0v16c-16-6-36-6-52 0z"/><path fill="${c}" d="M56 26h16l4 62H58z"/><path stroke="rgba(0,0,0,.2)" stroke-width="2" d="M60 88v6M64 88v6M68 88v6M72 88v6"/><path stroke="rgba(0,0,0,.12)" stroke-width="3" d="M57 44h17M58 62h17"/></svg>`,
  shoes: (c) => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M8 52c0-8 4-14 10-14 6 8 14 10 22 8l10 6 34 8c8 2 10 8 10 12H8z"/><rect x="8" y="72" width="86" height="8" rx="3" fill="rgba(0,0,0,.25)"/><path stroke="rgba(255,255,255,.6)" stroke-width="2" d="M30 46l6 6M36 44l6 6M42 46l6 6"/></svg>`,
};

// ---------- Catalogue ----------
const PRODUCTS = [
  { id: 1, name: "T-shirt Essentiel coton bio", cat: "femme", shape: "tshirt", price: 25, colors: ["#f2ede4", "#1d1b19", "#c8775a"], bg: "#ece4d7", sizes: ["XS", "S", "M", "L", "XL"], pop: 9, isNew: false, desc: "Un basique en coton biologique 180 g/m², coupe droite et col rond renforcé." },
  { id: 2, name: "Robe Lin Méditerranée", cat: "femme", shape: "dress", price: 79, old: 99, colors: ["#c8775a", "#9aab95"], bg: "#f1ddd2", sizes: ["XS", "S", "M", "L"], pop: 10, isNew: true, desc: "Robe midi en lin lavé, bretelles fines et taille marquée. Légère et respirante." },
  { id: 3, name: "Pull Col Rond Mérinos", cat: "femme", shape: "sweat", price: 89, colors: ["#d9c7b0", "#5b6b5a"], bg: "#e8e0d2", sizes: ["XS", "S", "M", "L", "XL"], pop: 8, isNew: true, desc: "Laine mérinos extra-fine, douce et non irritante. Idéal pour la mi-saison." },
  { id: 4, name: "Jupe Plissée Satinée", cat: "femme", shape: "skirt", price: 59, colors: ["#7b4b6a", "#1d1b19"], bg: "#eadde4", sizes: ["XS", "S", "M", "L"], pop: 6, isNew: false, desc: "Jupe midi plissée au tombé fluide, ceinture élastiquée confortable." },
  { id: 5, name: "Chemise Oxford", cat: "homme", shape: "jacket", price: 55, colors: ["#a9c0d6", "#f2ede4"], bg: "#e1e8ee", sizes: ["S", "M", "L", "XL", "XXL"], pop: 8, isNew: false, desc: "Chemise en coton Oxford, col boutonné et coupe ajustée. Un classique." },
  { id: 6, name: "Sweat à Capuche Brossé", cat: "homme", shape: "sweat", price: 69, old: 85, colors: ["#5b6b5a", "#8a8580"], bg: "#dfe4dc", sizes: ["S", "M", "L", "XL", "XXL"], pop: 9, isNew: false, desc: "Molleton gratté intérieur, très doux et chaud. Poche kangourou." },
  { id: 7, name: "Chino Slim Fit", cat: "homme", shape: "pants", price: 65, colors: ["#c9b08a", "#2f3a4a"], bg: "#ece4d3", sizes: ["38", "40", "42", "44", "46"], pop: 7, isNew: false, desc: "Pantalon chino en twill de coton stretch, coupe slim et taille mi-haute." },
  { id: 8, name: "Veste Workwear Canvas", cat: "homme", shape: "jacket", price: 129, colors: ["#8a5a3b", "#2f3a4a"], bg: "#eadfd4", sizes: ["S", "M", "L", "XL"], pop: 7, isNew: true, desc: "Veste en toile de coton épaisse, quatre poches plaquées et boutons métal." },
  { id: 9, name: "T-shirt Graphique Soleil", cat: "homme", shape: "tshirt", price: 29, old: 35, colors: ["#e0b45a", "#f2ede4"], bg: "#f3e8cf", sizes: ["S", "M", "L", "XL"], pop: 5, isNew: false, desc: "T-shirt en coton bio avec impression à base d'eau. Coupe régulière." },
  { id: 10, name: "Tote Bag Cuir Végétal", cat: "accessoires", shape: "bag", price: 95, colors: ["#8a5a3b", "#1d1b19"], bg: "#eadfd4", sizes: ["Unique"], pop: 8, isNew: true, desc: "Grand sac cabas en cuir tanné végétal, poche intérieure zippée." },
  { id: 11, name: "Casquette Brodée", cat: "accessoires", shape: "cap", price: 25, colors: ["#2f3a4a", "#9aab95"], bg: "#e1e5ea", sizes: ["Unique"], pop: 6, isNew: false, desc: "Casquette 6 panneaux en coton, broderie ton sur ton, réglable." },
  { id: 12, name: "Écharpe Laine & Cachemire", cat: "accessoires", shape: "scarf", price: 49, old: 65, colors: ["#b5562f", "#d9c7b0"], bg: "#f0dfd5", sizes: ["Unique"], pop: 7, isNew: false, desc: "Écharpe tissée en laine et cachemire, finitions franges. Ultra douce." },
  { id: 13, name: "Baskets Cuir Blanc", cat: "accessoires", shape: "shoes", price: 110, colors: ["#f5f2ec", "#1d1b19"], bg: "#e6e2da", sizes: ["38", "39", "40", "41", "42", "43", "44"], pop: 10, isNew: true, desc: "Sneakers minimalistes en cuir pleine fleur, semelle cousue." },
  { id: 14, name: "Pantalon Large Fluide", cat: "femme", shape: "pants", price: 69, old: 79, colors: ["#1d1b19", "#d9c7b0"], bg: "#e4dfd8", sizes: ["34", "36", "38", "40", "42"], pop: 7, isNew: false, desc: "Pantalon taille haute, jambe large et tombé fluide. Plis marqués." },
];

// ---------- Utilitaires ----------
const $ = (s) => document.querySelector(s);
const euro = (n) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const FREE_SHIP = 60;
const SHIP_COST = 4.9;

function priceHTML(p) {
  return p.old ? `<span class="sale">${euro(p.price)}</span><s>${euro(p.old)}</s>` : euro(p.price);
}

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("is-show"), 2200);
}

// ---------- Boutique ----------
const state = { cat: "tous", q: "", sort: "pop" };

function filtered() {
  let list = PRODUCTS.filter((p) => {
    if (state.cat === "soldes" && !p.old) return false;
    if (!["tous", "soldes"].includes(state.cat) && p.cat !== state.cat) return false;
    if (state.q && !(p.name + " " + p.cat).toLowerCase().includes(state.q)) return false;
    return true;
  });
  const sorters = {
    pop: (a, b) => b.pop - a.pop,
    asc: (a, b) => a.price - b.price,
    desc: (a, b) => b.price - a.price,
    new: (a, b) => b.isNew - a.isNew || b.pop - a.pop,
  };
  return list.sort(sorters[state.sort]);
}

function renderGrid() {
  const list = filtered();
  $("#grid").innerHTML = list
    .map((p) => {
      const tag = p.old
        ? `<span class="card__tag card__tag--sale">-${Math.round((1 - p.price / p.old) * 100)} %</span>`
        : p.isNew ? `<span class="card__tag">Nouveau</span>` : "";
      return `
      <article class="card" data-id="${p.id}" tabindex="0">
        <div class="card__img" style="background:${p.bg}">
          ${tag}
          ${SHAPES[p.shape](p.colors[0])}
          <button class="card__quick" data-id="${p.id}">Voir l'article</button>
        </div>
        <div class="card__body">
          <p class="card__name">${p.name}</p>
          <div class="card__meta">
            <span class="price">${priceHTML(p)}</span>
            <span class="dots">${p.colors.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
          </div>
        </div>
      </article>`;
    })
    .join("");
  $("#empty").hidden = list.length > 0;
}

function setCategory(cat) {
  state.cat = cat;
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c.dataset.cat === cat));
  renderGrid();
}

// ---------- Fiche produit ----------
let current = null;
let chosenSize = null;
let qty = 1;

function openProduct(id) {
  current = PRODUCTS.find((p) => p.id === id);
  chosenSize = current.sizes.length === 1 ? current.sizes[0] : null;
  qty = 1;
  $("#pmImg").style.background = current.bg;
  $("#pmImg").innerHTML = SHAPES[current.shape](current.colors[0]);
  $("#pmCat").textContent = current.cat;
  $("#pmName").textContent = current.name;
  $("#pmPrice").innerHTML = priceHTML(current);
  $("#pmDesc").textContent = current.desc;
  $("#qtyVal").textContent = qty;
  $("#pmError").hidden = true;
  $("#pmSizes").innerHTML = current.sizes
    .map((s) => `<button class="size ${s === chosenSize ? "is-active" : ""}" data-size="${s}">${s}</button>`)
    .join("");
  $("#productModal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModals() {
  document.querySelectorAll(".modal").forEach((m) => (m.hidden = true));
  if (!$("#cart").classList.contains("is-open")) document.body.style.overflow = "";
}

// ---------- Panier ----------
let cart = JSON.parse(localStorage.getItem("ml_cart") || "[]");

function saveCart() {
  localStorage.setItem("ml_cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id, size, n) {
  const line = cart.find((l) => l.id === id && l.size === size);
  if (line) line.qty += n;
  else cart.push({ id, size, qty: n });
  saveCart();
  const b = $("#cartCount");
  b.classList.remove("bump");
  void b.offsetWidth;
  b.classList.add("bump");
}

function cartTotals() {
  const sub = cart.reduce((s, l) => s + PRODUCTS.find((p) => p.id === l.id).price * l.qty, 0);
  const ship = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP_COST;
  return { sub, ship, total: sub + ship };
}

function renderCart() {
  const count = cart.reduce((s, l) => s + l.qty, 0);
  $("#cartCount").textContent = count;
  const { sub, ship, total } = cartTotals();

  if (!cart.length) {
    $("#cartItems").innerHTML = `<p class="cart-empty">Votre panier est vide.</p>`;
  } else {
    $("#cartItems").innerHTML = cart
      .map((l, i) => {
        const p = PRODUCTS.find((x) => x.id === l.id);
        return `
        <div class="citem">
          <div class="citem__img" style="background:${p.bg}">${SHAPES[p.shape](p.colors[0])}</div>
          <div>
            <p class="citem__name">${p.name}</p>
            <p class="citem__opt">Taille : ${l.size}</p>
            <div class="qty">
              <button data-dec="${i}" aria-label="Moins">−</button>
              <span>${l.qty}</span>
              <button data-inc="${i}" aria-label="Plus">+</button>
            </div>
          </div>
          <div class="citem__right">
            <strong>${euro(p.price * l.qty)}</strong>
            <button class="citem__remove" data-rm="${i}">Retirer</button>
          </div>
        </div>`;
      })
      .join("");
  }

  $("#subtotal").textContent = euro(sub);
  $("#shipping").textContent = sub === 0 ? "—" : ship === 0 ? "Offerte" : euro(ship);
  $("#total").textContent = euro(total);
  const pct = Math.min(100, (sub / FREE_SHIP) * 100);
  $("#shipInfo").innerHTML =
    sub === 0 ? "" :
    sub >= FREE_SHIP
      ? `🎉 La livraison est offerte !<div class="ship__bar"><i style="width:100%"></i></div>`
      : `Plus que <strong>${euro(FREE_SHIP - sub)}</strong> pour la livraison offerte<div class="ship__bar"><i style="width:${pct}%"></i></div>`;
  $("#checkoutBtn").disabled = !cart.length;
  $("#checkoutBtn").style.opacity = cart.length ? 1 : 0.4;
}

function openCart() {
  $("#cart").classList.add("is-open");
  $("#cart").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  $("#cart").classList.remove("is-open");
  $("#cart").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

// ---------- Événements ----------
document.addEventListener("click", (e) => {
  const t = e.target;

  const card = t.closest(".card");
  if (card) return openProduct(Number(card.dataset.id));

  const catLink = t.closest("[data-cat]");
  if (catLink) {
    setCategory(catLink.dataset.cat);
    $("#nav").classList.remove("is-open");
    if (catLink.classList.contains("chip")) return;
  }

  if (t.closest("[data-close]")) return closeModals();
  if (t.closest("[data-close-cart]")) return closeCart();

  const sizeBtn = t.closest(".size");
  if (sizeBtn) {
    chosenSize = sizeBtn.dataset.size;
    document.querySelectorAll(".size").forEach((b) => b.classList.toggle("is-active", b === sizeBtn));
    $("#pmError").hidden = true;
    return;
  }

  if (t.dataset.inc !== undefined) { cart[t.dataset.inc].qty++; return saveCart(); }
  if (t.dataset.dec !== undefined) {
    const l = cart[t.dataset.dec];
    if (--l.qty <= 0) cart.splice(t.dataset.dec, 1);
    return saveCart();
  }
  if (t.dataset.rm !== undefined) { cart.splice(t.dataset.rm, 1); return saveCart(); }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeModals(); closeCart(); }
  if (e.key === "Enter" && e.target.classList.contains("card")) openProduct(Number(e.target.dataset.id));
});

$("#qtyMinus").onclick = () => { qty = Math.max(1, qty - 1); $("#qtyVal").textContent = qty; };
$("#qtyPlus").onclick = () => { qty = Math.min(10, qty + 1); $("#qtyVal").textContent = qty; };

$("#pmAdd").onclick = () => {
  if (!chosenSize) { $("#pmError").hidden = false; return; }
  addToCart(current.id, chosenSize, qty);
  closeModals();
  toast(`« ${current.name} » ajouté au panier`);
};

$("#cartBtn").onclick = openCart;
$("#burger").onclick = () => $("#nav").classList.toggle("is-open");

$("#search").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); renderGrid(); });
$("#sort").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });

$("#checkoutBtn").onclick = () => {
  if (!cart.length) return;
  closeCart();
  $("#checkoutForm").hidden = false;
  $("#success").hidden = true;
  $("#checkoutModal").hidden = false;
  document.body.style.overflow = "hidden";
};

$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const { total } = cartTotals();
  const num = "ML-" + Math.floor(100000 + Math.random() * 900000);
  $("#successText").innerHTML =
    `Commande <strong>${num}</strong> de ${euro(total)} confirmée.<br>Un e-mail de confirmation a été envoyé à ${data.get("email").replace(/</g, "&lt;")}.`;
  e.target.hidden = true;
  $("#success").hidden = false;
  e.target.reset();
  cart = [];
  saveCart();
});

$("#newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  toast("Merci ! Votre code -10 % : BIENVENUE10");
});

// ---------- Visuels du hero ----------
const heroCards = [["dress", "#f2ede4"], ["jacket", "#2f3a4a"], ["bag", "#f2ede4"]];
document.querySelectorAll(".hero__card").forEach((el, i) => {
  const [shape, color] = heroCards[i];
  el.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(SHAPES[shape](color).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
});

// ---------- Init ----------
renderGrid();
renderCart();

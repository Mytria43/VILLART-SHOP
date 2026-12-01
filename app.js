import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const SHOP_NAME="VILLART";
const WHATSAPP_NUMBER="917008753840";
const configReady = firebaseConfig.apiKey !== "PASTE_API_KEY" && firebaseConfig.projectId !== "PASTE_PROJECT_ID";
let db=null, auth=null, products=[], cart=[], category="All", isAdmin=false, stopProducts=null;

const $=id=>document.getElementById(id);
const money=n=>"₹"+Number(n).toLocaleString("en-IN");
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function status(message, bad=false){$("storeStatus").textContent=message;$("storeStatus").classList.toggle("error",bad);}
function render(){
 const term=$("search").value.toLowerCase();
 const shown=products.filter(p=>(category==="All"||p.category===category)&&p.name.toLowerCase().includes(term));
 $("productGrid").innerHTML=shown.length?shown.map(p=>`<article class="product"><div class="product-img">${p.image?`<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">`:p.emoji||"🛍️"}</div><div class="product-info"><small>${escapeHtml(p.category)}</small><h3>${escapeHtml(p.name)}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add" data-add="${escapeHtml(p.id)}">+ Add</button></div></div></article>`).join(""):`<p class="empty">No products found. Please check again soon.</p>`;
 $("adminList").innerHTML=isAdmin?products.map(p=>`<div class="admin-row"><span>${escapeHtml(p.name)} — ${money(p.price)}</span><button data-delete="${escapeHtml(p.id)}">Delete</button></div>`).join(""):"";
}
function renderCart(){
 $("cartCount").textContent=cart.reduce((a,x)=>a+x.qty,0);
 $("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><span>${escapeHtml(x.name)} × ${x.qty}<br><b>${money(x.price*x.qty)}</b></span><span><button data-minus="${x.id}">−</button> <button data-plus="${x.id}">+</button> <button data-remove="${x.id}">×</button></span></div>`).join(""):`<p class="hint">Your cart is empty. Add a few products to get started.</p>`;
 $("cartTotal").textContent=money(cart.reduce((a,x)=>a+x.price*x.qty,0));
}
function openCart(){$("cartPanel").classList.add("open");$("scrim").classList.add("show");}
function closeCart(){$("cartPanel").classList.remove("open");$("scrim").classList.remove("show");}
function showDashboard(user){
 isAdmin=!!user;
 $("loginArea").hidden=!!user;$("dashboard").hidden=!user;
 $("adminIdentity").textContent=user?.email||"";
 render();
}
function connect(){
 if(!configReady){status("Setup required: add your Firebase web configuration in firebase-config.js.",true);return;}
 try{
  const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
  onAuthStateChanged(auth,user=>{showDashboard(user);});
  const q=query(collection(db,"products"),orderBy("createdAt","desc"));
  stopProducts=onSnapshot(q,snap=>{products=snap.docs.map(d=>({id:d.id,...d.data()}));render();status(`${products.length} products available`);},err=>status("Could not load products. Check Firestore setup and security rules.",true));
 }catch(err){status("Firebase setup error: "+err.message,true);}
}
$("productGrid").addEventListener("click",e=>{const id=e.target.dataset.add;if(!id)return;const p=products.find(x=>x.id===id);if(!p)return;const item=cart.find(x=>x.id===id);item?item.qty++:cart.push({...p,qty:1});renderCart();});
$("adminList").addEventListener("click",async e=>{const id=e.target.dataset.delete;if(!id||!isAdmin)return;if(!confirm("Delete this product from the shared catalogue?"))return;try{await deleteDoc(doc(db,"products",id));$("adminMessage").textContent="Product deleted."; }catch(err){$("adminMessage").textContent="Delete failed: "+err.message;}});
$("cartItems").addEventListener("click",e=>{const id=e.target.dataset.plus||e.target.dataset.minus||e.target.dataset.remove;if(!id)return;const item=cart.find(x=>x.id===id);if(e.target.dataset.plus)item.qty++;else if(e.target.dataset.minus){item.qty--;if(item.qty<1)cart=cart.filter(x=>x.id!==id);}else cart=cart.filter(x=>x.id!==id);renderCart();});
$("search").addEventListener("input",render);
document.querySelector(".categories").addEventListener("click",e=>{if(!e.target.dataset.category)return;category=e.target.dataset.category;document.querySelectorAll(".chip").forEach(b=>b.classList.toggle("active",b===e.target));render();});
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();if(!auth)return;$("loginMessage").textContent="Signing in…";try{await signInWithEmailAndPassword(auth,$("adminEmail").value,$("adminPassword").value);$("loginMessage").textContent="Signed in."; }catch(err){$("loginMessage").textContent="Login failed. Check email/password and Firebase Authentication setup."; }});
$("logoutButton").addEventListener("click",()=>signOut(auth));
$("productForm").addEventListener("submit",async e=>{e.preventDefault();if(!isAdmin)return;const name=$("pName").value.trim(),price=Number($("pPrice").value),category=$("pCategory").value,image=$("pImage").value.trim();if(!name||!Number.isFinite(price)||price<1)return;try{await addDoc(collection(db,"products"),{name,price,category,image,createdAt:serverTimestamp()});e.target.reset();$("adminMessage").textContent="Product added and shared with customers."; }catch(err){$("adminMessage").textContent="Could not add product. Check admin UID in Firestore rules."; }});
$("cartToggle").onclick=openCart;$("closeCart").onclick=closeCart;$("scrim").onclick=closeCart;
$("ownerToggle").onclick=()=>$("adminDetails").open=!$("adminDetails").open;
$("checkoutForm").addEventListener("submit",e=>{e.preventDefault();if(!cart.length){alert("Your cart is empty.");return;}const total=cart.reduce((a,x)=>a+x.price*x.qty,0);const lines=cart.map(x=>`• ${x.name} x ${x.qty} = ${money(x.price*x.qty)}`).join("\n");const msg=`New order for ${SHOP_NAME}\n\n${lines}\n\nTotal: ${money(total)}\n\nCustomer: ${$("customerName").value}\nPhone: ${$("customerPhone").value}\nAddress: ${$("customerAddress").value}`;window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank");});
renderCart();connect();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(()=>{});

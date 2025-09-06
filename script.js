/* script.js - pelanggan + admin (satu file) */
/* ###################################################
   KONFIGURASI
   ################################################### */
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';
const ADMIN_PHONE = '081578960657'; // WA admin

/* helper: buat wa.me short link text */
function waLink(text){ return `https://wa.me/62${ADMIN_PHONE.slice(1)}?text=${encodeURIComponent(text)}`; }

/* key localStorage per game */
const KEY_PREFIX = 'ard_accounts_'; // full key = KEY_PREFIX + game

/* small utility */
function uid(){ return Date.now()+Math.floor(Math.random()*999); }

/* ###################################################
   PAGE DETECTION: jika punya elemen, jalankan fungsi
   ################################################### */
document.addEventListener('DOMContentLoaded', ()=> {
  if(document.getElementById('chooseGameScreen')) initIndex();
  if(document.getElementById('loginCard')) initAdmin();
});

/* ===================== INDEX (PELANGGAN) ===================== */
async function initIndex(){
  // state
  let currentGame = null;
  let ACCOUNTS = [];
  let CART = JSON.parse(localStorage.getItem('ard_cart')||'[]');

  // elements
  const chooseGameScreen = document.getElementById('chooseGameScreen');
  const mainHeader = document.getElementById('mainHeader');
  const mainContent = document.getElementById('mainContent');
  const currentGameLabel = document.getElementById('currentGameLabel');
  const listEl = document.getElementById('list');
  const cartCount = document.getElementById('cartCount');
  const cartPanel = document.getElementById('cartPanel');

  // modal elements
  const detailModal = document.getElementById('detailModal');
  const slideImg = document.getElementById('slideImg');
  const thumbsEl = document.getElementById('thumbs');
  const detailTitle = document.getElementById('detailTitle');
  const detailMeta = document.getElementById('detailMeta');
  const detailDesc = document.getElementById('detailDesc');
  const detailPrice = document.getElementById('detailPrice');
  const addToCartBtn = document.getElementById('addToCartBtn');
  const buyNowBtn = document.getElementById('buyNowBtn');
  const chatBtn = document.getElementById('chatBtn');
  const closeBtn = document.getElementById('closeBtn');
  const closeDetail = document.getElementById('closeDetail');
  const prevImg = document.getElementById('prevImg');
  const nextImg = document.getElementById('nextImg');

  // filters
  const q = document.getElementById('q');
  const rankFilter = document.getElementById('rankFilter');
  const minLv = document.getElementById('minLv');
  const maxLv = document.getElementById('maxLv');
  const minPrice = document.getElementById('minPrice');
  const maxPrice = document.getElementById('maxPrice');
  const sort = document.getElementById('sort');
  const applyBtn = document.getElementById('applyBtn');
  const resetBtn = document.getElementById('resetBtn');

  // header buttons
  document.getElementById('changeGameBtn').addEventListener('click', ()=>{
    location.reload(); // kembali ke pilih game
  });
  document.getElementById('openAdminBtn').addEventListener('click', ()=>{
    window.location.href = 'admin.html';
  });

  // cart toggles
  document.getElementById('cartBtn').addEventListener('click', ()=>{
    cartPanel.style.display = cartPanel.style.display==='block' ? 'none' : 'block';
    renderCart();
  });

  document.getElementById('checkoutBtn').addEventListener('click', ()=>{
    if(!CART.length){ alert('Keranjang kosong'); return; }
    let pesan = CART.map(a=> `${a.title} - Rp ${Number(a.price).toLocaleString()}`).join('\n');
    // buat short link list
    let links = CART.map((a)=> `${location.origin}${location.pathname}#p${a.id}`).join('\n');
    let text = `Halo Admin, saya ingin checkout:%0A${encodeURIComponent(pesan)}%0ALink akun:%0A${encodeURIComponent(links)}`;
    window.open(waLink(text));
  });

  document.getElementById('emptyCartBtn').addEventListener('click', ()=>{
    CART = []; localStorage.setItem('ard_cart', JSON.stringify(CART)); updateCartCount(); renderCart();
  });

  function updateCartCount(){ cartCount.innerText = CART.length; }
  updateCartCount();

  /* pilih game dari landing */
  window.startAs = async (gameKey) => {
    currentGame = gameKey;
    chooseGameScreen.style.display = 'none';
    mainHeader.style.display = 'block';
    mainContent.style.display = 'block';
    currentGameLabel.innerText = gameKey === 'freefire' ? 'Free Fire' : 'Mobile Legend';
    ACCOUNTS = loadAccountsFromLS(gameKey);
    renderList(ACCOUNTS);
  };

  function loadAccountsFromLS(gameKey){
    const key = KEY_PREFIX + (gameKey==='freefire'?'FF':'ML');
    const data = JSON.parse(localStorage.getItem(key) || 'null');
    return data || [];
  }

  // render card list
  function renderList(arr){
    listEl.innerHTML = '';
    if(!arr.length){
      listEl.innerHTML = '<div class="card">Belum ada akun untuk game ini. Admin dapat menambah melalui panel admin.</div>';
      return;
    }
    arr.forEach((a)=>{
      const card = document.createElement('div'); card.className='card';
      const first = (a.images && a.images.length)? a.images[0] : 'https://via.placeholder.com/600x400?text=No+Image';
      card.innerHTML = `
        <img src="${first}" alt="${a.title}">
        <h3>${a.title}</h3>
        <p class="muted">${a.rank} • Lv ${a.level} • Vault ${a.vault||0} • Dia ${a.diamond||0}</p>
        <p class="price">Rp ${Number(a.price).toLocaleString()}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
          <button class="btn" onclick="openDetailById(${a.id})">Lihat detail</button>
          <button class="btn wa" onclick="chatAdmin(${a.id})">Tanya</button>
          <button class="btn green" onclick="buyNow(${a.id})">Beli sekarang</button>
        </div>`;
      listEl.appendChild(card);
    });
  }

  // filters apply
  applyBtn.addEventListener('click', applyFilters);
  resetBtn.addEventListener('click', ()=>{
    q.value=''; rankFilter.value=''; minLv.value=''; maxLv.value=''; minPrice.value=''; maxPrice.value=''; sort.value='new'; renderList(ACCOUNTS);
  });

  function applyFilters(){
    let filtered = ACCOUNTS.slice();
    const qq = (q.value||'').toLowerCase();
    const r = rankFilter.value;
    const minL = Number(minLv.value||0); const maxL = Number(maxLv.value||9999);
    const minP = Number(minPrice.value||0); const maxP = Number(maxPrice.value||999999999);
    filtered = filtered.filter(a=>{
      if(r && a.rank !== r) return false;
      if(a.level < minL || a.level > maxL) return false;
      if(a.price < minP || a.price > maxP) return false;
      if(qq){
        const s = (a.title+' '+(a.desc||'')+' '+(a.tags||'')).toLowerCase();
        if(!s.includes(qq)) return false;
      }
      return true;
    });
    const srt = sort.value;
    if(srt === 'price_asc') filtered.sort((x,y)=>x.price-y.price);
    if(srt === 'price_desc') filtered.sort((x,y)=>y.price-x.price);
    if(srt === 'new') filtered.sort((x,y)=> (y.id||0) - (x.id||0));
    renderList(filtered);
  }

  /* DETAIL modal / slideshow */
  let currentDetailIndex = null;
  let currentImgIndex = 0;
  function findById(id){ return ACCOUNTS.find(a=>a.id===id); }

  window.openDetailById = function(id){
    const acc = findById(id);
    if(!acc) return alert('Akun tidak ditemukan');
    currentDetailIndex = id;
    detailTitle.innerText = acc.title;
    detailMeta.innerText = `${acc.rank} • Lv ${acc.level} • Vault ${acc.vault||0} • Dia ${acc.diamond||0}`;
    detailDesc.innerText = acc.desc || '';
    detailPrice.innerText = 'Rp ' + Number(acc.price).toLocaleString();
    const imgs = (acc.images && acc.images.length)? acc.images : ['https://via.placeholder.com/800x500?text=No+Image'];
    currentImgIndex = 0;
    slideImg.src = imgs[currentImgIndex];
    thumbsEl.innerHTML = '';
    imgs.forEach((u,i)=> {
      const t = document.createElement('img'); t.src=u; if(i===0) t.classList.add('active');
      t.addEventListener('click', ()=> { currentImgIndex = i; slideImg.src = imgs[i]; document.querySelectorAll('#thumbs img').forEach(x=>x.classList.remove('active')); t.classList.add('active');});
      thumbsEl.appendChild(t);
    });
    addToCartBtn.onclick = ()=> addToCartById(id);
    buyNowBtn.onclick = ()=> buyNow(id);
    chatBtn.onclick = ()=> chatAdmin(id);
    closeBtn.onclick = closeModal;
    closeDetail.onclick = closeModal;
    prevImg.onclick = ()=> { const imgs2 = imgs; currentImgIndex = (currentImgIndex-1+imgs2.length)%imgs2.length; slideImg.src = imgs2[currentImgIndex]; document.querySelectorAll('#thumbs img').forEach((x,i)=> x.classList.toggle('active', i===currentImgIndex)); };
    nextImg.onclick = ()=> { const imgs2 = imgs; currentImgIndex = (currentImgIndex+1)%imgs2.length; slideImg.src = imgs2[currentImgIndex]; document.querySelectorAll('#thumbs img').forEach((x,i)=> x.classList.toggle('active', i===currentImgIndex)); };
    detailModal.style.display = 'flex';
    detailModal.setAttribute('aria-hidden','false');
  };

  function closeModal(){ detailModal.style.display='none'; detailModal.setAttribute('aria-hidden','true'); }

  /* CART functions */
  function addToCartById(id){
    const acc = findById(id);
    if(!acc) return;
    CART.push(acc);
    localStorage.setItem('ard_cart', JSON.stringify(CART));
    updateCartCount();
    renderCart();
    alert('Akun dimasukkan ke keranjang');
  }
  function renderCart(){
    const ul = document.getElementById('cartList');
    ul.innerHTML = '';
    CART.forEach((c,i)=>{
      const li = document.createElement('li');
      li.innerHTML = `<div>${c.title} - Rp ${Number(c.price).toLocaleString()}</div>
        <div><button onclick="removeFromCart(${i})" class="btn">Hapus</button></div>`;
      ul.appendChild(li);
    });
  }
  window.removeFromCart = function(i){ CART.splice(i,1); localStorage.setItem('ard_cart', JSON.stringify(CART)); updateCartCount(); renderCart(); }

  function updateCartCount(){ cartCount.innerText = CART.length; }
  renderCart(); updateCartCount();

  /* BUY & CHAT - include short link */
  function shortLinkFor(acc){
    // gunakan #p<ID> sebagai short link (ringkas)
    return `${location.origin}${location.pathname}#p${acc.id}`;
  }
  window.buyNow = function(id){
    const a = findById(id);
    const link = shortLinkFor(a);
    const text = `Halo Admin, saya ingin beli akun: ${a.title} (Rp ${Number(a.price).toLocaleString()}). Link akun: ${link}`;
    window.open(waLink(text));
  };
  window.chatAdmin = function(id){
    const a = findById(id);
    const link = shortLinkFor(a);
    const text = `Halo Admin, saya mau tanya tentang akun: ${a.title}. Link akun: ${link}`;
    window.open(waLink(text));
  };

  /* expose refresh for admin update if needed */
  window.refreshAccounts = function(){
    ACCOUNTS = loadAccountsFromLS(currentGame);
    renderList(ACCOUNTS);
  };
}

/* ===================== ADMIN ===================== */
function initAdmin(){
  // elements
  const loginCard = document.getElementById('loginCard');
  const loginBtn = document.getElementById('loginBtn');
  const loginMsg = document.getElementById('loginMsg');
  const userInput = document.getElementById('user');
  const passInput = document.getElementById('pass');
  const chooseGameAdmin = document.getElementById('chooseGameAdmin');
  const panel = document.getElementById('panel');
  const adminGameLabel = document.getElementById('adminGameLabel');
  const accountForm = document.getElementById('accountForm');
  const adminList = document.getElementById('adminList');
  const accId = document.getElementById('accId');
  const title = document.getElementById('title');
  const rank = document.getElementById('rank');
  const level = document.getElementById('level');
  const vault = document.getElementById('vault');
  const diamond = document.getElementById('diamond');
  const price = document.getElementById('price');
  const desc = document.getElementById('desc');
  const images = document.getElementById('images');
  const clearForm = document.getElementById('clearForm');
  const logoutBtn = document.getElementById('logout');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const importFile = document.getElementById('importFile');

  // state
  let adminGame = null;

  loginBtn.addEventListener('click', ()=>{
    const u = userInput.value.trim();
    const p = passInput.value.trim();
    if(u===ADMIN_USER && p===ADMIN_PASS){
      loginCard.style.display = 'none';
      chooseGameAdmin.style.display = 'block';
      loginMsg.innerText = '';
    } else {
      loginMsg.innerText = 'Username / password salah';
    }
  });

  window.adminSelectGame = function(key){
    adminGame = key;
    chooseGameAdmin.style.display = 'none';
    panel.style.display = 'block';
    adminGameLabel.innerText = (key==='freefire'?'Free Fire':'Mobile Legend');
    loadAdminList();
  };

  function getKey(){
    return KEY_PREFIX + (adminGame==='freefire'?'FF':'ML');
  }
  function getAccounts(){ return JSON.parse(localStorage.getItem(getKey())||'[]'); }
  function setAccounts(arr){ localStorage.setItem(getKey(), JSON.stringify(arr)); }

  accountForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    let arr = getAccounts();
    const idVal = accId.value;
    const obj = {
      id: idVal ? Number(idVal) : uid(),
      title: title.value.trim(),
      rank: rank.value.trim(),
      level: Number(level.value||0),
      vault: Number(vault.value||0),
      diamond: Number(diamond.value||0),
      price: Number(price.value||0),
      desc: desc.value.trim(),
      images: (images.value||'').split(',').map(s=>s.trim()).filter(Boolean)
    };
    if(idVal){
      arr = arr.map(a=> a.id === Number(idVal) ? obj : a);
    } else {
      arr.push(obj);
    }
    setAccounts(arr);
    loadAdminList();
    accountForm.reset();
    accId.value = '';
    alert('Sukses disimpan!');
  });

  function loadAdminList(){
    const arr = getAccounts();
    adminList.innerHTML = '';
    if(arr.length===0){ adminList.innerHTML = '<div class="card">Belum ada akun.</div>'; return; }
    arr.forEach(a=>{
      const card = document.createElement('div'); card.className='card';
      const first = (a.images && a.images.length)? a.images[0] : 'https://via.placeholder.com/600x400?text=No+Image';
      card.innerHTML = `<img src="${first}" alt="${a.title}"><h3>${a.title}</h3><p class="muted">${a.rank} • Lv ${a.level}</p><p class="price">Rp ${Number(a.price).toLocaleString()}</p>
        <div style="display:flex;gap:8px;margin-top:8px"><button class="btn" onclick="editAccount(${a.id})">Edit</button><button class="btn" onclick="deleteAccount(${a.id})">Hapus</button></div>`;
      adminList.appendChild(card);
    });
    // also update front page if open in other tab
    if(typeof window.opener !== 'undefined' && window.opener && typeof window.opener.refreshAccounts === 'function') window.opener.refreshAccounts();
  }

  window.editAccount = function(id){
    const arr = getAccounts();
    const acc = arr.find(x=>x.id===id);
    if(!acc) return alert('Data tidak ditemukan');
    accId.value = acc.id;
    title.value = acc.title;
    rank.value = acc.rank;
    level.value = acc.level;
    vault.value = acc.vault;
    diamond.value = acc.diamond;
    price.value = acc.price;
    desc.value = acc.desc;
    images.value = (acc.images||[]).join(', ');
    window.scrollTo({top:0,behavior:'smooth'});
  };

  window.deleteAccount = function(id){
    if(!confirm('Hapus akun ini?')) return;
    let arr = getAccounts();
    arr = arr.filter(x=>x.id !== id);
    setAccounts(arr);
    loadAdminList();
  };

  clearForm.addEventListener('click', ()=>{ accountForm.reset(); accId.value=''; });

  logoutBtn.addEventListener('click', ()=> { panel.style.display='none'; chooseGameAdmin.style.display='none'; loginCard.style.display='block'; });

  // export / import
  exportBtn.addEventListener('click', ()=>{
    const arr = getAccounts();
    const blob = new Blob([JSON.stringify(arr,null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${adminGame||'accounts'}.json`; a.click();
  });

  importBtn.addEventListener('click', ()=> importFile.click());
  importFile.addEventListener('change', (ev)=>{
    const f = ev.target.files[0]; if(!f) return;
    const r = new FileReader();
    r.onload = ()=> {
      try{
        const parsed = JSON.parse(r.result);
        if(Array.isArray(parsed)){
          setAccounts(parsed);
          loadAdminList(); alert('Import sukses!');
        } else alert('Format JSON tidak valid (harus array).');
      } catch(e){ alert('File tidak dapat dibaca'); }
    };
    r.readAsText(f);
  });
}

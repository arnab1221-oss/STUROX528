
// Configuration - integrated contacts
const OWNER_EMAIL = 'sturox528@gmail.com';
const WHATSAPP_NUMBERS = ['8972548589','6289278035','7044111285']; // international format without + if needed

document.addEventListener('DOMContentLoaded', ()=>{
  // Set mailto link if present
  const emailEl = document.getElementById('owner-email');
  if(emailEl) emailEl.href = `mailto:${OWNER_EMAIL}`;

  // Set whatsapp chat links on any elements with data-wa attribute
  document.querySelectorAll('[data-wa]').forEach(el=>{
    const text = encodeURIComponent(el.getAttribute('data-wa') || 'Hello, regarding Campus Print');
    // if element has data-all="true" open chooser to all numbers, otherwise default to first
    const all = el.getAttribute('data-all') === 'true';
    if(all){
      // create a small popup listing options (mobile will open new tabs)
      el.addEventListener('click', (e)=>{
        e.preventDefault();
        WHATSAPP_NUMBERS.forEach(n=> window.open(`https://wa.me/${n}?text=${text}`,'_blank'));
      });
    } else {
      el.addEventListener('click', (e)=>{
        e.preventDefault();
        const n = WHATSAPP_NUMBERS[0];
        window.open(`https://wa.me/${n}?text=${text}`,'_blank');
      });
    }
  });

  // Upload page logic
  const uploadForm = document.getElementById('upload-form');
  if(uploadForm){
    uploadForm.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const files = document.getElementById('file-input').files;
      const name = document.getElementById('student-name').value || 'Unknown';
      const roll = document.getElementById('student-roll').value || '';
      const res = document.getElementById('upload-result');
      if(!files || files.length===0){ res.textContent='Please choose at least one file.'; return; }
      res.textContent = 'Uploading... (demo)';
      // Save upload context locally for demo
      localStorage.setItem('campusprint_uploaded', JSON.stringify({name,roll,files:Array.from(files).map(f=>f.name)}));
      // Notify via WhatsApp to all numbers (will open chat windows/tabs)
      const waMsg = `New upload from ${name}${roll?(' (ID:'+roll+')'):''}. Files: ${Array.from(files).map(f=>f.name).join(', ')}`;
      WHATSAPP_NUMBERS.forEach(n=> window.open(`https://wa.me/${n}?text=${encodeURIComponent(waMsg)}`,'_blank'));
      res.textContent = 'Upload simulated (no server). Redirecting to Place Order...';
      setTimeout(()=> location.href='print.html',1200);
    });
  }

  // Print page logic
  const orderForm = document.getElementById('order-form');
  if(orderForm){
    const bwInput = document.getElementById('bw-pages');
    const colorInput = document.getElementById('color-pages');
    const totalSpan = document.getElementById('total-amount');
    function updateTotal(){
      const bw = Number(bwInput.value||0);
      const col = Number(colorInput.value||0);
      totalSpan.textContent = bw*3 + col*5;
    }
    bwInput.addEventListener('input', updateTotal);
    colorInput.addEventListener('input', updateTotal);
    updateTotal();

    orderForm.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const name = document.getElementById('order-name').value || 'Unknown';
      const roll = document.getElementById('order-roll').value || '';
      const bw = Number(document.getElementById('bw-pages').value||0);
      const col = Number(document.getElementById('color-pages').value||0);
      const total = bw*3 + col*5;
      const uploaded = JSON.parse(localStorage.getItem('campusprint_uploaded')||'null')?.files || [];
      const order = {id:'ORD'+Date.now(), name, roll, bw, col, total, files:uploaded};
      // Save last order locally (demo)
      localStorage.setItem('campusprint_lastorder', JSON.stringify({order, status:'ordered'}));
      document.getElementById('order-result').textContent = 'Order submitted. ID: '+order.id;
      document.getElementById('order-status').textContent = order.id + ' — ordered (waiting confirmation)';
      // Notify owner(s) via WhatsApp
      const waMsg = `New order ${order.id} from ${name}. B/W:${bw} Color:${col} Total:Rs.${total}. Files:${uploaded.join(', ')}`;
      WHATSAPP_NUMBERS.forEach(n=> window.open(`https://wa.me/${n}?text=${encodeURIComponent(waMsg)}`,'_blank'));
    });

    // show last order status if any
    const last = JSON.parse(localStorage.getItem('campusprint_lastorder')||'null');
    if(last){
      document.getElementById('order-status').textContent = `${last.order.id} — ${last.status}`;
    }
  }

  // Delivery address form
  const addrForm = document.getElementById('addressForm');
  if(addrForm){
    addrForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = document.getElementById('addr-name').value;
      const phone = document.getElementById('addr-phone').value;
      const address = document.getElementById('addr-address').value;
      const pincode = document.getElementById('addr-pincode').value;
      localStorage.setItem('campusprint_address', JSON.stringify({name,phone,address,pincode}));
      alert('Delivery address saved (demo).');
    });
    // preload if exists
    const saved = JSON.parse(localStorage.getItem('campusprint_address')||'null');
    if(saved){
      document.getElementById('addr-name').value = saved.name||'';
      document.getElementById('addr-phone').value = saved.phone||'';
      document.getElementById('addr-address').value = saved.address||'';
      document.getElementById('addr-pincode').value = saved.pincode||'';
    }
  }

  // Payment page: nothing special - user scans QR and then notifies
});

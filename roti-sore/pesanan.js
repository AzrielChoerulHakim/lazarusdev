'use strict';
const by = id => document.getElementById(id);
const money = n => 'Rp' + n.toLocaleString('id-ID');
const product = by('product'), ticket = by('ticket');
const breads = Array.from(document.querySelectorAll('#breads li'), row => {
  const name = row.querySelector('h3').textContent;
  const price = Number(row.dataset.price);
  const step = document.createElement('div');
  step.className = 'step';
  step.innerHTML = '<button>−</button><output>0</output><button>+</button>';
  row.append(step);
  const [minus, quantity, plus] = step.children;
  for (const [el, verb] of [[minus,'Kurangi'],[quantity,'Jumlah'],[plus,'Tambah']]) {
    el.setAttribute('aria-label',verb+' '+name);
  }
  const item = {name, price, count:0, minus, plus, quantity};
  minus.onclick = () => change(item, -1);
  plus.onclick = () => change(item, 1);
  row.querySelector(".detail").disabled = false;
  row.querySelector('.detail').onclick = () => {
    const photo = row.querySelector('img');
    by('large').src = photo.src;
    by('large').alt = photo.alt;
    by('flavour').textContent = name;
    by('taste').textContent = row.querySelector('p').textContent;
    by('add-one').textContent = 'Tambah satu · ' + money(price);
    by('add-one').disabled = item.count === 20;
    by('add-one').onclick = () => { change(item, 1); product.close(); };
    product.showModal();
  };
  return item;
});

function change(item, delta) {
  item.count = Math.max(0,Math.min(20,item.count+delta));
  render();
}

function render() {
  let count = 0, total = 0;
  const lines = [];
  by('lines').replaceChildren();
  for (const b of breads) {
    b.minus.disabled = b.count === 0;
    b.plus.disabled = b.count === 20;
    b.quantity.value = b.count;
    if (!b.count) continue;
    const cost = b.price * b.count;
    count += b.count;
    total += cost;
    const line = document.createElement('li');
    const title = document.createElement('span'), amount = document.createElement('b');
    title.textContent = b.count+' × '+b.name;
    amount.textContent = money(cost);
    line.append(title,amount);
    by('lines').append(line);
    lines.push(title.textContent+' · '+amount.textContent);
  }
  by('count').textContent = count ? count+' roti dalam kotak' : 'Kotak masih kosong';
  by('total').textContent = by('sum').textContent = money(total);
  by('items').textContent = 'Total '+count+' roti';
  by('review').disabled = !count;
  by('draft').value = ['Halo Roti Sore, saya ingin pesan',...lines,'','Total '+money(total),'Ambil di toko pukul '+by('pickup').value+'.','Apakah masih tersedia?'].join('\n');
  by('copy-status').textContent = 'Pesan ini tidak dikirim ke toko.';
}

for (const d of [product,ticket]) {
  d.querySelector('.close').onclick = () => d.close();
}
by('review').onclick = () => ticket.showModal();
by('pickup').onchange = render;
by('edit').onclick = () => ticket.close();
by('clear').onclick = () => {
  for (const b of breads) b.count = 0;
  by('pickup').selectedIndex = 0;
  ticket.close();
  render();
  breads[0].plus.focus();
};
by('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(by('draft').value);
    by('copy-status').textContent = 'Pesan disalin. Simulasi selesai.';
  } catch {
    by('draft').focus();
    by('draft').select();
    by('copy-status').textContent = 'Teks dipilih. Gunakan menu Salin di perangkatmu.';
  }
};
by('cart').hidden = false;
render();

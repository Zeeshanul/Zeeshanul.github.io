{
  const products = [
    { name: 'Coffee', price: 12, picture: '<path d="M14 24h32v18a12 12 0 0 1-12 12h-8a12 12 0 0 1-12-12z" fill="#ffb3c7"/><path d="M36 24h10v18a12 12 0 0 1-12 12h-3c4-3 5-7 5-12z" fill="#f58fab"/><path d="M46 29h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#1c2a8c" stroke-width="4"/><path d="M24 17c-4-4 4-6 0-11M35 17c-4-4 4-6 0-11" fill="none" stroke="#1c2a8c" stroke-width="3" stroke-linecap="round"/>' },
    { name: 'Dates', price: 25, picture: '<path d="M8 30h48l-5 24H13z" fill="#1c2a8c"/><path d="M42 30h14l-5 24H39z" fill="#131d66"/><g fill="#f58fab"><ellipse cx="19" cy="25" rx="9" ry="6" transform="rotate(-18 19 25)"/><ellipse cx="45" cy="25" rx="9" ry="6" transform="rotate(18 45 25)"/></g><ellipse cx="32" cy="20" rx="10" ry="6.5" fill="#ffb3c7"/><path d="M12 36h40" stroke="#ffe36e" stroke-width="4"/>' },
    { name: 'Water', price: 2, picture: '<path d="M26 6h12v7H26z" fill="#1c2a8c"/><path d="M26 15h12c0 6 6 7 6 14v25a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V29c0-7 6-8 6-14z" fill="#cfd6f7"/><path d="M36 15h2c0 6 6 7 6 14v25a5 5 0 0 1-5 5h-5c3-12 3-30 2-44z" fill="#aab5ee"/><path d="M20 32h24v14H20z" fill="#ffe36e"/>' },
    { name: 'Bread', price: 6, picture: '<path d="M10 26c-6-12 8-16 22-16s28 4 22 16v26a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#ffe36e"/><path d="M42 11c10 2 16 6 12 15v26a4 4 0 0 1-4 4h-8z" fill="#f2c93c"/><path d="M19 23l6 8M29 21l6 8M39 23l6 8" stroke="#1c2a8c" stroke-width="3" stroke-linecap="round"/>' },
  ];
  const find = (id) => document.getElementById(id);
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

  let online = false;
  let nextNumber = 1043;
  let quantities = products.map(() => 0);
  let sendTimer;
  let sales = [
    { number: 1042, items: 3, total: 39, sent: false },
    { number: 1041, items: 1, total: 12, sent: false },
    { number: 1040, items: 2, total: 31, sent: true },
  ];

  find('goods').innerHTML = products.map((product, index) =>
    `<button type="button" data-index="${index}"><svg viewBox="0 0 64 64" aria-hidden="true">${product.picture}</svg>${product.name}<small>${product.price} SAR</small><em></em></button>`).join('');

  const cartTotal = () => quantities.reduce((sum, quantity, index) => sum + quantity * products[index].price, 0);
  const cartItems = () => quantities.reduce((sum, quantity) => sum + quantity, 0);
  const waiting = () => sales.filter((sale) => !sale.sent);

  function showCart() {
    document.querySelectorAll('#goods em').forEach((badge, index) => { badge.textContent = quantities[index] || ''; });
    find('count').textContent = cartItems() ? plural(cartItems(), 'item') : 'Tap a product';
    find('total').textContent = `${cartTotal()} SAR`;
    find('charge').disabled = !cartItems();
  }

  function showReceipts(newNumber) {
    find('paper').innerHTML = sales.slice(0, 3).map((sale) =>
      `<li class="${sale.sent ? 'sent' : ''}${sale.number === newNumber ? ' fresh' : ''}"><b><span>No. ${sale.number}</span><span>${sale.total} SAR</span></b><span>${plural(sale.items, 'item')}</span><span>${sale.sent ? 'Sent' : 'Saved on till'}</span></li>`).join('');
  }

  function showStatus() {
    const count = waiting().length;
    let message;
    if (online) message = count ? `Back online. Sending ${plural(count, 'saved sale')}.` : 'All sales are sent. Turn the internet off and keep selling.';
    else message = count ? `${plural(count, 'sale')} saved on this till. Turn the internet on to send.` : 'No internet. The till still works, so make a sale.';
    find('status').textContent = message;
  }

  function sendSavedSales() {
    clearTimeout(sendTimer);
    if (!online || !waiting().length) return;
    sendTimer = setTimeout(() => {
      waiting().at(-1).sent = true;
      showReceipts();
      showStatus();
      sendSavedSales();
    }, 800);
  }

  find('goods').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    quantities[button.dataset.index] += 1;
    showCart();
  });

  find('charge').addEventListener('click', () => {
    const number = nextNumber++;
    sales.unshift({ number, items: cartItems(), total: cartTotal(), sent: online });
    quantities = products.map(() => 0);
    showCart();
    showReceipts(number);
    showStatus();
  });

  find('net').addEventListener('click', () => {
    online = !online;
    find('net').setAttribute('aria-checked', online);
    find('net-label').textContent = online ? 'Internet is on' : 'No internet';
    document.querySelector('.till').classList.toggle('online', online);
    showStatus();
    sendSavedSales();
  });

  quantities[0] = 1;
  quantities[3] = 1;
  showCart();
  showReceipts();
  showStatus();
}

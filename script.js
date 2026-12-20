const byId = id => document.getElementById(id);
const form = document.querySelector('form');
const cards = byId('cards');
const query = byId('query');
const category = byId('category');
const sort = byId('sort');
const saved = byId('saved');
const theme = byId('theme');
const params = new URLSearchParams(location.search);

const readList = key => {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const store = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    byId('notice').textContent = 'Storage unavailable. Changes will last until refresh.';
  }
};

const additions = readList('thimi-prices').map(({ id, item, category, shop, price, date }) => ({
  id, item, category, shop, price, date
}));
const exportButton = byId('export');
const updateExport = () => {
  exportButton.disabled = !additions.length;
  exportButton.textContent = `Download my entries (${additions.length})`;
};
updateExport();
exportButton.onclick = () => {
  const file = new Blob([JSON.stringify(additions, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'data.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
let records = [...additions];
let favourites = readList('thimi-saved');
let onlySaved = false;

const setTheme = dark => {
  document.body.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', dark);
};

setTheme(readList('thimi-theme')[0] === true);
theme.onclick = () => {
  const dark = !document.body.classList.contains('dark');
  setTheme(dark);
  store('thimi-theme', [dark]);
};

const matchingPrices = () => {
  const term = query.value.trim().toLowerCase();
  const matches = records.filter(({ item, shop, category: type, id }) => {
    const text = `${item} ${shop} ${type}`.toLowerCase();
    return text.includes(term) && (!category.value || category.value === type)
      && (!onlySaved || favourites.includes(String(id)));
  });
  if (sort.value === 'low') return matches.sort((a,b) => a.price - b.price);
  if (sort.value === 'high') return matches.sort((a,b) => b.price - a.price);
  return matches.sort((a,b) => a.item.localeCompare(b.item) || a.price - b.price);
};

const showChart = rows => {
  const lowest = new Map();
  for (const { item, price } of rows) {
    const key = item.toLowerCase();
    if (!lowest.has(key) || price < lowest.get(key).price) {
      lowest.set(key, { item, price });
    }
  }
  const items = [...lowest.values()].sort((a,b) => b.price - a.price);
  const bars = byId('bars');
  bars.replaceChildren();
  for (const { item, price } of items) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.innerHTML = '<div></div><span></span><b></b>';
    bar.firstChild.textContent = item;
    bar.querySelector('span').style.width = `${price / items[0].price * 100}%`;
    bar.lastChild.textContent = price;
    bars.append(bar);
  }
  if (!items.length) bars.textContent = 'No prices to compare.';
};

const makeCard = record => {
  const { id, item, category, shop, price, date } = record;
  const card = document.createElement('article');
  // Keep user input out of the HTML markup.
  card.innerHTML = `<div class="row"><strong class="tag"></strong><button></button></div>
    <h3></h3><p></p><b></b> / kg<small></small>`;
  card.querySelector('strong').textContent = category;
  card.querySelector('h3').textContent = item;
  card.querySelector('p').textContent = shop;
  card.querySelector('b').textContent = `Rs ${price}`;
  card.querySelector('small').textContent = date;
  const button = card.querySelector('button');
  const active = favourites.includes(String(id));
  button.dataset.id = id;
  button.textContent = active ? '♥' : '♡';
  button.setAttribute('aria-label', `Save ${item} at ${shop}`);
  button.setAttribute('aria-pressed', active);
  return card;
};

const render = () => {
  const rows = matchingPrices();
  const shops = new Set(rows.map(row => row.shop));
  const min = rows.reduce((best, row) => Math.min(best, row.price), Infinity);
  byId('summary').textContent = rows.length
    ? `${rows.length} of ${records.length} prices · Shops: ${shops.size} · From Rs ${min}/kg`
    : 'No matches. Try another item or reset the filters.';
  saved.setAttribute('aria-pressed', onlySaved);
  cards.replaceChildren(...rows.map(makeCard));
  showChart(rows);

  const view = new URLSearchParams();
  if (query.value) view.set('q', query.value);
  if (category.value) view.set('category', category.value);
  if (sort.value !== 'item') view.set('sort', sort.value);
  const path = location.pathname + (view.size ? '?' + view : '');
  history.replaceState(null, '', path + location.hash);
  byId('share').href = path + '#prices';
};

const reset = () => {
  query.value = '';
  category.value = '';
  sort.value = 'item';
  onlySaved = false;
  render();
};

query.oninput = render;
category.onchange = render;
sort.onchange = render;
byId('reset').onclick = reset;
saved.onclick = () => {
  onlySaved = !onlySaved;
  render();
};

cards.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.dataset.id;
  const index = [...cards.querySelectorAll('button')].indexOf(button);
  if (favourites.includes(id)) favourites = favourites.filter(value => value !== id);
  else favourites.push(id);
  store('thimi-saved', favourites);
  render();
  const buttons = cards.querySelectorAll('button');
  (buttons[index] || buttons[buttons.length - 1] || saved).focus();
});

byId('share').onclick = async event => {
  event.preventDefault();
  const link = byId('share');
  try {
    await navigator.clipboard.writeText(link.href);
    link.textContent = 'Filters copied';
    setTimeout(() => link.textContent = 'Share view', 2000);
  } catch {
    window.prompt('Copy this link to share filters. Local entries and saves stay private.', link.href);
  }
};

const now = new Date();
const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
form.elements.date.max = today;
form.elements.date.defaultValue = today;

form.onsubmit = event => {
  event.preventDefault();
  const fields = form.elements;
  const item = fields.namedItem('item').value.trim();
  const shop = fields.shop.value.trim();
  const price = Number(fields.price.value);
  const date = fields.date.value;
  const category = fields.category.value;
  const errors = {
    item: item.length < 2 && 'Enter at least two characters.',
    shop: shop.length < 2 && 'Enter a shop name or landmark.',
    category: !category && 'Choose a category.',
    price: (!fields.price.validity.valid || price <= 0) && 'Use a positive price with up to two decimal places.',
    date: (!date || !fields.date.validity.valid) && 'Choose today or an earlier date.'
  };
  let firstError;
  for (const [name, error] of Object.entries(errors)) {
    const field = fields.namedItem(name);
    const hint = field.nextElementSibling;
    hint.id = name + '-error';
    hint.textContent = error || '';
    field.setAttribute('aria-describedby', hint.id);
    field.setAttribute('aria-invalid', Boolean(error));
    if (error && !firstError) firstError = field;
  }
  byId('message').textContent = '';
  if (firstError) return firstError.focus();

  const entry = { id: Date.now(), item, shop, category, price, date };
  additions.push(entry);
  updateExport();
  records.push(entry);
  store('thimi-prices', additions);
  form.reset();
  reset();
  byId('message').textContent = `Added ${item} at ${shop} to this board.`;
};

const loadPrices = async () => {
  try {
    const response = await fetch('data.json');
    if (!response.ok) throw new Error('Missing data');
    const data = await response.json();
    const published = new Set(data.map(row => row.id));
    records = [...data, ...additions.filter(row => !published.has(row.id))];
  } catch {
    byId('failure').hidden = false;
  }
  const types = new Set(['Grains', 'Pulses', 'Vegetables', 'Other', ...records.map(row => row.category)]);
  for (const type of types) {
    category.add(new Option(type, type));
    form.elements.category.add(new Option(type, type));
  }
  query.value = params.get('q') || '';
  if (types.has(params.get('category'))) category.value = params.get('category');
  if (['low','high'].includes(params.get('sort'))) sort.value = params.get('sort');
  render();
};

loadPrices();

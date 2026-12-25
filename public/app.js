const $ = s => document.querySelector(s)
const load = () => { try { return JSON.parse(localStorage.getItem('cart')) || {} } catch { return {} } }
const save = cart => { localStorage.setItem('cart', JSON.stringify(cart)); badge() }
const badge = () => { const n = Object.values(load()).reduce((a, l) => a + l.count, 0); $('#count').textContent = n || '' }

async function post(url, body) {
  const res = await fetch(url, { method: 'POST', body: JSON.stringify(body) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error)
  return data
}

// Text goes in as text, never as HTML.
function row(label, button, onClick) {
  const li = document.createElement('li')
  const span = document.createElement('span')
  const b = document.createElement('button')
  span.textContent = label
  b.textContent = button
  b.onclick = onClick
  li.append(span, b)
  return li
}

async function products() {
  const q = new URLSearchParams({ q: $('#search').value, category: $('#category').value })
  const list = await (await fetch('/api/products?' + q)).json()
  $('#none').hidden = list.length > 0
  $('#products').replaceChildren(...list.map(p => row(`${p.name} · ${p.price} kr`, 'Add to cart', () => {
    const cart = load()
    cart[p.id] = { name: p.name, price: p.price, count: Math.min(99, (cart[p.id]?.count ?? 0) + 1) }
    save(cart)
  })))
}

function cart() {
  const lines = Object.entries(load())
  $('#lines').replaceChildren(...lines.map(([id, l]) => row(`${l.count} × ${l.name} · ${l.count * l.price} kr`, 'Remove', () => {
    const next = load()
    delete next[id]
    save(next)
    cart()
  })))
  $('#empty').hidden = lines.length > 0
  $('#order').hidden = !lines.length
  $('#sum').textContent = lines.length ? `Total: ${lines.reduce((a, [, l]) => a + l.count * l.price, 0)} kr` : ''
}

badge()
if ($('#products')) {
  $('#search').oninput = products
  $('#category').onchange = products
  products()
}
if ($('#lines')) {
  cart()
  $('#order').onclick = async () => {
    try {
      const { total } = await post('/api/orders', { lines: Object.entries(load()).map(([id, l]) => ({ id, count: l.count })) })
      save({})
      cart()
      $('#status').textContent = `Thank you. Your order of ${total} kr is in.`
    } catch (e) { $('#status').textContent = e.message }
  }
}
if ($('#contact')) {
  $('#contact').onsubmit = async e => {
    e.preventDefault()
    const form = e.target
    try {
      const { thanks } = await post('/api/messages', Object.fromEntries(new FormData(form)))
      form.reset()
      $('#status').textContent = `Thanks, ${thanks}. We will answer soon.`
    } catch (err) { $('#status').textContent = err.message }
  }
}

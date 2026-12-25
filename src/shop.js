export const products = [
  { id: 'mug', name: 'Stoneware mug', category: 'Kitchen', price: 120 },
  { id: 'board', name: 'Oak cutting board', category: 'Kitchen', price: 340 },
  { id: 'lamp', name: 'Desk lamp', category: 'Home', price: 450 },
  { id: 'blanket', name: 'Wool blanket', category: 'Home', price: 690 },
  { id: 'notebook', name: 'Linen notebook', category: 'Desk', price: 95 },
  { id: 'pen', name: 'Brass pen', category: 'Desk', price: 210 },
]

/** Products whose name holds the text, in one category or in all. */
export function find(q = '', category = '') {
  const text = q.trim().toLowerCase()
  return products.filter(p => p.name.toLowerCase().includes(text) && (!category || p.category === category))
}

/** What a cart costs. Lines with an unknown product or a silly count are refused. */
export function total(lines) {
  if (!Array.isArray(lines) || !lines.length) throw new Error('The cart is empty.')
  return lines.reduce((sum, { id, count }) => {
    const p = products.find(p => p.id === id)
    if (!p || !Number.isInteger(count) || count < 1 || count > 99) throw new Error('Check the cart and try again.')
    return sum + p.price * count
  }, 0)
}

export function message({ name, email, text } = {}) {
  const m = { name: String(name ?? '').trim(), email: String(email ?? '').trim(), text: String(text ?? '').trim() }
  if (!m.name || !m.text) throw new Error('Write your name and a message.')
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.email)) throw new Error('Write an email address we can answer.')
  if (m.text.length > 1000) throw new Error('Keep the message under 1000 characters.')
  return m
}

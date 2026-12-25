import { test } from 'node:test'
import assert from 'node:assert/strict'
import { find, message, products, total } from '../src/shop.js'
import { server } from '../server.js'

test('search and category narrow the products', () => {
  assert.deepEqual(find('MUG').map(p => p.id), ['mug'])
  assert.deepEqual(find('', 'Desk').map(p => p.id), ['notebook', 'pen'])
  assert.deepEqual(find('lamp', 'Desk'), [])
})

test('a cart is added up, and a wrong one is refused', () => {
  assert.equal(total([{ id: 'mug', count: 2 }, { id: 'pen', count: 1 }]), 450)
  for (const lines of [[], [{ id: 'nothing', count: 1 }], [{ id: 'mug', count: 0 }]]) assert.throws(() => total(lines))
})

test('a message needs a name, a real email and some text', () => {
  assert.equal(message({ name: ' Kim ', email: 'kim@example.com', text: 'Hi' }).name, 'Kim')
  assert.throws(() => message({ name: 'Kim', email: 'kim', text: 'Hi' }))
})

test('the pages and the API answer', async t => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok))
  t.after(() => server.close())
  const url = `http://127.0.0.1:${server.address().port}`
  for (const page of ['/', '/products.html', '/product.html', '/cart.html', '/contact.html', '/app.js']) assert.equal((await fetch(url + page)).status, 200, page)
  for (const p of products) {
    const pic = await fetch(`${url}/${p.id}.svg`)
    assert.equal(pic.status, 200, p.id)
    assert.equal(pic.headers.get('content-type'), 'image/svg+xml')
    assert.ok(p.description, p.id)
  }
  assert.equal((await fetch(url + '/server.js')).status, 404)
  assert.equal((await (await fetch(url + '/api/products?category=Home')).json()).length, 2)
  const order = await fetch(url + '/api/orders', { method: 'POST', body: '{"lines":[{"id":"lamp","count":1}]}' })
  assert.deepEqual([order.status, await order.json()], [201, { total: 450 }])
  assert.equal((await fetch(url + '/api/messages', { method: 'POST', body: 'not json' })).status, 400)
})

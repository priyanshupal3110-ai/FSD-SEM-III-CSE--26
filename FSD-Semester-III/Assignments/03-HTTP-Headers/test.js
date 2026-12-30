const test = require('node:test');
const assert = require('node:assert/strict');
const server = require('./server');

test('HTTP routes, headers and fallback', async t => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port;
  for (const [route, type, content] of [
    ['/', 'text/plain', /Hello/], ['/about', 'text/html', /<h1>/],
    ['/info?x=1', 'application/json', /"request"/]
  ]) {
    const res = await fetch(url + route);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('content-type').startsWith(type));
    assert.ok(res.headers.get('cache-control'));
    assert.equal(res.headers.get('x-assignment'), '3');
    assert.match(await res.text(), content);
  }
  assert.equal((await fetch(url + '/missing')).status, 404);
  assert.equal((await fetch(url + '/', { method: 'POST' })).status, 404);
});

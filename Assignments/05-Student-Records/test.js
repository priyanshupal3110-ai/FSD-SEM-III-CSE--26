const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('./server');
const connect = require('./db');

test('student CRUD, validation, unique emails and filtering', async t => {
  const db = 'students_test_' + require('node:crypto').randomUUID().replaceAll('-', '');
  await connect('mongodb://127.0.0.1:27017/' + db);
  const server = app.listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === db) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await require('node:events').once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/students';
  async function request(method, path, status, data) {
    const res = await fetch(url + path, {
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    const body = await res.json();
    assert.equal(res.status, status, JSON.stringify(body));
    return body;
  }

  const student = { name: 'Meera', email: 'meera@example.org', age: 19, course: 'CSE' };
  await request('POST', '', 400, { ...student, age: 17 });
  await request('POST', '', 400, { ...student, course: '' });
  const record = await request('POST', '', 201, student);
  assert.ok(record.enrollmentDate);
  const path = '/' + record._id;
  await request('POST', '', 400, { ...student, email: 'MEERA@example.org' });
  await request('GET', '/invalid', 400);
  await request('GET', '?minAge=abc', 400);
  assert.equal((await request('GET', '', 200)).length, 1);
  assert.equal((await request('GET', '?minAge=20', 200)).length, 0);
  await request('PUT', path, 400, { age: 16 });
  await request('PUT', path, 200, { age: 20 });
  assert.equal((await request('GET', path, 200)).age, 20);
  assert.equal((await request('GET', '?minAge=20', 200)).length, 1);
  await request('DELETE', path, 200);
  await request('GET', path, 404);
});

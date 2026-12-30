const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./server');

test('nested bookings, sold out train and cancellation', async t => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await require('node:events').once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/graphql';
  const run = async query => (await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query })
  })).json();

  const search = '{searchTrains(source:"delhi",destination:"Gorakhpur"){availableSeats}}';
  const seats = async () => (await run(search)).data.searchTrains[0].availableSeats;
  const book = 'mutation {bookTicket(input:{trainId:2, passengerId:1, seatClass:AC_2}){pnr}}';
  assert.equal(await seats(), 1);
  assert.equal((await run(book.replace('passengerId:1', 'passengerId:9'))).errors[0].extensions.code, 'UNKNOWN_PASSENGER');
  const pnr = (await run(book)).data.bookTicket.pnr;
  assert.equal(await seats(), 0);
  assert.equal((await run(book)).errors[0].extensions.code, 'SOLD_OUT');
  const ticket = (await run(`{bookingByPNR(pnr:"${pnr}"){train{id} passenger{bookings{pnr}}}}`)).data.bookingByPNR;
  assert.equal(ticket.train.id, '2');
  assert.equal(ticket.passenger.bookings[0].pnr, pnr);
  const cancel = `mutation {cancelTicket(pnr:"${pnr}"){status}}`;
  assert.equal((await run(cancel)).data.cancelTicket.status, 'CANCELLED');
  assert.equal((await run(cancel)).errors[0].extensions.code, 'ALREADY_CANCELLED');
  assert.equal(await seats(), 1);
});

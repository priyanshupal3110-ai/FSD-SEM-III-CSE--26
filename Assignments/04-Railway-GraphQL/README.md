# 04 · Railway booking in GraphQL

Run `npm install`, then `npm start`. Open [GraphiQL](http://127.0.0.1:4000/graphql). Run each block separately. The example data resets on restart. All classes share each train's seat count.

### 1. Find a train and passenger

```graphql
{
  searchTrains(source: "Delhi", destination: "Gorakhpur") {
    id trainNumber name availableSeats
  }
  passengers { id name age }
}
```

### 2. Book the last seat

```graphql
mutation {
  bookTicket(input: {trainId: "2", passengerId: "1", seatClass: AC_3}) {
    pnr status train { availableSeats }
  }
}
```

Choose SLEEPER, AC_3 or AC_2. Repeating this booking returns SOLD_OUT. Use the returned PNR below.

### 3. Inspect the ticket and passenger history

```graphql
{
  bookingByPNR(pnr: "1000000000") {
    status seatClass train { name source destination }
    passenger { name bookings { pnr status } }
  }
}
```

### 4. Restore the seat

```graphql
mutation {
  cancelTicket(pnr: "1000000000") { status train { availableSeats } }
}
```

A second cancellation returns ALREADY_CANCELLED. Run `npm test` to verify this flow independently.

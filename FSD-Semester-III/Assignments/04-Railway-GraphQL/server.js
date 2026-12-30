const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema, GraphQLError } = require('graphql');

const schema = buildSchema(`
  enum SeatClass { SLEEPER AC_3 AC_2 }
  enum BookingStatus { CONFIRMED CANCELLED }
  type Train {
    id: ID!
    trainNumber: String!
    name: String!
    source: String!
    destination: String!
    availableSeats: Int!
  }
  type Passenger {
    id: ID!
    name: String!
    age: Int!
    bookings: [Booking!]!
  }
  type Booking {
    pnr: ID!
    train: Train!
    passenger: Passenger!
    seatClass: SeatClass!
    status: BookingStatus!
  }
  input BookingInput {
    trainId: ID!
    passengerId: ID!
    seatClass: SeatClass!
  }
  type Query {
    searchTrains(source: String!, destination: String!): [Train!]!
    bookingByPNR(pnr: ID!): Booking
    passengers: [Passenger!]!
  }
  type Mutation {
    bookTicket(input: BookingInput!): Booking!
    cancelTicket(pnr: ID!): Booking!
  }
`);

const trains = [
  { id: '1', trainNumber: '12004', name: 'Shatabdi Express', source: 'Delhi', destination: 'Lucknow', availableSeats: 2 },
  { id: '2', trainNumber: '12556', name: 'Gorakhdham Express', source: 'Delhi', destination: 'Gorakhpur', availableSeats: 1 }
];
const tickets = new Map();
let nextPNR = 1000000000;
const passengers = [
  { id: '1', name: 'Asha', age: 21 },
  { id: '2', name: 'Kabir', age: 24 }
];
for (const passenger of passengers) {
  // Resolve history only when requested, so nested selections stay finite.
  passenger.bookings = () => [...tickets.values()].filter(ticket => ticket.passenger === passenger);
}

function fail(code, message) {
  throw new GraphQLError(message, undefined, undefined, undefined, undefined, undefined, { code });
}

function lookup(pnr) {
  const ticket = tickets.get(pnr);
  if (!ticket) fail('UNKNOWN_PNR', 'No booking found for this PNR');
  return ticket;
}

const normalize = city => city.trim().toLowerCase();
const rootValue = {
  passengers,
  searchTrains({ source, destination }) {
    return trains.filter(train => normalize(train.source) === normalize(source)
      && normalize(train.destination) === normalize(destination));
  },
  bookingByPNR: ({ pnr }) => lookup(pnr),
  bookTicket({ input }) {
    const train = trains.find(item => item.id === input.trainId);
    const passenger = passengers.find(item => item.id === input.passengerId);
    if (!train) fail('UNKNOWN_TRAIN', 'Train not found');
    if (!passenger) fail('UNKNOWN_PASSENGER', 'Passenger not found');
    if (train.availableSeats <= 0) fail('SOLD_OUT', 'No seats available');

    const pnr = String(nextPNR++);
    const ticket = { pnr, train, passenger, seatClass: input.seatClass, status: 'CONFIRMED' };
    train.availableSeats--;
    tickets.set(pnr, ticket);
    return ticket;
  },
  cancelTicket({ pnr }) {
    const ticket = lookup(pnr);
    if (ticket.status === 'CANCELLED') fail('ALREADY_CANCELLED', 'Ticket already cancelled');
    ticket.status = 'CANCELLED';
    ticket.train.availableSeats++;
    return ticket;
  }
};

const app = express();
app.use('/graphql', graphqlHTTP({ schema, rootValue, graphiql: true }));
if (require.main === module) {
  const port = Number(process.env.PORT || 4000);
  app.listen(port, '127.0.0.1', () => console.log('GraphiQL at http://127.0.0.1:' + port + '/graphql'));
}
module.exports = app;

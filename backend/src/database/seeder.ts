import { DataSource } from 'typeorm';
import { Event } from '../entities/event.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'eventlook',
  password: process.env.DB_PASSWORD || 'eventlook',
  database: process.env.DB_NAME || 'eventlook',
  entities: [__dirname + '/../entities/*.entity{.ts,.js}'],
  synchronize: false,
});

async function seed() {
  await AppDataSource.initialize();

  const eventRepository = AppDataSource.getRepository(Event);

  const existingEvents = await eventRepository.count();
  if (existingEvents > 0) {
    await AppDataSource.destroy();
    return;
  }

  const events = [
    {
      name: 'Summer Music Festival',
      place: 'Central Park, New York',
      startDate: new Date('2025-07-15T18:00:00'),
      ticketCount: 500,
      ticketPrice: 75.00,
    },
    {
      name: 'Tech Conference 2025',
      place: 'Convention Center, San Francisco',
      startDate: new Date('2025-09-20T09:00:00'),
      ticketCount: 300,
      ticketPrice: 150.00,
    },
    {
      name: 'Jazz Night',
      place: 'Blue Note, Chicago',
      startDate: new Date('2025-06-10T20:00:00'),
      ticketCount: 150,
      ticketPrice: 45.00,
    },
    {
      name: 'Food & Wine Expo',
      place: 'Grand Hall, Los Angeles',
      startDate: new Date('2025-08-05T12:00:00'),
      ticketCount: 400,
      ticketPrice: 60.00,
    },
    {
      name: 'Comedy Show',
      place: 'Laugh Factory, Las Vegas',
      startDate: new Date('2025-11-12T21:00:00'),
      ticketCount: 200,
      ticketPrice: 35.00,
    },
    {
      name: 'Art Exhibition Opening',
      place: 'Modern Art Museum, Boston',
      startDate: new Date('2025-10-01T17:00:00'),
      ticketCount: 100,
      ticketPrice: 25.00,
    },
    {
      name: 'Rock Concert',
      place: 'Stadium Arena, Miami',
      startDate: new Date('2025-12-20T19:00:00'),
      ticketCount: 1000,
      ticketPrice: 95.00,
    },
    {
      name: 'Theater Performance',
      place: 'Broadway Theater, New York',
      startDate: new Date('2025-05-25T19:30:00'),
      ticketCount: 250,
      ticketPrice: 120.00,
    },
  ];

  await eventRepository.save(events);
  await AppDataSource.destroy();
}

seed().catch(() => process.exit(1));


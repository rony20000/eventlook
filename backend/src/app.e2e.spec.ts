import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { Event } from './entities/event.entity';
import { Order } from './entities/order.entity';
import { Ticket } from './entities/ticket.entity';

describe('API Integration Tests (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let testEventId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_HOST || 'localhost',
          port: 5432,
          username: 'eventlook',
          password: 'eventlook',
          database: 'eventlook_test',
          entities: [Event, Order, Ticket],
          synchronize: true,
          dropSchema: true,
        }),
        AppModule,
      ],
    })
      .overrideModule(AppModule)
      .useModule(
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_HOST || 'localhost',
          port: 5432,
          username: 'eventlook',
          password: 'eventlook',
          database: 'eventlook_test',
          entities: [Event, Order, Ticket],
          synchronize: true,
          dropSchema: true,
        }),
      )
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);

    const eventRepository = dataSource.getRepository(Event);
    const testEvent = eventRepository.create({
      name: 'Test Event',
      startDate: new Date('2025-12-31'),
      place: 'Test Place',
      ticketCount: 10,
      ticketPrice: 50,
    });
    const savedEvent = await eventRepository.save(testEvent);
    testEventId = savedEvent.id;
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  describe('GET /events', () => {
    it('should return all events sorted by startDate', async () => {
      const eventRepository = dataSource.getRepository(Event);
      
      await eventRepository.save([
        {
          name: 'Event A',
          startDate: new Date('2025-01-01'),
          place: 'Place A',
          ticketCount: 100,
          ticketPrice: 50,
        },
        {
          name: 'Event B',
          startDate: new Date('2025-02-01'),
          place: 'Place B',
          ticketCount: 200,
          ticketPrice: 75,
        },
      ]);

      const response = await fetch('http://localhost:3001/events');
      const events = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(events)).toBe(true);
      expect(events.length).toBeGreaterThanOrEqual(3);
      
      const dates = events.map((e: any) => new Date(e.startDate).getTime());
      const sortedDates = [...dates].sort((a, b) => a - b);
      expect(dates).toEqual(sortedDates);
    });
  });

  describe('POST /orders', () => {
    it('should create an order successfully', async () => {
      const response = await fetch('http://localhost:3001/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId: testEventId,
          ticketCount: 2,
        }),
      });

      const tickets = await response.json();

      expect(response.status).toBe(201);
      expect(Array.isArray(tickets)).toBe(true);
      expect(tickets).toHaveLength(2);
      expect(tickets[0]).toHaveProperty('id');
      expect(tickets[0]).toHaveProperty('ticketNumber');
      expect(tickets[0].ticketNumber).toMatch(/^TKT-\d+-\d{5}$/);
    });

    it('should return 400 when ticketCount is 0', async () => {
      const response = await fetch('http://localhost:3001/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId: testEventId,
          ticketCount: 0,
        }),
      });

      const error = await response.json();

      expect(response.status).toBe(400);
      expect(error.message).toBe('Ticket count must be greater than 0');
    });

    it('should return 404 when event does not exist', async () => {
      const response = await fetch('http://localhost:3001/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId: '00000000-0000-0000-0000-000000000000',
          ticketCount: 1,
        }),
      });

      const error = await response.json();

      expect(response.status).toBe(404);
      expect(error.message).toBe('Event not found');
    });

    it('should return 400 when requesting more tickets than available', async () => {
      const eventRepository = dataSource.getRepository(Event);
      const event = await eventRepository.findOne({ where: { id: testEventId } });
      
      const response = await fetch('http://localhost:3001/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId: testEventId,
          ticketCount: event!.ticketCount + 100,
        }),
      });

      const error = await response.json();

      expect(response.status).toBe(400);
      expect(error.message).toContain('tickets available');
    });

    it('should decrement ticket count after purchase', async () => {
      const eventRepository = dataSource.getRepository(Event);
      const eventBefore = await eventRepository.findOne({ where: { id: testEventId } });
      const ticketCountBefore = eventBefore!.ticketCount;

      await fetch('http://localhost:3001/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId: testEventId,
          ticketCount: 1,
        }),
      });

      const eventAfter = await eventRepository.findOne({ where: { id: testEventId } });
      const ticketCountAfter = eventAfter!.ticketCount;

      expect(ticketCountAfter).toBe(ticketCountBefore - 1);
    });
  });

  describe('GET /health', () => {
    it('should return OK', async () => {
      const response = await fetch('http://localhost:3001/health');
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.status).toBe('OK');
    });
  });
});


import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

describe('EventsController', () => {
  let controller: EventsController;
  let service: EventsService;

  const mockEventsService = {
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        {
          provide: EventsService,
          useValue: mockEventsService,
        },
      ],
    }).compile();

    controller = module.get<EventsController>(EventsController);
    service = module.get<EventsService>(EventsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return an array of events with formatted prices', async () => {
      const mockEvents = [
        {
          id: '1',
          name: 'Event 1',
          startDate: new Date('2025-01-01'),
          place: 'Place 1',
          ticketCount: 100,
          ticketPrice: '50.00',
        },
        {
          id: '2',
          name: 'Event 2',
          startDate: new Date('2025-02-01'),
          place: 'Place 2',
          ticketCount: 200,
          ticketPrice: '75.50',
        },
      ];

      mockEventsService.findAll.mockResolvedValue(mockEvents);

      const result = await controller.findAll();

      expect(result).toEqual([
        {
          id: '1',
          name: 'Event 1',
          startDate: new Date('2025-01-01'),
          place: 'Place 1',
          ticketCount: 100,
          ticketPrice: 50.0,
        },
        {
          id: '2',
          name: 'Event 2',
          startDate: new Date('2025-02-01'),
          place: 'Place 2',
          ticketCount: 200,
          ticketPrice: 75.5,
        },
      ]);
      expect(mockEventsService.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return an empty array when no events exist', async () => {
      mockEventsService.findAll.mockResolvedValue([]);

      const result = await controller.findAll();

      expect(result).toEqual([]);
      expect(mockEventsService.findAll).toHaveBeenCalledTimes(1);
    });

    it('should convert decimal ticketPrice to number', async () => {
      const mockEvents = [
        {
          id: '1',
          name: 'Event 1',
          startDate: new Date('2025-01-01'),
          place: 'Place 1',
          ticketCount: 100,
          ticketPrice: '99.99',
        },
      ];

      mockEventsService.findAll.mockResolvedValue(mockEvents);

      const result = await controller.findAll();

      expect(result[0].ticketPrice).toBe(99.99);
      expect(typeof result[0].ticketPrice).toBe('number');
    });
  });
});


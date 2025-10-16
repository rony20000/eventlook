import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventsService } from './events.service';
import { Event } from '../entities/event.entity';

describe('EventsService', () => {
  let service: EventsService;
  let repository: Repository<Event>;

  const mockEventRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        {
          provide: getRepositoryToken(Event),
          useValue: mockEventRepository,
        },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
    repository = module.get<Repository<Event>>(getRepositoryToken(Event));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return an array of events sorted by startDate', async () => {
      const mockEvents = [
        {
          id: '1',
          name: 'Event 1',
          startDate: new Date('2025-01-01'),
          place: 'Place 1',
          ticketCount: 100,
          ticketPrice: 50,
        },
        {
          id: '2',
          name: 'Event 2',
          startDate: new Date('2025-02-01'),
          place: 'Place 2',
          ticketCount: 200,
          ticketPrice: 75,
        },
      ];

      mockEventRepository.find.mockResolvedValue(mockEvents);

      const result = await service.findAll();

      expect(result).toEqual(mockEvents);
      expect(mockEventRepository.find).toHaveBeenCalledWith({
        order: {
          startDate: 'ASC',
        },
      });
      expect(mockEventRepository.find).toHaveBeenCalledTimes(1);
    });

    it('should return an empty array when no events exist', async () => {
      mockEventRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
      expect(mockEventRepository.find).toHaveBeenCalledTimes(1);
    });
  });
});


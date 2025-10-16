import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order } from '../entities/order.entity';
import { Ticket } from '../entities/ticket.entity';
import { Event } from '../entities/event.entity';

describe('OrdersService', () => {
  let service: OrdersService;
  let dataSource: DataSource;

  const mockEvent = {
    id: 'event-1',
    name: 'Test Event',
    startDate: new Date('2025-01-01'),
    place: 'Test Place',
    ticketCount: 100,
    ticketPrice: 50,
  };

  const mockManager = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const mockDataSource = {
    transaction: jest.fn((callback) => callback(mockManager)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    dataSource = module.get<DataSource>(DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrder', () => {
    it('should create an order with tickets successfully', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 2,
      };

      const mockOrder = {
        id: 'order-1',
        orderNumber: 'ORD-123',
        eventId: 'event-1',
      };

      const mockTickets = [
        { id: 'ticket-1', ticketNumber: 'TKT-1', orderId: 'order-1' },
        { id: 'ticket-2', ticketNumber: 'TKT-2', orderId: 'order-1' },
      ];

      mockManager.findOne.mockResolvedValue({ ...mockEvent });
      mockManager.save.mockResolvedValue(mockOrder);
      mockManager.create.mockImplementation((entity, data) => {
        if (entity === Order) {
          return mockOrder;
        }
        return mockTickets[0];
      });

      jest.spyOn(service as any, 'mockPaymentVerification').mockResolvedValue(undefined);

      const result = await service.createOrder(createOrderDto);

      expect(mockManager.findOne).toHaveBeenCalledWith(Event, {
        where: { id: 'event-1' },
        lock: { mode: 'pessimistic_write' },
      });
      expect(mockManager.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw BadRequestException when ticketCount is 0 or negative', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 0,
      };

      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        'Ticket count must be greater than 0',
      );
    });

    it('should throw NotFoundException when event does not exist', async () => {
      const createOrderDto = {
        eventId: 'non-existent',
        ticketCount: 2,
      };

      mockManager.findOne.mockResolvedValue(null);

      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        'Event not found',
      );
    });

    it('should throw BadRequestException when event is sold out', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 1,
      };

      mockManager.findOne.mockResolvedValue({
        ...mockEvent,
        ticketCount: 0,
      });

      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        'Event is sold out',
      );
    });

    it('should throw BadRequestException when requesting more tickets than available', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 150,
      };

      mockManager.findOne.mockResolvedValue({
        ...mockEvent,
        ticketCount: 100,
      });

      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        'Only 100 tickets available',
      );
    });

    it('should decrement ticket count after successful purchase', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 5,
      };

      const eventWithTickets = { ...mockEvent, ticketCount: 100 };
      mockManager.findOne.mockResolvedValue(eventWithTickets);
      mockManager.save.mockResolvedValue({});
      mockManager.create.mockReturnValue({});

      jest.spyOn(service as any, 'mockPaymentVerification').mockResolvedValue(undefined);

      await service.createOrder(createOrderDto);

      expect(eventWithTickets.ticketCount).toBe(95);
      expect(mockManager.save).toHaveBeenCalledWith(Event, eventWithTickets);
    });

    it('should handle payment verification failure', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 2,
      };

      mockManager.findOne.mockResolvedValue({ ...mockEvent });
      jest
        .spyOn(service as any, 'mockPaymentVerification')
        .mockRejectedValue(new BadRequestException('Payment verification failed'));

      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        'Payment verification failed',
      );
    });
  });

  describe('generateOrderNumber', () => {
    it('should generate unique order numbers', () => {
      const orderNumber1 = (service as any).generateOrderNumber();
      const orderNumber2 = (service as any).generateOrderNumber();

      expect(orderNumber1).toMatch(/^ORD-\d+-\d{4}$/);
      expect(orderNumber2).toMatch(/^ORD-\d+-\d{4}$/);
      expect(orderNumber1).not.toBe(orderNumber2);
    });
  });

  describe('generateTicketNumber', () => {
    it('should generate unique ticket numbers', () => {
      const ticketNumber1 = (service as any).generateTicketNumber();
      const ticketNumber2 = (service as any).generateTicketNumber();

      expect(ticketNumber1).toMatch(/^TKT-\d+-\d{5}$/);
      expect(ticketNumber2).toMatch(/^TKT-\d+-\d{5}$/);
      expect(ticketNumber1).not.toBe(ticketNumber2);
    });
  });
});


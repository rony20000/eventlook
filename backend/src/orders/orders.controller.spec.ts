import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

describe('OrdersController', () => {
  let controller: OrdersController;
  let service: OrdersService;

  const mockOrdersService = {
    createOrder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        {
          provide: OrdersService,
          useValue: mockOrdersService,
        },
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
    service = module.get<OrdersService>(OrdersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an order and return tickets', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 2,
      };

      const mockOrder = {
        id: 'order-1',
        orderNumber: 'ORD-123',
        eventId: 'event-1',
        tickets: [
          { id: 'ticket-1', ticketNumber: 'TKT-1' },
          { id: 'ticket-2', ticketNumber: 'TKT-2' },
        ],
      };

      mockOrdersService.createOrder.mockResolvedValue(mockOrder);

      const result = await controller.create(createOrderDto);

      expect(result).toEqual([
        { id: 'ticket-1', ticketNumber: 'TKT-1' },
        { id: 'ticket-2', ticketNumber: 'TKT-2' },
      ]);
      expect(mockOrdersService.createOrder).toHaveBeenCalledWith(createOrderDto);
      expect(mockOrdersService.createOrder).toHaveBeenCalledTimes(1);
    });

    it('should return single ticket for single ticket purchase', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 1,
      };

      const mockOrder = {
        id: 'order-1',
        orderNumber: 'ORD-123',
        eventId: 'event-1',
        tickets: [{ id: 'ticket-1', ticketNumber: 'TKT-1' }],
      };

      mockOrdersService.createOrder.mockResolvedValue(mockOrder);

      const result = await controller.create(createOrderDto);

      expect(result).toEqual([{ id: 'ticket-1', ticketNumber: 'TKT-1' }]);
      expect(result).toHaveLength(1);
    });

    it('should throw BadRequestException when ticketCount is invalid', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 0,
      };

      mockOrdersService.createOrder.mockRejectedValue(
        new BadRequestException('Ticket count must be greater than 0'),
      );

      await expect(controller.create(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(controller.create(createOrderDto)).rejects.toThrow(
        'Ticket count must be greater than 0',
      );
    });

    it('should throw NotFoundException when event does not exist', async () => {
      const createOrderDto = {
        eventId: 'non-existent',
        ticketCount: 2,
      };

      mockOrdersService.createOrder.mockRejectedValue(
        new NotFoundException('Event not found'),
      );

      await expect(controller.create(createOrderDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(controller.create(createOrderDto)).rejects.toThrow(
        'Event not found',
      );
    });

    it('should throw BadRequestException when event is sold out', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 1,
      };

      mockOrdersService.createOrder.mockRejectedValue(
        new BadRequestException('Event is sold out'),
      );

      await expect(controller.create(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(controller.create(createOrderDto)).rejects.toThrow(
        'Event is sold out',
      );
    });

    it('should throw BadRequestException when requesting more tickets than available', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 150,
      };

      mockOrdersService.createOrder.mockRejectedValue(
        new BadRequestException('Only 100 tickets available'),
      );

      await expect(controller.create(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(controller.create(createOrderDto)).rejects.toThrow(
        'Only 100 tickets available',
      );
    });

    it('should handle payment verification failure', async () => {
      const createOrderDto = {
        eventId: 'event-1',
        ticketCount: 2,
      };

      mockOrdersService.createOrder.mockRejectedValue(
        new BadRequestException('Payment verification failed'),
      );

      await expect(controller.create(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(controller.create(createOrderDto)).rejects.toThrow(
        'Payment verification failed',
      );
    });
  });
});


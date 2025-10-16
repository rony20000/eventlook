import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Order } from '../entities/order.entity';
import { Ticket } from '../entities/ticket.entity';
import { Event } from '../entities/event.entity';
import { CreateOrderDto } from '../dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private dataSource: DataSource) {}

  async createOrder(createOrderDto: CreateOrderDto): Promise<Order> {
    const { eventId, ticketCount } = createOrderDto;

    if (ticketCount <= 0) {
      throw new BadRequestException('Ticket count must be greater than 0');
    }

    return await this.dataSource.transaction(async (manager) => {
      const event = await manager.findOne(Event, {
        where: { id: eventId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      if (event.ticketCount === 0) {
        throw new BadRequestException('Event is sold out');
      }

      if (event.ticketCount < ticketCount) {
        throw new BadRequestException(
          `Only ${event.ticketCount} tickets available`,
        );
      }

      await this.mockPaymentVerification();

      event.ticketCount -= ticketCount;
      await manager.save(Event, event);

      const order = manager.create(Order, {
        orderNumber: this.generateOrderNumber(),
        eventId: event.id,
      });
      await manager.save(Order, order);

      const tickets = [];
      for (let i = 0; i < ticketCount; i++) {
        const ticket = manager.create(Ticket, {
          ticketNumber: this.generateTicketNumber(),
          orderId: order.id,
        });
        tickets.push(ticket);
      }
      await manager.save(Ticket, tickets);

      order.tickets = tickets;
      order.event = event;

      return order;
    });
  }

  private async mockPaymentVerification(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (Math.random() < 0.05) {
      throw new BadRequestException('Payment verification failed');
    }
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `ORD-${timestamp}-${random}`;
  }

  private generateTicketNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 100000)
      .toString()
      .padStart(5, '0');
    return `TKT-${timestamp}-${random}`;
  }
}


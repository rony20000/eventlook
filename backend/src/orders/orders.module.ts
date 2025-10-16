import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { Order } from '../entities/order.entity';
import { Ticket } from '../entities/ticket.entity';
import { Event } from '../entities/event.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, Ticket, Event])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}


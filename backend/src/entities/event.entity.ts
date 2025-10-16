import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Order } from './order.entity';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column()
  name: string;

  @Column()
  place: string;

  @Column({ type: 'int' })
  ticketCount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  ticketPrice: number;

  @OneToMany(() => Order, (order) => order.event)
  orders: Order[];
}


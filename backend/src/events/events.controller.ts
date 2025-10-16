import { Controller, Get } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventResponseDto } from '../dto/event-response.dto';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  async findAll(): Promise<EventResponseDto[]> {
    const events = await this.eventsService.findAll();
    return events.map((event) => ({
      id: event.id,
      startDate: event.startDate,
      name: event.name,
      place: event.place,
      ticketCount: event.ticketCount,
      ticketPrice: Number(event.ticketPrice),
    }));
  }
}


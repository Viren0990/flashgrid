import { createZodDto } from "nestjs-zod";
import { EventSchema } from "./schemas/event";

export * from './schemas/event';

export class EventDto extends createZodDto(EventSchema) { }

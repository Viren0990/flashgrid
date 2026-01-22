import { z } from "zod";

export const EventSchema = z.object({
    name: z.string(),
    totalTickets: z.number(),
    date: z.coerce.date(),
});

export type Event = z.infer<typeof EventSchema>;

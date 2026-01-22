import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import Redis from 'ioredis';

@WebSocketGateway({
    cors: {
        origin: '*',
    },
})

export class EventsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private subscriberClient: Redis;

    constructor() {
        this.subscriberClient = new Redis({
            host: 'localhost',
            port: 6379,
        });
    }

    afterInit(server: Server) {
        console.log('WebSocket server initialized');

        this.subscriberClient.subscribe('reservation_updates');

        this.subscriberClient.on('message', (channel, message) => {
            console.log(`Message received on channel ${channel}: ${message}`);
            this.handleRedisMessage(channel, message);
        });
    }

    handleRedisMessage(channel: string, message: string) {
        const parsedMessage = JSON.parse(message);

        console.log(`📢 Received Redis Event:`, parsedMessage);
        try {
            this.server.emit(channel, parsedMessage);
        } catch (error) {
            console.error('Error parsing Redis message:', error);
        }
    }

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
    }
}
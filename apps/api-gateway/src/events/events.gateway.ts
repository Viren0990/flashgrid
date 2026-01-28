import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage, // 👈 Added
    MessageBody,      // 👈 Added
    ConnectedSocket   // 👈 Added
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import Redis from 'ioredis';
import * as jwt from 'jsonwebtoken';

@WebSocketGateway({
    cors: {
        origin: 'http://localhost:3000',
        credentials: true,
    },
})
export class EventsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly subscriberClient: Redis;

    constructor() {
        this.subscriberClient = new Redis({
            host: 'localhost',
            port: 6379,
        });
    }

    afterInit(server: Server) {
        //console.log('✅ WebSocket server initialized');

    
        this.subscriberClient.subscribe('reservation_updates');
        
        this.subscriberClient.subscribe('simulation_updates');

        this.subscriberClient.on('message', (channel, message) => {
            if (channel === 'reservation_updates') {
                this.handleRedisMessage(channel, message);
            } 
          
            else if (channel === 'simulation_updates') {
                this.broadcastStats(message);
            }
        });
    }

    broadcastStats(message: string) {
        try {
            const stats = JSON.parse(message);
            this.server.to('admin_room').emit('stats_update', stats);
        } catch (error) {
            console.error('Error parsing stats:', error);
        }
    }

    
    @SubscribeMessage('join_admin')
    handleJoinAdmin(@ConnectedSocket() client: Socket) {
        client.join('admin_room');
        // console.log(`👨‍💻 Client ${client.id} joined admin dashboard`);
        return { status: 'Joined Admin Room' };
    }

   
    handleRedisMessage(channel: string, message: string) {
        try {
            const parsedMessage = JSON.parse(message);
            if (parsedMessage.userId) {
                console.log(`🎯 Sending update to User ${parsedMessage.userId}`);
                this.server.to(`user-${parsedMessage.userId}`).emit('reservation_update', parsedMessage);
            } else {
                console.log('⚠️ Message received without userId:', parsedMessage);
            }
        } catch (error) {
            console.error('Error parsing Redis message:', error);
        }
    }

    
    handleConnection(client: Socket) {
        try {
            const cookieString = client.handshake.headers.cookie;
            if (!cookieString) {
                console.log(`❌ Connection rejected: No cookies (ID: ${client.id})`);
                client.disconnect();
                return;
            }

            const sessionCookie = cookieString
                .split('; ')
                .find((row) => row.startsWith('session='))
                ?.split('=')[1];

            if (!sessionCookie) {
                console.log(`❌ Connection rejected: No session token (ID: ${client.id})`);
                client.disconnect();
                return;
            }

            const payload = jwt.verify(sessionCookie, process.env.JWT_SECRET || 'secret') as any;
            const userId = payload.sub;

            if (!userId) {
                client.disconnect();
                return;
            }

            client.join(`user-${userId}`);
            console.log(`✅ User ${userId} connected and joined room 'user-${userId}'`);

        } catch (err) {
            console.log('❌ Connection rejected: Invalid token');
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
    }
}
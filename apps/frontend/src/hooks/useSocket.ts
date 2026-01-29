"use client";

import { useEffect, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";


type ReservationUpdate = {
    status: "RESERVED" | "SOLD_OUT" | "ERROR" | "EXPIRED";
    message: string;
    eventId: string;
    expiresAt?: number;
};

export const useSocket = (eventId: string) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [reservationStatus, setReservationStatus] = useState<ReservationUpdate | null>(null);

    useEffect(() => {
        const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000", {
            withCredentials: true, 
            transports: ["websocket"], 
        });

        socketInstance.on("connect", () => {
            console.log("🟢 Connected to Socket Gateway");
            setIsConnected(true);
        });

        socketInstance.on("disconnect", () => {
            console.log("🔴 Disconnected");
            setIsConnected(false);
        });

    
        socketInstance.on("reservation_update", (data: ReservationUpdate) => {
            console.log("📩 Received Update:", data);

       
            if (data.eventId === eventId) {
                setReservationStatus(data);
            }
        });

        setSocket(socketInstance);

  
        return () => {
            socketInstance.disconnect();
        };
    }, [eventId]);

    const resetStatus = useCallback(() => {
        setReservationStatus(null);
    }, []);

    return { socket, isConnected, reservationStatus, setReservationStatus, resetStatus };
};
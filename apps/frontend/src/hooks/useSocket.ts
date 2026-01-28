"use client";

import { useEffect, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";

// Define the shape of the messages your Worker sends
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
        // 1. Connect to the Gateway
        // The "session" cookie is automatically sent by the browser!
        const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000", {
            withCredentials: true, // CRITICAL: This sends the HTTP-Only cookie
            transports: ["websocket"], // Force WebSocket to avoid polling issues
        });

        socketInstance.on("connect", () => {
            console.log("🟢 Connected to Socket Gateway");
            setIsConnected(true);
        });

        socketInstance.on("disconnect", () => {
            console.log("🔴 Disconnected");
            setIsConnected(false);
        });

        // 2. Listen for the specific event from the Gateway
        // Recall: The Gateway emits 'reservation_update' when it gets a Redis message for this user
        socketInstance.on("reservation_update", (data: ReservationUpdate) => {
            console.log("📩 Received Update:", data);

            // Only update state if the message is for THIS event
            if (data.eventId === eventId) {
                setReservationStatus(data);
            }
        });

        setSocket(socketInstance);

        // Cleanup on unmount
        return () => {
            socketInstance.disconnect();
        };
    }, [eventId]);

    // Helper to reset status (e.g. if user tries again)
    const resetStatus = useCallback(() => {
        setReservationStatus(null);
    }, []);

    return { socket, isConnected, reservationStatus, setReservationStatus, resetStatus };
};
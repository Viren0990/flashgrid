"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Check, Ticket, AlertCircle, Loader2, Timer, CreditCard, BadgeCheck, Download } from "lucide-react";
import { useSocket } from "@/hooks/useSocket";


interface EventBookingCardProps {
    price: number;
    totalTickets: number;
    eventId: string;
}

export function EventBookingCard({ price, totalTickets, eventId }: Readonly<EventBookingCardProps>) {
    const [isQueued, setIsQueued] = useState(false);
    const [isPaying, setIsPaying] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isConfirmed, setIsConfirmed] = useState(false); // 👈 New: Local success state
    const [paymentError, setPaymentError] = useState<string | null>(null); // 👈 New: Inline error handling
    const [timeLeft, setTimeLeft] = useState<number | null>(null);

    // const router = useRouter(); 

    const { isConnected, reservationStatus, setReservationStatus } = useSocket(eventId);

    // 🔄 HYDRATION: Check for existing reservation on mount
    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reservations/status/${eventId}`, {
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                });

                if (res.ok) {
                    const data = await res.json();

                    // If backend says "BOOKED" or "CONFIRMED", we can show the success screen directly
                    if (data.status === "CONFIRMED" || data.status === "BOOKED") {
                        setIsConfirmed(true);
                        setIsLoading(false);
                        return;
                    }

                    if (data.status === "RESERVED" || data.status === "EXPIRED") {
                        console.log("🔄 Restoring session:", data);
                        setReservationStatus({
                            status: data.status,
                            eventId: eventId,
                            message: "Session restored",
                            expiresAt: data.expiresAt
                        });
                    }
                }
            } catch (e) {
                console.error("Failed to restore state", e);
            } finally {
                setIsLoading(false);
            }
        };

        fetchStatus();
    }, [eventId, setReservationStatus]);

    // ⏱️ TIMER LOGIC
    useEffect(() => {
        if (reservationStatus?.status === "RESERVED" && reservationStatus.expiresAt && !isConfirmed) {
            const interval = setInterval(() => {
                const now = Date.now();
                const diff = Math.max(0, Math.floor((reservationStatus.expiresAt! - now) / 1000));
                setTimeLeft(diff);

                if (diff <= 0) clearInterval(interval);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [reservationStatus, isConfirmed]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, "0")}`;
    };

    // 1. QUEUE REQUEST
    const handleReserve = async () => {
        setIsQueued(true);
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reservations/reserve-ticket/${eventId}`, {
                method: "POST",
                credentials: "include"
            });
        } catch (e) {
            setIsQueued(false);
            // You could set an inline error state here if needed
        }
    };

    // 2. PAYMENT REQUEST
    const handlePayment = async () => {
        setIsPaying(true);
        setPaymentError(null);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payments/process`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    eventId,
                    amount: price
                }),
                credentials: "include"
            });

            if (res.ok) {
                // ✅ Success: Update local state immediately to show UI
                setIsConfirmed(true);
                // Optionally update global socket status if your app relies on it, 
                // though the UI is now driven by `isConfirmed`
            } else {
                setPaymentError("Payment failed. Please try again.");
            }
        } catch (e) {
            setPaymentError("An error occurred during processing.");
        } finally {
            setIsPaying(false);
        }
    };

    // 🎨 RENDER STATES

    // 0. LOADING
    if (isLoading) {
        return (
            <div className="sticky top-24">
                <Card className="shadow-lg border-muted">
                    <CardContent className="p-12 flex justify-center items-center gap-2">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        <span className="text-muted-foreground text-sm">Checking status...</span>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // ✅ A. CONFIRMED (New Success UI)
    if (isConfirmed) {
        return (
            <div className="sticky top-24">
                <Card className="border-green-500 bg-green-50/50 shadow-xl animate-in fade-in zoom-in-95 duration-300">
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-2">
                            <BadgeCheck className="h-10 w-10 text-green-600" />
                        </div>
                        <CardTitle className="text-green-800 text-xl">Payment Successful!</CardTitle>
                        <CardDescription className="text-green-700">
                            Your ticket has been confirmed.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-white p-4 rounded-lg border border-green-100 flex flex-col items-center gap-1">
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Ticket ID</span>
                            <span className="font-mono text-lg font-bold text-foreground">#TKT-{eventId.slice(0, 6).toUpperCase()}</span>
                        </div>
                        <Button className="w-full bg-green-600 hover:bg-green-700">
                            <Download className="mr-2 h-4 w-4" /> Download Ticket
                        </Button>
                    </CardContent>
                    <CardFooter className="justify-center pt-0">
                        <Button variant="link" className="text-green-700 text-xs" onClick={() => window.location.reload()}>
                            Book another ticket
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    // B. EXPIRED
    if (reservationStatus?.status === "EXPIRED" || (timeLeft !== null && timeLeft <= 0 && reservationStatus?.status === "RESERVED")) {
        return (
            <div className="sticky top-24">
                <Card className="border-red-300 bg-red-50">
                    <CardHeader>
                        <CardTitle className="text-red-700 flex items-center gap-2">
                            <Timer className="h-6 w-6" /> Time Expired
                        </CardTitle>
                        <CardDescription className="text-red-600">
                            You missed the reservation window.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={() => window.location.reload()}
                            variant="outline"
                            className="w-full border-red-200 hover:bg-red-100 text-red-700"
                        >
                            Try Again
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // C. RESERVED (Show Timer + Pay Button)
    if (reservationStatus?.status === "RESERVED") {
        return (
            <div className="sticky top-24">
                <Card className="border-blue-500 bg-blue-50/30 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-blue-700 flex items-center gap-2">
                                    <Check className="h-5 w-5" /> Spot Reserved
                                </CardTitle>
                                <CardDescription className="text-blue-800/80 font-medium mt-1">
                                    Complete payment to confirm.
                                </CardDescription>
                            </div>
                            <div className="bg-white px-3 py-1 rounded-md text-blue-800 font-mono font-bold text-lg border border-blue-100 shadow-sm">
                                {timeLeft !== null ? formatTime(timeLeft) : "--:--"}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {paymentError && (
                            <div className="p-3 bg-red-100 border border-red-200 rounded-md flex items-center gap-2 text-sm text-red-700">
                                <AlertCircle className="h-4 w-4" />
                                {paymentError}
                            </div>
                        )}

                        <Button
                            onClick={handlePayment}
                            disabled={isPaying}
                            className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg shadow-md transition-all"
                        >
                            {isPaying ? (
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            ) : (
                                <CreditCard className="mr-2 h-5 w-5" />
                            )}
                            Pay Now ${price}
                        </Button>
                        <p className="text-center text-xs text-muted-foreground mt-2">
                            Secure payment processing
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // D. SOLD OUT
    if (reservationStatus?.status === "SOLD_OUT") {
        return (
            <div className="sticky top-24">
                <Card className="border-muted bg-muted/50">
                    <CardContent className="pt-6 text-center text-muted-foreground">
                        <AlertCircle className="h-10 w-10 mx-auto mb-2 opacity-50" />
                        <h3 className="font-bold text-lg">Sold Out</h3>
                        <p className="text-sm">We are sorry, no tickets left.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // E. DEFAULT (Queue Button)
    return (
        <div className="sticky top-24">
            <Card className="shadow-lg border-muted overflow-hidden">
                <CardHeader className="bg-primary/5 pb-6">
                    <CardTitle>Reserve Your Spot</CardTitle>
                    <CardDescription>
                        {isConnected ? "🟢 Live Updates Active" : "Connecting..."}
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                    <div className="flex justify-between items-baseline">
                        <span className="text-3xl font-bold text-foreground">${price}</span>
                        <span className="text-muted-foreground text-sm">per person</span>
                    </div>

                    <Button
                        onClick={handleReserve}
                        disabled={isQueued || !isConnected}
                        className="w-full h-12 text-lg font-semibold"
                        size="lg"
                    >
                        {isQueued ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                In Queue...
                            </>
                        ) : (
                            <>
                                <Ticket className="mr-2 h-5 w-5" />
                                Book Ticket
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
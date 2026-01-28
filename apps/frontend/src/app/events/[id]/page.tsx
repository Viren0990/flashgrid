import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { EventHero } from "@/components/events/EventHero";
import { EventAbout } from "@/components/events/EventAbout";
import { EventSchedule } from "@/components/events/EventSchedule";
import { EventBookingCard } from "@/components/events/EventBookingCard";

export default async function EventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('session');

    if (!sessionToken) {
        redirect(`/auth/signin?callbackUrl=/events/${id}`);
    }

    let event = null;
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/events/${id}`,
            {
                headers: {
                    Cookie: `session=${sessionToken.value}`
                },
                cache: 'no-store'
            }
        );
        if (response.ok) {
            event = await response.json();
        }
    } catch (error) {
        console.error("Failed to fetch event", error);
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Navbar />
                <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                    <h1 className="text-3xl font-bold mb-4">Event Not Found</h1>
                    <p className="text-muted-foreground mb-6">The event you are looking for does not exist or has been removed.</p>
                    <Link href="/events">
                        <Button>Return to Events</Button>
                    </Link>
                </div>
            </div>
        );
    }

    // Helper to get a consistent color
    const getPlaceholderColor = (id: string | number) => {
        const colors = [
            "from-indigo-900 to-slate-900",
            "from-slate-800 to-gray-900",
            "from-rose-900 to-indigo-950",
            "from-violet-900 to-fuchsia-950",
            "from-emerald-900 to-teal-950",
            "from-orange-900 to-red-950",
            "from-blue-900 to-cyan-950",
        ];
        const index = typeof id === 'number' ? id : String(id).charCodeAt(0);
        return colors[index % colors.length] || colors[0];
    };

    const gradientClass = getPlaceholderColor(event.id);

    // Mock Data for visual appeal
    const mockPrice = 149;
    const mockLocation = "Grand Convention Center, Tech City";
    const mockTime = "10:00 AM - 06:00 PM";
    const mockDescription = `Join us for ${event.name}, the premier gathering for enthusiasts and professionals alike. experience a day filled with insightful keynotes, hands-on workshops, and unparalleled networking opportunities. Whether you're looking to stay ahead of the curve, meet industry leaders, or simply enjoy a day of community and learning, this event has something for everyone.

    Our carefully curated agenda features top-tier speakers who are shaping the future of the industry. Don't miss this opportunity to be part of the conversation and drive innovation forward. Secure your spot today and prepare for an unforgettable experience.`;

    const schedule = [
        { time: "09:00 AM", title: "Registration & Breakfast", desc: "Pick up your badge and grab some coffee." },
        { time: "10:00 AM", title: "Opening Keynote", desc: "Visionary insights from our keynote speaker." },
        { time: "12:00 PM", title: "Networking Lunch", desc: "Connect with peers over a gourmet meal." },
        { time: "02:00 PM", title: "Interactive Workshops", desc: "Deep dive sessions on specific topics." },
        { time: "05:00 PM", title: "Closing Remarks & Mixer", desc: "Wrap up the day with drinks and conversation." },
    ];

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <EventHero
                eventName={event.name}
                eventDate={event.date}
                location={mockLocation}
                time={mockTime}
                gradientClass={gradientClass}
            />

            {/* Main Content */}
            <main className="container mx-auto px-4 md:px-6 py-12 flex-grow">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                    {/* Left Column: Details & Agenda */}
                    <div className="lg:col-span-2 space-y-12">
                        <EventAbout description={mockDescription} />
                        <EventSchedule schedule={schedule} />
                    </div>

                    {/* Right Column: Booking Card (Sticky) */}
                    <div className="lg:col-span-1">
                        <EventBookingCard price={mockPrice} eventId={event.id} totalTickets={event.totalTickets} />
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-background py-12 border-t mt-auto">
                <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
                    <p>&copy; {new Date().getFullYear()} FlashGrids. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

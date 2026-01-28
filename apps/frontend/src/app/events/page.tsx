import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, MapPin, Ticket } from "lucide-react";
import Link from "next/link";

export default async function Page() {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('session')

    if (!sessionToken) {
        redirect('/auth/signin')
    }

    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/events`,
        {
            headers: {
                Cookie: `session=${sessionToken.value}`
            },
            cache: 'no-store'
        }
    )
    const events = await response.json()

    // Helper to get a consistent color based on string length or id (simple hash)
    const getPlaceholderColor = (id: string | number) => {
        const colors = [
            "bg-indigo-900",
            "bg-slate-800",
            "bg-rose-900",
            "bg-violet-900",
            "bg-emerald-900",
            "bg-orange-900",
            "bg-blue-900",
            "bg-fuchsia-900"
        ];
        const index = typeof id === 'number' ? id : String(id).charCodeAt(0);
        return colors[index % colors.length] || colors[0];
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            {/* Hero Section */}
            <section className="relative w-full bg-primary py-20 md:py-32 overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute right-0 top-0 h-[500px] w-[500px] bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute left-0 bottom-0 h-[300px] w-[300px] bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
                </div>

                <div className="container relative z-10 mx-auto px-4 md:px-6 text-center">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-white mb-6">
                        Discover Events
                    </h1>
                    <p className="mx-auto max-w-[700px] text-lg text-white/80 mb-8">
                        Browse upcoming concerts, conferences, and exhibitions.
                    </p>
                </div>
            </section>

            {/* Events Grid Section */}
            <section className="py-16 flex-grow">
                <div className="container mx-auto px-4 md:px-6">
                    {events && events.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {events.map((event: any) => (
                                <Link href={`/events/${event.id}`} key={event.id} className="block h-full">
                                    <Card className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow group flex flex-col h-full cursor-pointer">
                                        <div className={`h-48 w-full ${getPlaceholderColor(event.id)} relative`}>
                                            <div className="absolute inset-0 flex items-center justify-center text-white/20 font-bold text-4xl select-none">
                                                {event.name ? event.name[0].toUpperCase() : 'E'}
                                            </div>
                                        </div>
                                        <CardContent className="p-6 flex flex-col flex-grow">
                                            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                                                {event.name}
                                            </h3>
                                            <div className="space-y-4 text-sm text-muted-foreground flex-grow">
                                                <div className="flex items-center">
                                                    <Calendar className="mr-3 h-4 w-4 text-primary" />
                                                    {event.date ? new Date(event.date).toLocaleDateString(undefined, {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    }) : 'Date TBA'}
                                                </div>
                                                {event.location && (
                                                    <div className="flex items-center">
                                                        <MapPin className="mr-3 h-4 w-4 text-primary" />
                                                        {event.location}
                                                    </div>
                                                )}
                                                {/* If description exists, we could show it here */}
                                            </div>
                                            <div className="mt-6">
                                                <Button className="w-full" variant="default">
                                                    <Ticket className="mr-2 h-4 w-4" />
                                                    View Details
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                                <Calendar className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-xl font-semibold text-foreground">No events found</h3>
                            <p className="text-muted-foreground mt-2">Check back later for new upcoming events.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-background py-12 border-t mt-auto">
                <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
                    <p>&copy; {new Date().getFullYear()} FlashGrids. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
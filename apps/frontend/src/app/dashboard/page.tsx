import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, MapPin, ArrowRight, Music, Mic, Briefcase, Palette } from "lucide-react";
import Image from "next/image";

export default function Dashboard() {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            {/* Hero Section */}
            <section className="relative w-full bg-primary py-24 md:py-32 lg:py-40 overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute right-0 top-0 h-[500px] w-[500px] bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute left-0 bottom-0 h-[300px] w-[300px] bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
                </div>

                <div className="container relative z-10 mx-auto px-4 md:px-6 text-center">
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter text-white mb-6">
                        Seamless Event Experiences
                    </h1>
                    <p className="mx-auto max-w-[700px] text-lg md:text-xl text-white/80 mb-10">
                        Discover, book, and manage your favorite events with FlashGrids. The fastest way to secure your spot.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold h-12 px-8 text-base">
                            Browse Events
                        </Button>
                        <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 h-12 px-8 text-base">
                            Create Event
                        </Button>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-12 bg-muted/30">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold tracking-tight text-foreground">Explore Categories</h2>
                        <Button variant="link" className="text-primary">View All <ArrowRight className="ml-2 h-4 w-4" /></Button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { name: "Music", icon: Music, color: "bg-blue-100 text-blue-600" },
                            { name: "Comedy", icon: Mic, color: "bg-purple-100 text-purple-600" },
                            { name: "Business", icon: Briefcase, color: "bg-slate-100 text-slate-600" },
                            { name: "Arts", icon: Palette, color: "bg-pink-100 text-pink-600" }
                        ].map((cat, i) => (
                            <div key={i} className="flex flex-col items-center justify-center p-6 bg-card hover:bg-accent/50 transition-colors rounded-xl border cursor-pointer">
                                <div className={`p-3 rounded-full mb-3 ${cat.color}`}>
                                    <cat.icon className="h-6 w-6" />
                                </div>
                                <span className="font-medium">{cat.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Events Section */}
            <section className="py-16">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Featured Events</h2>
                            <p className="text-muted-foreground">Don't miss out on these trending experiences.</p>
                        </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                title: "Neon Lights Music Festival",
                                date: "Oct 24, 2026",
                                location: "Central Park, NY",
                                price: "$120",
                                image: "bg-indigo-900"
                            },
                            {
                                title: "Tech Innovators Summit",
                                date: "Nov 12, 2026",
                                location: "Moscone Center, SF",
                                price: "$299",
                                image: "bg-slate-800"
                            },
                            {
                                title: "Abstract Art Gallery Opening",
                                date: "Dec 05, 2026",
                                location: "The Louvre, Paris",
                                price: "$45",
                                image: "bg-rose-900"
                            },
                            {
                                title: "Global Comedy Tour",
                                date: "Jan 15, 2027",
                                location: "O2 Arena, London",
                                price: "$85",
                                image: "bg-violet-900"
                            },
                            {
                                title: "Startup Pitch Night",
                                date: "Feb 20, 2027",
                                location: "WeWork, Berlin",
                                price: "Free",
                                image: "bg-emerald-900"
                            },
                            {
                                title: "Food & Wine Expo",
                                date: "Mar 10, 2027",
                                location: "Navy Pier, Chicago",
                                price: "$60",
                                image: "bg-orange-900"
                            }
                        ].map((event, i) => (
                            <Card key={i} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow group">
                                <div className={`h-48 w-full ${event.image} relative`}>
                                    {/* Placeholder for actual image */}
                                    <div className="absolute inset-0 flex items-center justify-center text-white/20 font-bold text-4xl">
                                        {event.title[0]}
                                    </div>
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-black shadow-sm">
                                        {event.price}
                                    </div>
                                </div>
                                <CardContent className="p-6">
                                    <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{event.title}</h3>
                                    <div className="space-y-2 text-sm text-muted-foreground">
                                        <div className="flex items-center">
                                            <Calendar className="mr-2 h-4 w-4" />
                                            {event.date}
                                        </div>
                                        <div className="flex items-center">
                                            <MapPin className="mr-2 h-4 w-4" />
                                            {event.location}
                                        </div>
                                    </div>
                                    <Button className="w-full mt-6" variant="secondary">
                                        Book Tickets
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="flex justify-center mt-12">
                        <Button variant="outline" size="lg">Load More Events</Button>
                    </div>
                </div>
            </section>

            {/* Newsletter / CTA */}
            <section className="bg-primary text-primary-foreground py-16">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold mb-4">Never Miss an Event</h2>
                    <p className="text-white/80 mb-8 max-w-lg mx-auto">Subscribe to our newsletter and get exclusive access to presale tickets and special offers.</p>
                    <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="flex-1 h-12 rounded-lg px-4 bg-white/10 border border-white/20 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/40"
                        />
                        <Button variant="secondary" className="h-12 px-8 font-semibold">Subscribe</Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-background py-12 border-t">
                <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
                    <p>&copy; 2026 FlashGrids. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
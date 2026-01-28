import { Calendar, MapPin, Clock } from "lucide-react";

interface EventHeroProps {
    eventName: string;
    eventDate: Date;
    location: string;
    time: string;
    gradientClass: string;
}

export function EventHero({ eventName, eventDate, location, time, gradientClass }: EventHeroProps) {
    return (
        <div className={`relative w-full h-[40vh] md:h-[50vh] bg-gradient-to-br ${gradientClass} flex items-end`}>
            <div className="absolute inset-0 bg-black/30"></div>
            {/* Decorative circles */}
            <div className="absolute top-10 right-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 left-10 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>

            <div className="container mx-auto px-4 md:px-6 pb-12 relative z-10">
                <div className="max-w-4xl">
                    <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-white/90 text-sm font-medium mb-4 border border-white/20">
                        <Calendar className="h-4 w-4" />
                        <span>
                            {new Date(eventDate).toLocaleDateString(undefined, {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight drop-shadow-md">
                        {eventName}
                    </h1>
                    <div className="flex flex-wrap gap-6 text-white/80 items-center">
                        <div className="flex items-center">
                            <MapPin className="h-5 w-5 mr-2" />
                            {location}
                        </div>
                        <div className="flex items-center">
                            <Clock className="h-5 w-5 mr-2" />
                            {time}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

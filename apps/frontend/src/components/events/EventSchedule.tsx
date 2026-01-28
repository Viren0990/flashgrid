interface ScheduleItem {
    time: string;
    title: string;
    desc: string;
}

interface EventScheduleProps {
    schedule: ScheduleItem[];
}

export function EventSchedule({ schedule }: EventScheduleProps) {
    return (
        <section>
            <h2 className="text-2xl font-bold mb-6">Event Schedule</h2>
            <div className="space-y-6 relative border-l-2 border-muted pl-6 ml-3">
                {schedule.map((item, index) => (
                    <div key={index} className="relative">
                        <div className="absolute -left-[31px] top-1 h-4 w-4 rounded-full bg-primary border-4 border-background"></div>
                        <span className="text-sm font-semibold text-primary block mb-1">{item.time}</span>
                        <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                        <p className="text-muted-foreground">{item.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

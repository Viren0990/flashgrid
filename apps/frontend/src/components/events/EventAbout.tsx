import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, User } from "lucide-react";

interface EventAboutProps {
    description: string;
}

export function EventAbout({ description }: EventAboutProps) {
    return (
        <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
                About the Event
            </h2>
            <div className="prose prose-slate dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                {description.split('\n').map((paragraph, idx) => (
                    <p key={idx} className="mb-4">{paragraph}</p>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                <Card className="bg-muted/30 border-none">
                    <CardContent className="p-6 flex items-start space-x-4">
                        <div className="p-3 bg-primary/10 rounded-full text-primary">
                            <ShieldCheck className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-semibold mb-1">Verify Authenticity</h3>
                            <p className="text-sm text-muted-foreground">This event is official and verified by FlashGrids.</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-muted/30 border-none">
                    <CardContent className="p-6 flex items-start space-x-4">
                        <div className="p-3 bg-primary/10 rounded-full text-primary">
                            <User className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-semibold mb-1">Expert Speakers</h3>
                            <p className="text-sm text-muted-foreground">Learn from the best minds in the industry.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}

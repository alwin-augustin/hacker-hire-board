import { Card } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

export function JobCardSkeleton() {
    return (
        <Card className="relative overflow-hidden h-[220px] group">
            <div className="p-5 h-full flex flex-col">
                {/* Header section */}
                <div className="flex justify-between items-start mb-3 gap-2">
                    <div className="flex-1">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                    <Skeleton className="h-4 w-24" />
                </div>

                <div className="flex-grow flex flex-col justify-between">
                    {/* Technology tags */}
                    <div className="mb-3 flex flex-wrap gap-1.5">
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <Skeleton className="h-6 w-20 rounded-full" />
                        <Skeleton className="h-6 w-14 rounded-full" />
                    </div>

                    {/* Company domain */}
                    <Skeleton className="h-4 w-32 mb-2" />

                    {/* Visa badge */}
                    <div className="mt-auto">
                        <Skeleton className="h-6 w-24" />
                    </div>
                </div>
            </div>
        </Card>
    );
}

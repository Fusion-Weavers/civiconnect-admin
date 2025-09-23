import { Skeleton } from "./skeleton";
import { Card, CardContent, CardHeader } from "./card";

interface LoadingFallbackProps {
  type?: "dashboard" | "table" | "chart" | "map" | "form";
  className?: string;
}

export function LoadingFallback({
  type = "dashboard",
  className,
}: LoadingFallbackProps) {
  switch (type) {
    case "dashboard":
      return (
        <div className={`space-y-6 ${className}`}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-[100px]" />
                  <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-[60px] mb-2" />
                  <Skeleton className="h-3 w-[120px]" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <Skeleton className="h-6 w-[200px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[300px] w-full" />
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <Skeleton className="h-6 w-[150px]" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[150px]" />
                        <Skeleton className="h-4 w-[100px]" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );

    case "table":
      return (
        <Card className={className}>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
            <Skeleton className="h-4 w-[300px]" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex space-x-4">
                <Skeleton className="h-10 w-[200px]" />
                <Skeleton className="h-10 w-[100px]" />
              </div>
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex space-x-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <Skeleton className="h-12 w-[150px]" />
                    <Skeleton className="h-12 w-[100px]" />
                    <Skeleton className="h-12 w-[80px]" />
                    <Skeleton className="h-12 w-[120px]" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      );

    case "chart":
      return (
        <Card className={className}>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[400px] w-full" />
          </CardContent>
        </Card>
      );

    case "map":
      return (
        <Card className={className}>
          <CardHeader>
            <Skeleton className="h-6 w-[150px]" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[500px] w-full rounded-lg" />
          </CardContent>
        </Card>
      );

    case "form":
      return (
        <Card className={className}>
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
            <Skeleton className="h-4 w-[300px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
            <div className="flex space-x-4 pt-4">
              <Skeleton className="h-10 w-[100px]" />
              <Skeleton className="h-10 w-[80px]" />
            </div>
          </CardContent>
        </Card>
      );

    default:
      return (
        <div className={`flex items-center justify-center p-8 ${className}`}>
          <div className="space-y-4 text-center">
            <Skeleton className="h-8 w-8 rounded-full mx-auto" />
            <Skeleton className="h-4 w-[120px] mx-auto" />
          </div>
        </div>
      );
  }
}

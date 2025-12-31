
import { Loader2 } from "lucide-react";

interface LoadingIndicatorProps {
  className?: string;
  message?: string;
}

export function LoadingIndicator({ className, message = "Loading data..." }: LoadingIndicatorProps) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 ${className}`}>
      <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}


import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import FilterBar from "@/components/FilterBar";
import { LoadingIndicator } from "@/components/LoadingIndicator";
import { useToast } from "@/hooks/use-toast";

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="dashboard-container">
          <div className="mb-6">
            <h1 className="font-semibold">Analytics</h1>
            <p className="text-muted-foreground">Detailed analytics and reporting.</p>
          </div>
          
          <FilterBar />
          
          <div className="chart-container animate-fade-in p-6">
            {loading ? (
              <LoadingIndicator className="h-[300px]" message="Loading analytics data..." />
            ) : (
              <div className="text-center py-12">
                <h2 className="text-2xl font-medium mb-2">Analytics Dashboard</h2>
                <p className="text-muted-foreground">Coming soon with advanced data visualization and reporting.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

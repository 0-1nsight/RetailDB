
import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { LoadingIndicator } from "@/components/LoadingIndicator";

const Settings = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="dashboard-container">
          <div className="mb-6">
            <h1 className="font-semibold">Settings</h1>
            <p className="text-muted-foreground">Manage your account settings and preferences.</p>
          </div>
          
          <div className="chart-container animate-fade-in p-6">
            {loading ? (
              <LoadingIndicator className="h-[300px]" message="Loading settings..." />
            ) : (
              <div className="text-center py-12">
                <h2 className="text-2xl font-medium mb-2">Settings Dashboard</h2>
                <p className="text-muted-foreground">Coming soon with account management options.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

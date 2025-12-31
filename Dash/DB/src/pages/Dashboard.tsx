import { useEffect, useState } from "react";
import { KpiCard } from "@/components/KpiCard";
import { Sidebar } from "@/components/Sidebar";
import { Component } from "@/components/charts/LC";
import { BarChart } from "@/components/charts/BarChart";
import { BarChartp } from "@/components/charts/BarChartpar";
import { PieChart } from "@/components/charts/PieChart";
import { LineChart } from "@/components/charts/LineChart";
import LocationsTable from "@/components/charts/LocationTable";
import FilterBar from "@/components/FilterBar";
import  SalesHeader  from "@/components/SalesHeader";

import { DataTable } from "@/components/charts/DataTable";
import { LoadingIndicator } from "@/components/LoadingIndicator";
import { 
  DollarSign, 
  MapPinHouseIcon, 
  ShoppingCart, 
  TrendingUp,
  TicketIcon,
  MapPinCheckIcon
} from "lucide-react";

import { 
  fetchSalesData, 
  fetchProductData, 
  fetchParishData, 
  fetchTopProducts,
  fetchKpiData
} from "@/services/api";

import { useToast } from "@/hooks/use-toast";
// import { formatCurrency, formatGrowth } from '../utils/sharedConstants';



const Dashboard = () => {
  // // Define state variables for each data type
const [salesData, setSalesData] = useState<{ name: string; sales: number }[]>([]);
const [ProductData, setProductData] = useState<{ name: string; sales: number}[]>([]);
const [ParishData, setParishData] = useState<{ name: string; sales: number}[]>([]);
const [topProducts, setTopProducts] = useState<{ id: number; name: string; price: string; sales: number; stock: number }[]>([]);
const [kpiData, setKpiData] = useState<{ revenue: { value: string; pvalue: string; trend: number }; locations: { value: string; pvalue: string; trend: number }; orders: { value: string; pvalue: string; trend: number }; selling: { value: string; pvalue: string; trend: number } } | null>(null);
const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });

  
  // Loading states for each chart
  const [loadingSales, setLoadingSales] = useState<boolean>(true);
  const [loadingRegion, setLoadingRegion] = useState<boolean>(true);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [loadingParish, setLoadingParish] = useState<boolean>(true);
  const [loadingKpi, setLoadingKpi] = useState<boolean>(true);
  
  const { toast } = useToast();

  // Fetch data when component mounts or when dateRange changes
  useEffect(() => {
    // Fetch sales data
    const getSalesData = async () => {
      try {
        setLoadingSales(true);
        let url = 'http://127.0.0.1:5000/api/ms';
        if (dateRange.start && dateRange.end) {
          const start_date = dateRange.start.toISOString().split('T')[0];
          const end_date = dateRange.end.toISOString().split('T')[0];
          url = `${url}?start_date=${start_date}&end_date=${end_date}`;
        }
        if (ParishData.length > 0) {
          const parishes = ParishData.map(p => p.name).join(',');
          url += dateRange.start && dateRange.end ? `&parishes=${parishes}` : `?parishes=${parishes}`;
        }
        const response = await fetch(url);
        const data = await response.json();
        setSalesData(data);
      } catch (err) {
        console.error("Failed to fetch sales data:", err);
        if (toast) {
          toast({
            title: "Error",
            description: "Failed to load sales trend data",
            variant: "destructive",
          });
        }
      } finally {
        setLoadingSales(false);
      }
    };
    getSalesData();
  }, [toast, dateRange, ParishData]);

  useEffect(() => {
    // Helper to build filter object
    const getDateFilters = () => {
      if (dateRange.start && dateRange.end) {
        return {
          start_date: dateRange.start.toISOString().split('T')[0],
          end_date: dateRange.end.toISOString().split('T')[0],
        };
      }
      return {};
    };

    // Fetch Product data
    const getProductData = async () => {
      try {
        setLoadingProducts(true);
        const data = await fetchProductData(getDateFilters());
        setProductData(data);
      } catch (error) {
        console.error("Failed to fetch region data:", error);
        toast({
          title: "Error",
          description: "Failed to load regional performance data",
          variant: "destructive",
        });
      } finally {
        setLoadingProducts(false);
      }
    };

    // Fetch Parish data
    const getParishData = async () => {
      try {
        setLoadingParish(true);
        const data = await fetchParishData();
        setParishData(data);
      } catch (error) {
        console.error("Failed to fetch region data:", error);
        toast({
          title: "Error",
          description: "Failed to load regional performance data",
          variant: "destructive",
        });
      } finally {
        setLoadingParish(false);
      }
    };

    // Fetch top products
    const getTopProducts = async () => {
      try {
        setLoadingProducts(true);
        const data = await fetchTopProducts();
        setTopProducts(data);
      } catch (error) {
        console.error("Failed to fetch products data:", error);
        toast({
          title: "Error",
          description: "Failed to load top products data",
          variant: "destructive",
        });
      } finally {
        setLoadingProducts(false);
      }
    };

    // Fetch KPI data
    const getKpiData = async () => {
      try {
        setLoadingKpi(true);
        const data = await fetchKpiData(getDateFilters());
        setKpiData({
          revenue: {
            value: data.totalSales !== undefined ? String(data.totalSales) : "$0",
            pvalue: data.pTotalSales !== undefined ? String(data.pTotalSales) : "$0",
            trend:
              data.totalSales !== undefined &&
              data.pTotalSales !== undefined &&
              Number(data.pTotalSales) !== 0
                ? Number(
                    (
                      ((Number(data.totalSales) - Number(data.pTotalSales)) / Number(data.pTotalSales)) *
                      100
                    ).toFixed(2)
                  )
                : 0,
          },
          locations: {
            value: data.activeLocation !== undefined ? String(data.activeLocation) : "0",
            pvalue: data.pActiveLocation !== undefined ? String(data.pActiveLocation) : "0",
            trend:
              data.activeLocation !== undefined &&
              data.pActiveLocation !== undefined &&
              Number(data.pActiveLocation) !== 0
                ? Number(
                    (
                      ((Number(data.activeLocation) - Number(data.pActiveLocation)) / Number(data.pActiveLocation)) *
                      100
                    ).toFixed(2)
                  )
                : 0,
          },
          orders: {
            value: data.totalTickets !== undefined ? String(data.totalTickets) : "0",
            pvalue: data.pTotalTickets !== undefined ? String(data.pTotalTickets) : "0",
            trend:
              data.totalTickets !== undefined &&
              data.pTotalTickets !== undefined &&
              Number(data.pTotalTickets) !== 0
                ? Number(
                    (
                      ((Number(data.totalTickets) - Number(data.pTotalTickets)) / Number(data.pTotalTickets)) *
                      100
                    ).toFixed(2)
                  )
                : 0,
          },
          selling: {
            value: data.sellingLocations !== undefined ? String(data.sellingLocations) : "0",
            pvalue: data.pSellingLocations !== undefined ? String(data.pSellingLocations) : "0",
            trend:
              data.sellingLocations !== undefined &&
              data.pSellingLocations !== undefined &&
              Number(data.pSellingLocations) !== 0
                ? Number(
                    (
                      ((Number(data.sellingLocations) - Number(data.pSellingLocations)) / Number(data.pSellingLocations)) *
                      100
                    ).toFixed(2)
                  )
                : 0,
          },
        });
      } catch (error) {
        console.error("Failed to fetch KPI data:", error);
        toast({
          title: "Error",
          description: "Failed to load KPI data",
          variant: "destructive",
        });
      } finally {
        setLoadingKpi(false);
      }
    };

    getProductData();
    getParishData();
    getTopProducts();
    getKpiData();
  }, [toast, dateRange]);

  const tableColumns = [
    { name: "Product", key: "name" },
    { name: "Price", key: "price" },
    { name: "Sales", key: "sales" },
    { name: "Stock", key: "stock", 
      render: (value: number) => (
        <span className={`${value < 20 ? "text-red-500" : "text-green-500"} font-medium`}>
          {value}
        </span>
      ) 
    },
  ];
  
  return (
    <div className="flex h-screen overflow-hidden">
      {/* <Sidebar /> */}
      <div className="flex-1 overflow-y-auto">
        <div className="dashboard-container">
          <div className="mb-6">
            <h1 className="font-semibold">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back to your dashboard.</p>
          </div>
          
          <FilterBar dateRange={dateRange} setDateRange={setDateRange} />

          {/* KPI Cards */}
          <div className="kpi-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-3 "> 
            {loadingKpi ? (
              <>
                <div className="kpi-card animate-pulse bg-gray-100 dark:bg-gray-800 h-24"></div>
                <div className="kpi-card animate-pulse bg-gray-100 dark:bg-gray-800 h-24"></div>
                <div className="kpi-card animate-pulse bg-gray-100 dark:bg-gray-800 h-24"></div>
                <div className="kpi-card animate-pulse bg-gray-100 dark:bg-gray-800 h-24"></div>
                <div className="kpi-card animate-pulse bg-gray-100 dark:bg-gray-800 h-24"></div>
              </>
            ) : (
                <>
                <KpiCard 
                  title="Total Sales" 
                  value={
                  (() => {
                    const rawValue = Number(kpiData?.revenue.value?.replace(/[^0-9.-]+/g,"")) || 0;
                    return rawValue >= 1e9
                    ? (rawValue / 1e9).toFixed(2) + "B"
                    : rawValue >= 1e6
                    ? (rawValue / 1e6).toFixed(2) + "M"
                    : rawValue >= 1e3
                    ? (rawValue / 1e3).toFixed(2) + "K"
                    : rawValue.toFixed(2);
                  })()
                  }
                  trendLabel={
                  (() => {
                    const rawValue = Number(kpiData?.revenue.pvalue?.replace(/[^0-9.-]+/g,"")) || 0;
                    return rawValue >= 1e9
                    ? (rawValue / 1e9).toFixed(2) + "B"
                    : rawValue >= 1e6
                    ? (rawValue / 1e6).toFixed(2) + "M"
                    : rawValue >= 1e3
                    ? (rawValue / 1e3).toFixed(2) + "K"
                    : rawValue.toFixed(2);
                  })()
                  }
                  trend={parseFloat((kpiData?.revenue.trend || 0).toFixed(2))} 
                  icon={<DollarSign />} 
                />
                <KpiCard 
                  title="Active Locations" 
                  value={(Number(kpiData?.locations.value) || 0).toLocaleString()} 
                  trendLabel={(Number(kpiData?.locations.pvalue) || 0).toLocaleString()}  
                  trend={kpiData?.locations.trend || 0} 
                  icon={<MapPinHouseIcon />} 
                  />
                <KpiCard 
                  title="Tickets Sold" 
                  value={
                    (() => {
                      const rawValue = Number(kpiData?.orders.value) || 0;
                      return rawValue >= 1e9
                        ? (rawValue / 1e9).toFixed(2) + "B"
                        : rawValue >= 1e6
                        ? (rawValue / 1e6).toFixed(2) + "M"
                        : rawValue >= 1e3
                        ? (rawValue / 1e3).toFixed(2) + "K"
                        : rawValue.toFixed(2);
                    })()
                  } 
                  trendLabel={
                    (() => {
                      const rawValue = Number(kpiData?.orders.pvalue) || 0;
                      return rawValue >= 1e9
                        ? (rawValue / 1e9).toFixed(2) + "B"
                        : rawValue >= 1e6
                        ? (rawValue / 1e6).toFixed(2) + "M"
                        : rawValue >= 1e3
                        ? (rawValue / 1e3).toFixed(2) + "K"
                        : rawValue.toFixed(2);
                    })()
                  }  
                  trend={kpiData?.orders.trend || 0} 
                  icon={<TicketIcon />} 
                />
                <KpiCard 
                  title="Selling Locations" 
                  value={(Number(kpiData?.selling.value) || 0).toLocaleString()} 
                  trendLabel={(Number(kpiData?.selling.pvalue) || 0).toLocaleString()}  
                  trend={kpiData?.locations.trend || 0} 
                  icon={<MapPinCheckIcon />} 
                  />
                <KpiCard
                  title="Avg Sales / Selling Location"
                  value={(() => {
                    const revenue = Number(kpiData?.revenue.value?.replace(/[^0-9.-]+/g, "")) || 0;
                    const selling = Number(kpiData?.selling.value) || 0;
                    if (!revenue || !selling) return "0";
                    const avg = revenue / selling;
                    return avg >= 1e9
                      ? (avg / 1e9).toFixed(2) + "B"
                      : avg >= 1e6
                      ? (avg / 1e6).toFixed(2) + "M"
                      : avg >= 1e3
                      ? (avg / 1e3).toFixed(2) + "K"
                      : avg.toFixed(2);
                  })()}
                  trendLabel={(() => {
                    const prevRevenue = Number(kpiData?.revenue.pvalue?.replace(/[^0-9.-]+/g, "")) || 0;
                    const prevSelling = Number(kpiData?.selling.pvalue) || 0;
                    if (!prevRevenue || !prevSelling) return "0";
                    const avg = prevRevenue / prevSelling;
                    return avg >= 1e9
                      ? (avg / 1e9).toFixed(2) + "B"
                      : avg >= 1e6
                      ? (avg / 1e6).toFixed(2) + "M"
                      : avg >= 1e3
                      ? (avg / 1e3).toFixed(2) + "K"
                      : avg.toFixed(2);
                  })()}
                  trend={(() => {
                    const revenue = Number(kpiData?.revenue.value?.replace(/[^0-9.-]+/g, "")) || 0;
                    const selling = Number(kpiData?.selling.value) || 0;
                    const prevRevenue = Number(kpiData?.revenue.pvalue?.replace(/[^0-9.-]+/g, "")) || 0;
                    const prevSelling = Number(kpiData?.selling.pvalue) || 0;
                    const avg = selling ? revenue / selling : 0;
                    const prevAvg = prevSelling ? prevRevenue / prevSelling : 0;
                    if (!prevAvg) return 0;
                    return Number((((avg - prevAvg) / prevAvg) * 100).toFixed(2));
                  })()}
                  icon={<TrendingUp />}
                />

              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="chart-container lg:col-span-3">
              <h3 className="text-base font-medium mb-4">Sales Trend</h3>
              {loadingSales ? (
                <LoadingIndicator className="h-[300px]" />
              ) : (
                <LineChart 
                  data={salesData} 
                  lines={[
                    { dataKey: "sales", color: "#3B82F6", name: "Sales" },
                    // { dataKey: "target", color: "#9CA3AF", name: "Target" }
                  ]}
                  className="lg:col-span-2"
                />
              )}
            </div>
          </div>
            
          {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="chart-container">
              <h3 className="text-base font-medium mb-4">Product Performance</h3>
              {loadingProducts ? (
                <LoadingIndicator className="h-[300px]" />
              ) : (
                <BarChart 
                  data={ProductData} 
                  bars={[
                    { dataKey: "sales", color: "#3B82F6", name: "Sales" },
                    // { dataKey: "returns", color: "#EF4444", name: "Returns" }
                  ]}
                />
              )}
            </div>
            
            <div className="chart-container">
              <h3 className="text-base font-medium mb-4">Parish Performance</h3>
              {loadingParish ? (
                <LoadingIndicator className="h-[300px]" />
              ) : (
                <BarChartp 
                  data={ParishData} 
                  bars={[
                    { dataKey: "sales", color: "#3B82F6", name: "Sales" },
                    // { dataKey: "returns", color: "#EF4444", name: "Returns" }
                  ]}
                />
              )}
            </div>
          </div> */}

          {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="chart-container">
              <h3 className="text-base font-medium mb-4">Product Performance</h3>
              {loadingRegion ? (
                <LoadingIndicator className="h-[300px]" />
              ) : (
                <BarChart 
                  data={ProductData} 
                  bars={[
                    { dataKey: "sales", color: "#3B82F6", name: "Sales" },
                    // { dataKey: "returns", color: "#EF4444", name: "Returns" }
                  ]}
                />
              )}
            </div>
            
            <div className="chart-container">
              <h3 className="text-base font-medium mb-4">Sales by Category</h3>
              {loadingCategory ? (
                <LoadingIndicator className="h-[300px]" />
              ) : (
                <PieChart 
                  data={categoryData} 
                  colors={["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"]}
                  donut
                />
              )}
            </div> */}

            {/* <div className="chart-container">
              <h3 className="text-base font-medium mb-4">Top Selling Products</h3>
              {loadingProducts ? (
                <LoadingIndicator className="h-[300px]" message="Loading products..." />
              ) : (
                <DataTable 
                  columns={tableColumns} 
                  data={topProducts}
                />
              )}
            </div> */}
          
          
          {/* <div className="min-h-screen bg-background p-8 md:p-12">
            <div className="max-w-5xl mx-auto">
              <div className="mb-8">
                <h1 className="title-large">Sales Drilldown</h1>
                <p className="text-muted-foreground">View sales performance across our locations and products</p>
              </div>
              
              <LocationsTable />
            </div>
          </div> */}

          {/* <div className="chart-container">
            <h3 className="text-base font-medium mb-4"> Selling Locations</h3>
              <LocationsTable /> 
          </div> */}


        </div>
      </div>
    </div>
  );
};

export default Dashboard;

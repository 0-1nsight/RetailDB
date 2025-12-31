// API service for fetching dashboard data

const formatSales = (value: number): string => {
  if (value >= 1e12) return (value / 1e12).toFixed(2) + ' T';
  if (value >= 1e9) return (value / 1e9).toFixed(2) + ' B';
  if (value >= 1e6) return (value / 1e6).toFixed(2) + ' M';
  if (value >= 1e3) return (value / 1e3).toFixed(2) + ' K';
  return value.toFixed(2);
};

export const fetchSalesData = async (filters?: { start_date?: string; end_date?: string; location?: number; product?: number; parish?: string; sales_rep?: string }): Promise<{ name: string; sales: number }[]> => {
  try {
    let url = 'http://127.0.0.1:5000/api/ms';
    const params = new URLSearchParams();
    if (filters) {
      // Always use start_date and end_date for backend compatibility
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);
      if (filters.location !== undefined) params.append('location', String(filters.location));
      if (filters.product !== undefined) params.append('product', String(filters.product));
      if (filters.parish) params.append('parish', filters.parish);
      if (filters.sales_rep) params.append('sales_rep', filters.sales_rep);
      // console.log('Fetching sales data with filters:', filters);
    }
    if (Array.from(params).length > 0) url += `?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const rawData = await response.json();
    return rawData;
  } catch (error) {
    console.error('Error fetching sales data:', error);
    throw error;
  }
};


export const fetchProductData = async (filters?: { start_date?: string; end_date?: string; location?: number; product?: number; parish?: string; sales_rep?: string }) : Promise<{ name: string; sales: number }[]> => {
  try {
    let url = 'http://127.0.0.1:5000/api/products';
    const params = new URLSearchParams();
    if (filters) {
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);
      if (filters.location !== undefined) params.append('location', String(filters.location));
      if (filters.product !== undefined) params.append('product', String(filters.product));
      if (filters.parish) params.append('parish', filters.parish);
      if (filters.sales_rep) params.append('sales_rep', filters.sales_rep);
    }
    if (Array.from(params).length > 0) url += `?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const rawData = await response.json();
    return rawData.map((entry: { name: string; sales: number }) => ({
      name: entry.name,
      sales: entry.sales,
    }));
  } catch (error) {
    console.error('Error fetching sales data:', error);
    throw error;
  }
};

export const fetchParishData = async (filters?: { parish?: string; locations?: number[]; start_date?: string; end_date?: string }) : Promise<{ name: string; sales: number }[]> => {
  try {
    let url = 'http://127.0.0.1:5000/api/parish';
    const params = new URLSearchParams();
    if (filters?.parish) params.append('parish', filters.parish);
    if (filters?.locations && filters.locations.length > 0) params.append('locations', filters.locations.join(','));
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);
    if (Array.from(params).length > 0) url += `?${params.toString()}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const rawData = await response.json();
    const formattedData = rawData.map((entry: { name: string; sales: number }) => ({
      name: entry.name,
      sales: entry.sales,
    }));
    return formattedData;
  } catch (error) {
    console.error('Error fetching sales data:', error);
    throw error;
  }
};

export const fetchTopProducts = async () => {
  try {
    // In a real app, this would be an actual API endpoint
    const response = await fetch('/api/products');
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 900));
    
    // For demo purposes, return mock data
    return [
      { id: 1, name: "Smartphone X", price: "$999", sales: 145, stock: 32 },
      { id: 2, name: "Laptop Pro", price: "$1299", sales: 112, stock: 18 },
      { id: 3, name: "Wireless Earbuds", price: "$159", sales: 98, stock: 26 },
      { id: 4, name: "Smart Watch", price: "$249", sales: 85, stock: 42 },
      { id: 5, name: "Gaming Console", price: "$499", sales: 76, stock: 14 },
    ];
  } catch (error) {
    console.error("Error fetching top products:", error);
    throw error;
  }
};

export const fetchKpiData = async (filters?: { start_date?: string; end_date?: string; location?: number; product?: number; parish?: string; sales_rep?: string }) => {
  try {
    let url = 'http://127.0.0.1:5000/api/kpi';
    const params = new URLSearchParams();
    if (filters) {
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);
      if (filters.location !== undefined) params.append('location', String(filters.location));
      if (filters.product !== undefined) params.append('product', String(filters.product));
      if (filters.parish) params.append('parish', filters.parish);
      if (filters.sales_rep) params.append('sales_rep', filters.sales_rep);
    }
    if (Array.from(params).length > 0) url += `?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    return {
      activeLocation: data.Active_Location["0"],
      monstaballSales: data.Monstaball_Sales["0"],
      pActiveLocation: data.P_Active_Location["0"],
      pMegaballSales: data.P_Megaball_Sales["0"],
      pSellingLocations: data.P_Selling_Locations["0"],
      pTotalSales: data.P_Total_Sales["0"],
      pTotalTickets: data.P_Total_Tickets["0"],
      percentChangeTotalSales: data.Percent_Change_Total_Sales["0"],
      percentChangeTotalTickets: data.Percent_Change_Total_Tickets["0"],
      sellingLocations: data.Selling_Locations["0"],
      totalSales: data.Total_Sales["0"],
      totalTickets: data.Total_Tickets["0"],
    };
  } catch (error) {
    console.error("Error fetching KPI data:", error);
    throw error;
  }
};

export interface LocationSales {
  Retailer_ID: number;
  RetailerName: string;
  Parish: string;
  Product_Name: string;
  P_Sales: number | null;
  C_Sales: number | null;
  P_AvG_Sales: number | null;
  C_AvG_Sales: number | null;
}

export const fetchLocationSales = async (filters?: { retailer_id?: number; start_date?: string; end_date?: string; location?: number; product?: number; parish?: string; sales_rep?: string }): Promise<LocationSales[]> => {
  try {
    let url = 'http://127.0.0.1:5000/api/location_sales';
    const params = new URLSearchParams();
    if (filters) {
      if (filters.retailer_id !== undefined) params.append('retailer_id', String(filters.retailer_id));
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);
      if (filters.location !== undefined) params.append('location', String(filters.location));
      if (filters.product !== undefined) params.append('product', String(filters.product));
      if (filters.parish) params.append('parish', filters.parish);
      if (filters.sales_rep) params.append('sales_rep', filters.sales_rep);
    }
    if (Array.from(params).length > 0) url += `?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    return data as LocationSales[];
  } catch (error) {
    console.error('Error fetching all location sales data:', error);
    throw error;
  }
};
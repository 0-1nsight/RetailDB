
import { SalesData } from "@/context/DataContext";

export const mockData: SalesData = {
  totalSales: 2485000,
  locationCount: 5,
  avgSalePerLocation: 497000,
  totalProducts: 124,
  salesByDate: [
    { date: "Jan", sales: 150000 },
    { date: "Feb", sales: 175000 },
    { date: "Mar", sales: 163000 },
    { date: "Apr", sales: 190000 },
    { date: "May", sales: 210000 },
    { date: "Jun", sales: 235000 },
    { date: "Jul", sales: 245000 },
    { date: "Aug", sales: 255000 },
    { date: "Sep", sales: 270000 },
    { date: "Oct", sales: 290000 },
    { date: "Nov", sales: 310000 },
    { date: "Dec", sales: 335000 }
  ],
  salesByProduct: [
    { product: "Coffee", sales: 850000 },
    { product: "Rum", sales: 620000 },
    { product: "Jerk Seasoning", sales: 425000 },
    { product: "Blue Mountain Coffee", sales: 450000 },
    { product: "Coconut Oil", sales: 140000 }
  ],
  salesByParish: [
    { parish: "Kingston", sales: 680000 },
    { parish: "St. Andrew", sales: 540000 },
    { parish: "St. James", sales: 425000 },
    { parish: "St. Ann", sales: 385000 },
    { parish: "Portland", sales: 280000 },
    { parish: "Hanover", sales: 175000 }
  ],
  locationData: [
    {
      id: 1,
      name: "Kingston Store",
      currentSales: 680000,
      previousSales: 620000,
      change: 9.7,
      note: ""
    },
    {
      id: 2,
      name: "Montego Bay Branch",
      currentSales: 540000,
      previousSales: 495000,
      change: 9.1,
      note: ""
    },
    {
      id: 3,
      name: "Ocho Rios Shop",
      currentSales: 425000,
      previousSales: 450000,
      change: -5.6,
      note: ""
    },
    {
      id: 4,
      name: "Negril Outlet",
      currentSales: 385000,
      previousSales: 350000,
      change: 10.0,
      note: ""
    },
    {
      id: 5,
      name: "Port Antonio Store",
      currentSales: 280000,
      previousSales: 310000,
      change: -9.7,
      note: ""
    }
  ],
  trends: {
    totalSales: {
      trend: [110, 125, 135, 130, 150, 165, 180, 190],
      change: 12.5
    },
    locationCount: {
      trend: [4, 4, 4, 5, 5, 5, 5, 5],
      change: 0
    },
    avgSalePerLocation: {
      trend: [110, 115, 120, 110, 125, 135, 140, 150],
      change: 7.1
    },
    totalProducts: {
      trend: [80, 90, 95, 100, 105, 115, 120, 124],
      change: 3.3
    }
  }
};

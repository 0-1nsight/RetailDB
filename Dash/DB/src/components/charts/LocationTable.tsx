import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, ChevronRight, ChevronDown, Save, Pencil } from 'lucide-react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fetchLocationSales, LocationSales } from '@/services/api';

export interface ProductSale {
  id: string;
  name: string;
  category: string;
  totalSales: number;
  previousPeriodSales?: number;
  growth: number;
  locations: LocationSale[];
}

export interface LocationSale {
  id: string;
  name: string;
  region: string;
  sales: number;
  previousPeriodSales?: number;
  growth: number;
}

type LocationNotes = Record<string, string>;

const factors = [
  "Crime",
  "Weather",
  "Economy",
  "Competition",
  "Marketing",
  "Product Quality",
  "Customer Service",
  "Supply Chain",
  "Regulations",
  "Technology"
];

interface SalesTableProps {
  data?: ProductSale[];
}

const SalesTable: React.FC<SalesTableProps> = () => {
  const [locationSales, setLocationSales] = useState<LocationSales[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<'name' | 'sales' | 'growth' | 'previousPeriod' | 'avgSales' | 'salesGrowth'>('sales');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [expandedLocations, setExpandedLocations] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState<LocationNotes>({});
  const [editingLocation, setEditingLocation] = useState<string | null>(null);
  const [selectedFactors, setSelectedFactors] = useState<Record<string, string[]>>({});
  const { toast } = useToast();

  useEffect(() => {
    fetchLocationSales()
      .then((data) => {
        setLocationSales(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Group by location (Retailer_ID) and aggregate products
  const locationData = locationSales.reduce((acc, entry) => {
    const locId = String(entry.Retailer_ID);
    if (!acc[locId]) {
      acc[locId] = {
        id: locId,
        name: entry.RetailerName,
        region: entry.Parish,
        totalSales: 0,
        products: [] as Array<ProductSale & { avgSales: number }>,
        averageGrowth: 0,
        avgSales: 0
      };
    }
    // Calculate growth for this product
    const growth = entry.P_Sales && entry.P_Sales !== 0 ? ((entry.C_Sales ?? 0) - entry.P_Sales) / entry.P_Sales * 100 : 0;
    const avgGrowth = entry.P_AvG_Sales && entry.P_AvG_Sales !== 0 ? ((entry.C_AvG_Sales ?? 0) - entry.P_AvG_Sales) / entry.P_AvG_Sales * 100 : 0;
    acc[locId].products.push({
      id: entry.Product_Name,
      name: entry.Product_Name,
      category: '',
      totalSales: entry.C_Sales ?? 0,
      previousPeriodSales: entry.P_Sales ?? 0,
      growth,
      locations: [],
      avgSales: entry.C_AvG_Sales ?? 0 // Add avgSales for product row
    });
    acc[locId].totalSales += entry.C_Sales ?? 0;
    // Set averageGrowth to the percentage change between P_AvG_Sales and C_AvG_Sales for this location (last entry wins, but all should be the same for a location)
    acc[locId].averageGrowth = avgGrowth;
    acc[locId].avgSales += entry.C_AvG_Sales ?? 0; // Sum of C_AvG_Sales for location
    return acc;
  }, {} as Record<string, {
    id: string;
    name: string;
    region: string;
    totalSales: number;
    averageGrowth: number;
    avgSales: number;
    products: Array<ProductSale & { avgSales: number }>;
  }>);

  const sortedLocations = Object.values(locationData).sort((a, b) => {
    if (sortField === 'name') {
      return sortDirection === 'asc' 
        ? a.name.localeCompare(b.name) 
        : b.name.localeCompare(a.name);
    } else if (sortField === 'sales') {
      return sortDirection === 'asc' 
        ? a.totalSales - b.totalSales 
        : b.totalSales - a.totalSales;
    } else if (sortField === 'previousPeriod') {
      const aPrev = a.products.reduce((sum, p) => sum + (p.previousPeriodSales || 0), 0);
      const bPrev = b.products.reduce((sum, p) => sum + (p.previousPeriodSales || 0), 0);
      return sortDirection === 'asc' ? aPrev - bPrev : bPrev - aPrev;
    } else if (sortField === 'avgSales') {
      return sortDirection === 'asc' 
        ? a.avgSales - b.avgSales 
        : b.avgSales - a.avgSales;
    } else if (sortField === 'salesGrowth') {
      const aGrowth = a.products.reduce((sum, p) => sum + (p.totalSales - (p.previousPeriodSales || 0)), 0);
      const bGrowth = b.products.reduce((sum, p) => sum + (p.totalSales - (p.previousPeriodSales || 0)), 0);
      return sortDirection === 'asc' ? aGrowth - bGrowth : bGrowth - aGrowth;
    } else {
      return sortDirection === 'asc' 
        ? a.averageGrowth - b.averageGrowth 
        : b.averageGrowth - a.averageGrowth;
    }
  });

  if (loading) {
    return <div className="p-6">Loading location sales...</div>;
  }

  function handleSort(field: 'name' | 'sales' | 'growth' | 'previousPeriod' | 'avgSales' | 'salesGrowth'): void {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  }

  function toggleLocationExpansion(id: string) {
    setExpandedLocations(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }

  function toggleFactorSelection(id: string, factor: string): void {
    setSelectedFactors(prev => {
      const current = prev[id] || [];
      let updated: string[];
      if (current.includes(factor)) {
        updated = current.filter(f => f !== factor);
      } else {
        updated = [...current, factor];
      }
      return { ...prev, [id]: updated };
    });
  }

  function handleNotesChange(id: string, value: string): void {
    setNotes(prev => ({
      ...prev,
      [id]: value,
    }));
  }

  function handleSaveNotes(id: string) {
    // In a real app, you might persist notes/factors to a backend here.
    // For now, just exit edit mode.
    setEditingLocation(null);
  }

  function handleEditNotes(id: string) {
    setEditingLocation(id);
  }

  return (
    <div className="glass-card p-6 animate-enter">
      <ScrollArea className="min-h-[1000px] h-[900px] rounded-md">
        <table className="sales-table">
          <thead className="bg-secondary/90 sticky top-0 z-10">
            <tr>
              <th className="sales-table-header pl-4" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-2 cursor-pointer">
                  <span>Location</span>
                  {sortField === 'name' && (
                    sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  )}
                </div>
              </th>
              <th className="sales-table-header" onClick={() => handleSort('previousPeriod')}>
                <div className="flex items-center gap-2 cursor-pointer">
                  <span>Previous Period</span>
                  {sortField === 'previousPeriod' && (
                    sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  )}
                </div>
              </th>
              <th className="sales-table-header" onClick={() => handleSort('sales')}>
                <div className="flex items-center gap-2 cursor-pointer">
                  <span>Total Sales</span>
                  {sortField === 'sales' && (
                    sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  )}
                </div>
              </th>
              <th className="sales-table-header" onClick={() => handleSort('avgSales')}>
                <div className="flex items-center gap-2 cursor-pointer">
                  <span>Avg Sales</span>
                  {sortField === 'avgSales' && (
                    sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  )}
                </div>
              </th>
              <th className="sales-table-header" onClick={() => handleSort('growth')}>
                <div className="flex items-center gap-2 cursor-pointer">
                  <span>% Change in Avg</span>
                  {sortField === 'growth' && (
                    sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  )}
                </div>
              </th>
              <th className="sales-table-header" onClick={() => handleSort('salesGrowth')}>
                <div className="flex items-center gap-2 cursor-pointer">
                  <span>% Change in Sales</span>
                </div>
              </th>
              <th className="sales-table-header text-left pr-4">Factors</th>
              <th className="sales-table-header text-left pr-4">Notes</th>
            </tr>
          </thead>
          <tbody>
            {sortedLocations.map((location) => (
              <React.Fragment key={location.id}>
                <tr 
                  className="sales-table-row cursor-pointer"
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest('.notes-section')) {
                      e.stopPropagation();
                      return;
                    }
                    toggleLocationExpansion(location.id);
                  }}
                >
                  <td className="sales-table-cell pl-4">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        {expandedLocations.has(location.id) ? 
                          <ChevronDown size={16} className="text-muted-foreground" /> : 
                          <ChevronRight size={16} className="text-muted-foreground" />
                        }
                        <span className="font-medium">{location.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{location.region}</span>
                    </div>
                  </td>
                  <td className="sales-table-cell font-medium">
                    {formatCurrency(
                      location.products.reduce(
                        (sum, p) => sum + (p.previousPeriodSales || 0),
                        0
                      )
                    )}
                  </td>
                  <td className="sales-table-cell font-medium">
                    {formatCurrency(location.totalSales)}
                  </td>
                  <td className="sales-table-cell font-medium">
                    {formatCurrency(location.avgSales)}
                  </td>
                  <td className="sales-table-cell">
                    <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                      location.averageGrowth > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {location.averageGrowth > 0 ? <ArrowUp size={12} className="mr-1" /> : <ArrowDown size={12} className="mr-1" />}
                      {formatGrowth(location.averageGrowth)}
                    </div>
                  </td>
                  <td className="sales-table-cell">
                    <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${(() => {
                      const prev = location.products.reduce((sum, p) => sum + (p.previousPeriodSales || 0), 0);
                      const curr = location.totalSales;
                      const pct = (!prev || isNaN(prev) || isNaN(curr)) ? 0 : ((curr - prev) / prev) * 100;
                      return pct > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700';
                    })()}`}>
                      {(() => {
                        const prev = location.products.reduce((sum, p) => sum + (p.previousPeriodSales || 0), 0);
                        const curr = location.totalSales;
                        const pct = (!prev || isNaN(prev) || isNaN(curr)) ? 0 : ((curr - prev) / prev) * 100;
                        return pct > 0 ? <ArrowUp size={12} className="mr-1" /> : <ArrowDown size={12} className="mr-1" />;
                      })()}
                      {(() => {
                        const prev = location.products.reduce((sum, p) => sum + (p.previousPeriodSales || 0), 0);
                        const curr = location.totalSales;
                        if (!prev || isNaN(prev) || isNaN(curr)) return '-';
                        const pct = ((curr - prev) / prev) * 100;
                        return isFinite(pct) ? `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%` : '-';
                      })()}
                    </div>
                  </td>
                  <td className="sales-table-cell pr-4 factors-section" style={{ maxWidth: '400px', whiteSpace: 'normal', wordWrap: 'break-word' }} onClick={(e) => e.stopPropagation()}>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start overflow-hidden text-ellipsis whitespace-nowrap">
                          {selectedFactors[location.id]?.length > 0 ? (
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap">
                              {selectedFactors[location.id].slice(0, 2).join(", ")}
                              {selectedFactors[location.id].length > 2 ? ", ..." : ""}
                            </span>
                          ) : (
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap">Select Factors</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent>
                        {factors.map((factor) => (
                          <div
                            key={factor}
                            className={`cursor-pointer p-2 rounded hover:bg-gray-200 ${
                              selectedFactors[location.id]?.includes(factor) ? "bg-gray-300" : ""
                            }`}
                            onClick={() => toggleFactorSelection(location.id, factor)}
                          >
                            {selectedFactors[location.id]?.includes(factor) ? "✓ " : ""}{factor}
                          </div>
                        ))}
                      </PopoverContent>
                    </Popover>
                  </td>
                  <td className="sales-table-cell pr-4 notes-section" style={{ maxWidth: '300px', whiteSpace: 'normal', wordWrap: 'break-word' }} onClick={e => e.stopPropagation()}>
                    {editingLocation === location.id ? (
                      <div className="flex flex-col gap-2">
                        <Textarea
                          value={notes[location.id] || ''}
                          onChange={(e) => handleNotesChange(location.id, e.target.value)}
                          className="min-h-[80px] text-sm"
                          placeholder="Add notes..."
                        />
                        <Button
                          size="sm"
                          className="self-end"
                          onClick={() => {
                            handleSaveNotes(location.id);
                            toast({
                              description: "Notes and factors saved successfully",
                              duration: 2000,
                            });
                          }}
                        >
                          <Save className="w-4 h-4 mr-1" />
                          Save
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 text-sm">
                          {notes[location.id] || 'No notes'}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditNotes(location.id)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
                {expandedLocations.has(location.id) && (
                  <>
                    {location.products.map((product) => (
                      <tr key={`${location.id}-${product.id}`} className="sales-table-row bg-muted/20">
                        <td className="sales-table-cell pl-4">
                          <div className="flex flex-col">
                            <span className="font-medium">{product.name}</span>
                            <span className="text-xs text-muted-foreground">{product.category}</span>
                          </div>
                        </td>
                        <td className="sales-table-cell font-medium">
                          {formatCurrency(product.previousPeriodSales || 0)}
                        </td>
                        <td className="sales-table-cell font-medium">
                          {formatCurrency(product.totalSales)}
                        </td>
                        <td className="sales-table-cell font-medium">
                          {formatCurrency(product.avgSales)}
                        </td>
                        <td className="sales-table-cell">
                          <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            product.growth > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {product.growth > 0 ? <ArrowUp size={12} className="mr-1" /> : <ArrowDown size={12} className="mr-1" />}
                            {formatGrowth(product.growth)}
                          </div>
                        </td>
                        <td className="sales-table-cell">
                          <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${(() => {
                            const prev = product.previousPeriodSales || 0;
                            const curr = product.totalSales;
                            const pct = (!prev || isNaN(prev) || isNaN(curr)) ? 0 : ((curr - prev) / prev) * 100;
                            return pct > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700';
                          })()}`}>
                            {(() => {
                              const prev = product.previousPeriodSales || 0;
                              const curr = product.totalSales;
                              const pct = (!prev || isNaN(prev) || isNaN(curr)) ? 0 : ((curr - prev) / prev) * 100;
                              return pct > 0 ? <ArrowUp size={12} className="mr-1" /> : <ArrowDown size={12} className="mr-1" />;
                            })()}
                            {(() => {
                              const prev = product.previousPeriodSales || 0;
                              const curr = product.totalSales;
                              if (!prev || isNaN(prev) || isNaN(curr)) return '-';
                              const pct = ((curr - prev) / prev) * 100;
                              return isFinite(pct) ? `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%` : '-';
                            })()}
                          </div>
                        </td>
                        <td className="sales-table-cell pr-4"></td>
                        <td className="sales-table-cell pr-4"></td>
                      </tr>
                    ))}
                  </>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  );
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatGrowth(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export default SalesTable;

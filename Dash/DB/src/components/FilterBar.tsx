import React from "react";
import { Calendar, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export interface FilterBarProps {
  dateRange: { start: Date | null; end: Date | null };
  setDateRange: React.Dispatch<React.SetStateAction<{ start: Date | null; end: Date | null }>>;
}

const FilterBar: React.FC<FilterBarProps> = ({ dateRange, setDateRange }) => {
  // Removed local state for dateRange
  const [selectedLocations, setSelectedLocations] = React.useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = React.useState<string[]>([]);
  const [selectedParishes, setSelectedParishes] = React.useState<string[]>([]);

  // Static data for the dropdowns
  const locations = ["Kingston Store", "Montego Bay Branch", "Ocho Rios Shop", "Negril Outlet", "Port Antonio Store"];
  const products = ["Coffee", "Rum", "Jerk Seasoning", "Blue Mountain Coffee", "Coconut Oil"];
  const parishes = ["CLARENDON", "ST. JAMES", "ST. MARY", "ST. THOMAS", "TRELAWNY", "WESTMORELAND", "HANOVER", "KINGSTON", "VIRTUAL TERMINAL", "MANCHESTER", "PORTLAND", "ST. ANDREW", "ST. ANN", "ST. CATHERINE", "ST. ELIZABETH"];

  // Multi-select logic
  const toggleSelection = (value, selectedItems, setSelectedItems) => {
    const isSelected = selectedItems.includes(value);
    if (isSelected) {
      setSelectedItems(selectedItems.filter((item) => item !== value));
    } else {
      setSelectedItems([...selectedItems, value]);
    }
  };

  // Select All logic
  const toggleSelectAll = (options, selectedItems, setSelectedItems) => {
    if (selectedItems.length === options.length) {
      setSelectedItems([]); // Deselect all if already fully selected
    } else {
      setSelectedItems([...options]); // Select all options
    }
  };

  // Count active filters
  const getActiveFiltersCount = () => {
    let count = 0;
    if (dateRange.start && dateRange.end) count++;
    if (selectedLocations.length > 0) count++;
    if (selectedProducts.length > 0) count++;
    if (selectedParishes.length > 0) count++;
    return count;
  };

  // Clear all filters
  const clearFilters = () => {
    setDateRange({ start: null, end: null });
    setSelectedLocations([]);
    setSelectedProducts([]);
    setSelectedParishes([]);
  };

  // For the calendar, convert dateRange to [from, to] array for compatibility
  const calendarRange = [dateRange.start, dateRange.end];

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-2">
        <h2 className="text-lg font-semibold flex items-center text-gray-800 mb-2 md:mb-0">
          <Filter className="h-5 w-5 mr-2" /> Filters
          {getActiveFiltersCount() > 0 && (
            <Badge variant="secondary" className="ml-2">{getActiveFiltersCount()}</Badge>
          )}
        </h2>
        {getActiveFiltersCount() > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-sm">
            <X className="h-4 w-4 mr-1" /> Clear All
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
        {/* Date Range Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start">
              <Calendar className="h-4 w-4 mr-2" />
              {calendarRange[0] && calendarRange[1] ? (
                <span>
                  {format(calendarRange[0], "MMM d")} - {format(calendarRange[1], "MMM d, yyyy")}
                </span>
              ) : (
                <span>Select Date Range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="range"
              selected={{
                from: calendarRange[0] || undefined,
                to: calendarRange[1] || undefined,
              }}
              onSelect={(range) => {
                setDateRange({ start: range?.from || null, end: range?.to || null });
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {/* Location Multi-Select with Overflow Hidden */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start overflow-hidden text-ellipsis whitespace-nowrap">
              {selectedLocations.length > 0 ? (
                <span className="overflow-hidden text-ellipsis whitespace-nowrap">
                  {selectedLocations.join(", ")}
                </span>
              ) : (
                <span className="overflow-hidden text-ellipsis whitespace-nowrap">Select Locations</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <div
              className="cursor-pointer p-2 rounded hover:bg-gray-200 font-semibold"
              onClick={() => toggleSelectAll(locations, selectedLocations, setSelectedLocations)}
            >
              {selectedLocations.length === locations.length ? "Deselect All" : "Select All"}
            </div>
            {locations.map((location) => (
              <div
                key={location}
                className={`cursor-pointer p-2 rounded hover:bg-gray-200 ${
                  selectedLocations.includes(location) ? "bg-gray-300" : ""
                }`}
                onClick={() => toggleSelection(location, selectedLocations, setSelectedLocations)}
              >
                {selectedLocations.includes(location) ? "✓ " : ""}{location}
              </div>
            ))}
          </PopoverContent>
        </Popover>

        {/* Product Multi-Select with Overflow Hidden */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start overflow-hidden text-ellipsis whitespace-nowrap">
              {selectedProducts.length > 0 ? (
                <span className="overflow-hidden text-ellipsis whitespace-nowrap">
                  {selectedProducts.join(", ")}
                </span>
              ) : (
                <span className="overflow-hidden text-ellipsis whitespace-nowrap">Select Products</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <div
              className="cursor-pointer p-2 rounded hover:bg-gray-200 font-semibold"
              onClick={() => toggleSelectAll(products, selectedProducts, setSelectedProducts)}
            >
              {selectedProducts.length === products.length ? "Deselect All" : "Select All"}
            </div>
            {products.map((product) => (
              <div
                key={product}
                className={`cursor-pointer p-2 rounded hover:bg-gray-200 ${
                  selectedProducts.includes(product) ? "bg-gray-300" : ""
                }`}
                onClick={() => toggleSelection(product, selectedProducts, setSelectedProducts)}
              >
                {selectedProducts.includes(product) ? "✓ " : ""}{product}
              </div>
            ))}
          </PopoverContent>
        </Popover>

        {/* Parish Multi-Select with Overflow Hidden */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start overflow-hidden text-ellipsis whitespace-nowrap">
              {selectedParishes.length > 0 ? (
                <span className="overflow-hidden text-ellipsis whitespace-nowrap">
                  {selectedParishes.join(", ")}
                </span>
              ) : (
                <span className="overflow-hidden text-ellipsis whitespace-nowrap">Select Parishes</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <div
              className="cursor-pointer p-2 rounded hover:bg-gray-200 font-semibold"
              onClick={() => toggleSelectAll(parishes, selectedParishes, setSelectedParishes)}
            >
              {selectedParishes.length === parishes.length ? "Deselect All" : "Select All"}
            </div>
            {parishes.map((parish) => (
              <div
                key={parish}
                className={`cursor-pointer p-2 rounded hover:bg-gray-200 ${
                  selectedParishes.includes(parish) ? "bg-gray-300" : ""
                }`}
                onClick={() => toggleSelection(parish, selectedParishes, setSelectedParishes)}
              >
                {selectedParishes.includes(parish) ? "✓ " : ""}{parish}
              </div>
            ))}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default FilterBar;
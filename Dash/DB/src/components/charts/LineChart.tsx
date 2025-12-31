import { useState, useEffect } from "react";
import { Line, LineChart as RechartsLineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList, Label } from "recharts";

interface DataPoint {
  name: string;
  sales: number;
}

interface LineChartProps {
  data: DataPoint[];
  lines: { dataKey: string; color: string; name?: string }[];
  className?: string;
}

export function LineChart({ data, lines, className }: LineChartProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div className={`min-h-[300px] flex items-center justify-center ${className}`}>Loading chart...</div>;
  }

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 20, right: 50, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="name" 
            tickLine={false} 
            axisLine={{ stroke: "#f0f0f0" }} 
            style={{ fontSize: "12px" }}
            // interval={} 
            padding={{ left: 50, right: 10 }} // Moves axis left, adds space on right
            textAnchor="middle" // Ensures labels remain centered
          />
          
          <YAxis
            tickLine={false}
            axisLine={{ stroke: "#f0f0f0" }}
            style={{ fontSize: "12px" }}
            tickFormatter={(value) => 
              `${value >= 1e9 ? value / 1e9 + 'B' : value >= 1e6 ? value / 1e6 + 'M' : value >= 1e3 ? value / 1e3 + 'K' : value}`
            }
          />
          <Tooltip
            formatter={(value) => {
              if (typeof value === "number") {
                return new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "JMD", // Change this to your preferred currency
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }).format(value);
              }
              return value;
            }}
            contentStyle={{
              backgroundColor: "white",
              borderRadius: "8px",
              border: "1px solid #f0f0f0",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
            }}
          />
          {/* <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingTop: "10px", fontSize: "12px" }} /> */}
          {lines.map((line, index) => (
            <Line
              key={index}
              type="monotone"
              dataKey={line.dataKey}
              name={line.name || line.dataKey}
              stroke={line.color}
              strokeWidth={2}
              activeDot={{ r: 6, strokeWidth: 2 }} // Ensure marker is in front
            >
              {/* Data Labels with Custom Styling */}
              <LabelList 
                dataKey={line.dataKey} 
                position="top" 
                offset={12}
                className="fill-forground" // Custom class for styling
                style={{ fontSize: "12px", fill: "black" }} // Font color set to black
                // dy={-10} // Adjust vertical position to separate from marker
                formatter={(value) => {
                  if (typeof value === "number") {
                    return value >= 1e9 ? (value / 1e9).toFixed(2) + "B" 
                        : value >= 1e6 ? (value / 1e6).toFixed(2) + "M" 
                        : value >= 1e3 ? (value / 1e3).toFixed(2) + "K" 
                        : value.toFixed(2);
                  }
                  return value;
                }}
              />
            </Line>
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
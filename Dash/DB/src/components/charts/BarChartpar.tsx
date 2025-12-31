
import { useState, useEffect } from "react";
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList, Legend } from "recharts";


// Function to generate a unique color dynamically if needed
// const generateColor = (index: number) => {
//   const colors = ["#FF5733", "#33FF57", "#3357FF", "#F3FF33", "#FF33E9", "#33FFF3", "#A833FF"];
//   return index < colors.length ? colors[index] : `#${Math.floor(Math.random() * 16777215).toString(16)}`;
// };


interface DataPoint {
  name: string;
  [key: string]: string | number;
}

interface BarChartProps {
  data: DataPoint[];
  bars: { dataKey: string; color: string; name?: string }[];
  className?: string;
  stacked?: boolean;
}

export function BarChartp({ data, bars, className, stacked = false }: BarChartProps) {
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
        <RechartsBarChart
          data={data}
          margin={{ top: 40, right: 0, left: 0, bottom: 40 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={{ stroke: "#f0f0f0" }}
            style={{ fontSize: "12px" }}
            interval={0}
            tick={(props) => {
              const { x, y, payload } = props;
              return (
                <text
                  x={x}
                  y={y}
                  textAnchor="end"
                  transform={`rotate(-35, ${x}, ${y})`}
                  style={{ fontSize: "12px" }}
                >
                  {payload.value}
                </text>
              );
            }}
            tickFormatter={(value) => 
              `${value >= 1e9 ? value / 1e9 + 'B' : value >= 1e6 ? value / 1e6 + 'M' : value >= 1e3 ? value / 1e3 + 'K' : value}`
            }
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
          {/* <Legend
            verticalAlign="top"
            height={36}
            wrapperStyle={{
              paddingTop: "10px",
              fontSize: "12px",
            }}
          /> */}
          {bars.map((bar, index) => (
            <Bar
              key={index}
              dataKey={bar.dataKey}
              name={bar.name || bar.dataKey}
              fill={bar.color}
              // fill={generateColor(index)} // Assigns a dynamic color based on index
              stackId={stacked ? "stack" : undefined}
              radius={[4, 4, 0, 0]}
            >
              <LabelList 
                dataKey={bar.dataKey} 
                position="top" 
                angle={-45} // Rotates labels by -45 degrees
                style={{ fontSize: "12px", fill: "black" }} // Font color set to black
                dy={-20} // Adjusts vertical position to separate from marker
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
            </Bar>
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

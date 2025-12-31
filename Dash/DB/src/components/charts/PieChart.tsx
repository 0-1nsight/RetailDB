
import { useState, useEffect } from "react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface DataPoint {
  name: string;
  value: number;
}

interface PieChartProps {
  data: DataPoint[];
  colors: string[];
  className?: string;
  donut?: boolean;
}

export function PieChart({ data, colors, className, donut = false }: PieChartProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div className={`min-h-[300px] flex items-center justify-center ${className}`}>Loading chart...</div>;
  }

  const innerRadius = donut ? 60 : 0;
  const outerRadius = 100;

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            fill="#8884d8"
            paddingAngle={1}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={colors[index % colors.length]}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              borderRadius: "8px",
              border: "1px solid #f0f0f0",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
            }}
            formatter={(value: number) => [`${value}`, "Value"]}
          />
          <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{
              paddingTop: "20px",
              fontSize: "12px",
            }}
          />
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
}

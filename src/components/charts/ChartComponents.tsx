import React from 'react';
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';

const COLORS = ['#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function LineChart({ data, xAxisKey, lines }: { data: any[], xAxisKey: string, lines: { key: string, name: string, color?: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RechartsLineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
        <XAxis dataKey={xAxisKey} stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip 
          contentStyle={{ backgroundColor: 'rgba(8, 10, 15, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
          itemStyle={{ color: '#fff' }}
        />
        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
        {lines.map((line, idx) => (
          <Line 
            key={line.key} 
            type="monotone" 
            dataKey={line.key} 
            name={line.name} 
            stroke={line.color || COLORS[idx % COLORS.length]} 
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 6 }}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}

export function BarChart({ data, xAxisKey, bars, stacked = false }: { data: any[], xAxisKey: string, bars: { key: string, name: string, color?: string }[], stacked?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RechartsBarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
        <XAxis dataKey={xAxisKey} stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip 
          contentStyle={{ backgroundColor: 'rgba(8, 10, 15, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
        />
        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
        {bars.map((bar, idx) => (
          <Bar 
            key={bar.key} 
            dataKey={bar.key} 
            name={bar.name} 
            fill={bar.color || COLORS[idx % COLORS.length]} 
            stackId={stacked ? "a" : undefined}
            radius={stacked ? [0, 0, 0, 0] : [4, 4, 0, 0]}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}

export function AreaChart({ data, xAxisKey, areas }: { data: any[], xAxisKey: string, areas: { key: string, name: string, color?: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RechartsAreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <defs>
          {areas.map((area, idx) => {
            const color = area.color || COLORS[idx % COLORS.length];
            return (
              <linearGradient key={area.key} id={`color${area.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            );
          })}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
        <XAxis dataKey={xAxisKey} stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip 
          contentStyle={{ backgroundColor: 'rgba(8, 10, 15, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
        />
        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
        {areas.map((area, idx) => (
          <Area 
            key={area.key} 
            type="monotone" 
            dataKey={area.key} 
            name={area.name} 
            stroke={area.color || COLORS[idx % COLORS.length]} 
            fillOpacity={1} 
            fill={`url(#color${area.key})`} 
          />
        ))}
      </RechartsAreaChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({ data, nameKey, dataKey }: { data: any[], nameKey: string, dataKey: string }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RechartsPieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={5}
          dataKey={dataKey}
          nameKey={nameKey}
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip 
          contentStyle={{ backgroundColor: 'rgba(8, 10, 15, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
        />
        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
      </RechartsPieChart>
    </ResponsiveContainer>
  );
}

export function PieChart({ data, nameKey, dataKey }: { data: any[], nameKey: string, dataKey: string }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RechartsPieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={80}
          dataKey={dataKey}
          nameKey={nameKey}
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip 
          contentStyle={{ backgroundColor: 'rgba(8, 10, 15, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
        />
        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
      </RechartsPieChart>
    </ResponsiveContainer>
  );
}

'use client';
import { useState, useEffect, useMemo } from 'react';
import { useSalesStore } from '@/store/store';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const CHART_COLORS = {
  primary: "hsl(var(--chart-1))",
  secondary: "hsl(var(--chart-2))",
  tertiary: "hsl(var(--chart-3))",
  quaternary: "hsl(var(--chart-4))",
  quinary: "hsl(var(--chart-5))",
};

const PIE_COLORS = [
  CHART_COLORS.primary,
  CHART_COLORS.secondary,
  CHART_COLORS.tertiary,
  CHART_COLORS.quaternary,
  CHART_COLORS.quinary,
];

export default function Graphs({owned, onSale, onAuction}) {
  const { sales } = useSalesStore();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const allDomains = useMemo(() => {
    return [...(owned || []), ...(onSale || []), ...(onAuction || [])];
  }, [owned, onSale, onAuction]);

  const domainsPerRegistrar = useMemo(() => {
    if (!allDomains || allDomains.length === 0) return [];
    
    const registrarStats = allDomains.reduce((acc, domain) => {
      const registrar = domain.registrar || 'Unknown';
      acc[registrar] = (acc[registrar] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(registrarStats)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [allDomains]);

  const domainsPerTLD = useMemo(() => {
    if (!allDomains || allDomains.length === 0) return [];
    
    const tldStats = allDomains.reduce((acc, domain) => {
      const tld = domain.name ? `.${domain.name.split('.').pop()}` : '.unknown';
      acc[tld] = (acc[tld] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(tldStats)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); 
  }, [allDomains]);

  const monthlyStats = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    
    const monthlyData = months.reduce((acc, month, index) => {
      acc[index] = { month, revenue: 0, cost: 0 };
      return acc;
    }, {});

    if (sales && sales.length > 0) {
      sales.forEach(sale => {
        const saleDate = new Date(sale.createdAt);
        if (saleDate.getFullYear() === currentYear) {
          const monthIndex = saleDate.getMonth();
          monthlyData[monthIndex].revenue += parseFloat(sale.price || 0);
        }
      });
    }

    if (allDomains && allDomains.length > 0 && user) {
      allDomains.forEach(domain => {
          const purchaseDate = domain.purchaseDate ? new Date(domain.purchaseDate) : new Date();
          if (purchaseDate.getFullYear() === currentYear) {
            const monthIndex = purchaseDate.getMonth();
            monthlyData[monthIndex].cost += parseFloat(domain.price || 0);
        }
      });
    }

    return Object.values(monthlyData);
  }, [sales, allDomains, user]);

  const registrarConfig = {
    value: {
      label: "Domains",
    },
  };

  const tldConfig = {
    value: {
      label: "Domains",
    },
  };

  const costConfig = {
    cost: {
      label: "Cost",
      color: CHART_COLORS.primary,
    },
  };

  const revenueConfig = {
    revenue: {
      label: "Revenue",
      color: CHART_COLORS.secondary,
    },
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-2 shadow-sm">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col">
              <span className="text-[0.70rem] uppercase text-muted-foreground">
                {label || payload[0].name}
              </span>
              <span className="font-bold">
                {payload[0].value}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Domains by Registrar</CardTitle>
            <CardDescription>
              Top 5 registrars in your portfolio
            </CardDescription>
          </CardHeader>
          <CardContent>
            {domainsPerRegistrar.length === 0 ? (
              <div className="h-[300px] flex flex-col items-center justify-center">
                <ChartContainer config={registrarConfig} className="h-[200px] w-[200px]">
                  <PieChart>
                    <Pie
                      data={[{ name: 'Empty', value: 1 }]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#ffffff"
                      dataKey="value"
                      stroke="#e5e7eb"
                      strokeWidth={2}
                    >
                      <Cell fill="#f3f4f6" />
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <p className="text-muted-foreground mt-4">No data available</p>
              </div>
            ) : (
              <ChartContainer config={registrarConfig} className="h-[300px]">
                <PieChart>
                  <Pie
                    data={domainsPerRegistrar}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {domainsPerRegistrar.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value, entry) => (
                      <span className="text-sm">{entry.payload.name}</span>
                    )}
                  />
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Domains by TLD</CardTitle>
            <CardDescription>
              Distribution of top-level domains
            </CardDescription>
          </CardHeader>
          <CardContent>
            {domainsPerTLD.length === 0 ? (
              <div className="h-[300px] flex flex-col items-center justify-center">
                <ChartContainer config={tldConfig} className="h-[200px] w-[200px]">
                  <PieChart>
                    <Pie
                      data={[{ name: 'Empty', value: 1 }]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#ffffff"
                      dataKey="value"
                      stroke="#e5e7eb"
                      strokeWidth={2}
                    >
                      <Cell fill="#f3f4f6" />
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <p className="text-muted-foreground mt-4">No data available</p>
              </div>
            ) : (
              <ChartContainer config={tldConfig} className="h-[300px]">
                <PieChart>
                  <Pie
                    data={domainsPerTLD}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={100}
                    fill="#82ca9d"
                    dataKey="value"
                  >
                    {domainsPerTLD.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value, entry) => (
                      <span className="text-sm">{entry.payload.name}</span>
                    )}
                  />
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Purchase Costs</CardTitle>
            <CardDescription>
              Monthly spending on domain acquisitions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={costConfig} className="h-[300px]">
              <BarChart 
                data={monthlyStats}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="month" 
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <ChartTooltip 
                  content={<ChartTooltipContent />}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar 
                  dataKey="cost" 
                  fill={CHART_COLORS.primary}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>
              Monthly revenue from domain sales
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={revenueConfig} className="h-[300px]">
              <BarChart 
                data={monthlyStats}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="month" 
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <ChartTooltip 
                  content={<ChartTooltipContent />}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar 
                  dataKey="revenue" 
                  fill={CHART_COLORS.secondary}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
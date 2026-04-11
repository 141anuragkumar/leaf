import { AdminLayout } from "@/components/admin/AdminLayout";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Users, Monitor, Smartphone, TrendingUp, Download } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { generatePDFReport } from "@/lib/generateReport";

type TimeRange = "today" | "7d" | "30d" | "all";

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>("7d");
  const [totalViews, setTotalViews] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [deviceData, setDeviceData] = useState<any[]>([]);
  const [topPages, setTopPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const getDateFilter = () => {
    const now = new Date();
    switch (timeRange) {
      case "today":
        return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      case "7d":
        return new Date(now.getTime() - 7 * 86400000).toISOString();
      case "30d":
        return new Date(now.getTime() - 30 * 86400000).toISOString();
      default:
        return new Date(2020, 0, 1).toISOString();
    }
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    const since = getDateFilter();

    const { data: views } = await (supabase as any)
      .from("page_views")
      .select("*")
      .gte("created_at", since)
      .order("created_at", { ascending: true }) as { data: any[] | null };

    if (!views) {
      setLoading(false);
      return;
    }

    setTotalViews(views.length);
    const uniqueIds = new Set(views.map((v) => v.visitor_id));
    setUniqueVisitors(uniqueIds.size);

    // Daily breakdown
    const dailyMap = new Map<string, number>();
    views.forEach((v) => {
      const day = new Date(v.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
    });
    setDailyData(Array.from(dailyMap, ([date, views]) => ({ date, views })));

    // Device breakdown
    const deviceMap = new Map<string, number>();
    views.forEach((v) => {
      const d = v.device_type || "desktop";
      deviceMap.set(d, (deviceMap.get(d) || 0) + 1);
    });
    setDeviceData(
      Array.from(deviceMap, ([name, value]) => ({ name, value }))
    );

    // Top pages
    const pageMap = new Map<string, number>();
    views.forEach((v) => {
      pageMap.set(v.page_path, (pageMap.get(v.page_path) || 0) + 1);
    });
    const sorted = Array.from(pageMap, ([page, views]) => ({ page, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);
    setTopPages(sorted);

    setLoading(false);
  };

  const COLORS = ["hsl(175, 80%, 50%)", "hsl(220, 80%, 50%)", "hsl(340, 80%, 50%)"];

  const handleDownloadPDF = async () => {
    await generatePDFReport({
      totalViews,
      uniqueVisitors,
      dailyData,
      deviceData,
      topPages,
      timeRange,
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-foreground">Analytics</h1>
          <div className="flex gap-2">
            {(["today", "7d", "30d", "all"] as TimeRange[]).map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeRange(range)}
              >
                {range === "today" ? "Today" : range === "7d" ? "7 Days" : range === "30d" ? "30 Days" : "All"}
              </Button>
            ))}
            <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
              <Download className="w-4 h-4 mr-1" /> PDF
            </Button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-muted-foreground">Total Views</CardTitle>
              <Eye className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{totalViews}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-muted-foreground">Unique Visitors</CardTitle>
              <Users className="h-5 w-5 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{uniqueVisitors}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-muted-foreground">Avg Views/Visitor</CardTitle>
              <TrendingUp className="h-5 w-5 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {uniqueVisitors > 0 ? (totalViews / uniqueVisitors).toFixed(1) : 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-card border-border lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-foreground">Traffic Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 16%)" />
                  <XAxis dataKey="date" stroke="hsl(215, 15%, 55%)" fontSize={12} />
                  <YAxis stroke="hsl(215, 15%, 55%)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(220, 18%, 8%)",
                      border: "1px solid hsl(220, 15%, 16%)",
                      borderRadius: "8px",
                      color: "hsl(210, 20%, 92%)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke="hsl(175, 80%, 50%)"
                    fill="hsl(175, 80%, 50%)"
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Devices</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={deviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {deviceData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Pages */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Top Pages</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topPages} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 16%)" />
                <XAxis type="number" stroke="hsl(215, 15%, 55%)" fontSize={12} />
                <YAxis
                  dataKey="page"
                  type="category"
                  stroke="hsl(215, 15%, 55%)"
                  fontSize={12}
                  width={120}
                />
                <Tooltip
                  contentStyle={{
                    background: "hsl(220, 18%, 8%)",
                    border: "1px solid hsl(220, 15%, 16%)",
                    borderRadius: "8px",
                    color: "hsl(210, 20%, 92%)",
                  }}
                />
                <Bar dataKey="views" fill="hsl(175, 80%, 50%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

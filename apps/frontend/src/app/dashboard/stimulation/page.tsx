"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Activity, Server, Database, Users, AlertTriangle } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { io, Socket } from "socket.io-client";

// Shape of the data coming from Redis -> Gateway -> Here
type SimulationStats = {
  processed: number;
  success: number;
  failed: number;
  stock: number;
  rps: number;
  timestamp: number;
};

import { Navbar } from "@/components/Navbar";

export default function SimulationDashboard() {
  const [isConnected, setIsConnected] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<SimulationStats[]>([]);
  const [currentStat, setCurrentStat] = useState<SimulationStats | null>(null);

  // Ref to hold the socket instance
  const socketRef = useRef<Socket | null>(null);

  // 🔌 1. CONNECT TO WEBSOCKET (ADMIN ROOM)
  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000", {
      withCredentials: true,
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("🟢 Connected to Admin Socket");
      setIsConnected(true);
      // Join the specific room for admin updates
      socket.emit("join_admin");
    });

    socket.on("disconnect", () => setIsConnected(false));

    // 📩 LISTEN FOR METRICS
    socket.on("stats_update", (data: SimulationStats) => {
      setCurrentStat(data);

      // Add to history for the graph (keep last 50 points to avoid memory lag)
      setStats((prev) => {
        const newHistory = [...prev, { ...data, time: new Date(data.timestamp).toLocaleTimeString() }];
        if (newHistory.length > 50) return newHistory.slice(- 50);
        return newHistory;
      });

      // Auto-detect stop (Zero RPS after running)
      if (data.processed > 0 && data.rps === 0) {
        setIsRunning(false);
      }
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, []);

  // 🚀 2. LAUNCH SIMULATION
  const handleLaunch = async () => {
    setIsRunning(true);
    setStats([]); // Clear old graph
    setCurrentStat(null);

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/simulation/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: "5fbb0d3c-2111-4bc0-adef-644b41dcf855",
          count: 10000
        }),
      });
    } catch (e) {
      console.error("Failed to launch", e);
      setIsRunning(false);
    }
  };

  // Safe defaults for display
  const latest = currentStat || { processed: 0, success: 0, failed: 0, stock: 20, rps: 0 };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="container mx-auto px-4 md:px-6 py-8 space-y-8 flex-1">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">System Stress Test</h1>
            <p className="text-muted-foreground mt-1">Real-time concurrency monitoring and load testing</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant={isConnected ? "default" : "destructive"} className={`text-sm px-3 py-1 ${isConnected ? "bg-green-600 hover:bg-green-700" : ""}`}>
              {isConnected ? "Gateway Connected" : "Disconnected"}
            </Badge>
            <Button
              size="lg"
              onClick={handleLaunch}
              disabled={isRunning || !isConnected}
              className={`font-bold shadow-md transition-all ${isRunning ? 'animate-pulse bg-orange-500 hover:bg-orange-600' : ''}`}
            >
              {isRunning ? (
                <>
                  <Activity className="mr-2 h-5 w-5 animate-spin" /> Stress Testing (10k Users)...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-5 w-5" /> Launch Attack (10k Users)
                </>
              )}
            </Button>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="font-medium">Requests / Sec</CardDescription>
              <CardTitle className="text-4xl font-mono text-blue-600">{latest.rps.toLocaleString()}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="font-medium">Total Processed</CardDescription>
              <CardTitle className="text-4xl font-mono text-slate-700">{latest.processed.toLocaleString()}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="font-medium">Successful Sales</CardDescription>
              <CardTitle className="text-4xl font-mono text-green-600">{latest.success.toLocaleString()}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription className="font-medium">Failed / Sold Out</CardDescription>
              <CardTitle className="text-4xl font-mono text-red-600">{latest.failed.toLocaleString()}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* GRAPHS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* MAIN TRAFFIC CHART (Area) */}
          <Card className="lg:col-span-2 shadow-md border-none ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Server className="h-5 w-5 text-primary" /> Traffic Surge (RPS)
              </CardTitle>
              <CardDescription>Live traffic throughput processing</CardDescription>
            </CardHeader>
            <CardContent className="h-100">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats}>
                  <defs>
                    <linearGradient id="colorRps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" hide />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', color: 'hsl(var(--popover-foreground))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="rps"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorRps)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* STOCK DEPLETION CHART (Bar) */}
          {/* SALES LOCK CHART (Bar) */}
          <Card className="shadow-md border-none ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Database className="h-5 w-5 text-purple-600" /> Safe Transactions
              </CardTitle>
              <CardDescription>Visualizing successful database writes vs concurrency</CardDescription>
            </CardHeader>
            <CardContent className="h-100 flex flex-col">
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.slice(-20)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" hide />
                    {/* 👇 CHANGE 1: Auto-scale YAxis so we can see the bar grow */}
                    <YAxis allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--popover))', color: 'hsl(var(--popover-foreground))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    {/* 👇 CHANGE 2: Plot 'success' instead of 'stock' */}
                    <Bar dataKey="success" name="Tickets Sold" fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={false} maxBarSize={60} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-800 dark:text-amber-200">
                  <p className="font-semibold mb-1">Double Booking Guard</p>
                  <p>
                    The green bar should hit <strong>{latest.success}</strong> and stay flat, even as traffic spikes.
                    If it climbs higher, the safety lock failed.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
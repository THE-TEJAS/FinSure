"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardApi, DashboardStats, DashboardCharts } from "@/lib/api";
import {
  LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { Users, CreditCard, PiggyBank, CircleDollarSign, ArrowRight, Activity } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
  sub?: string;
  href?: string;
}

function StatCard({ label, value, icon, accent, sub, href }: StatCardProps) {
  const inner = (
    <div className="card group hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2.5 rounded-xl border" style={{ backgroundColor: accent + "10", borderColor: accent + "30", color: accent }}>
           {icon}
        </div>
        {href && <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />}
      </div>
      <div>
        <div className="text-[2rem] font-bold tracking-tight text-foreground leading-tight">{value}</div>
        <div className="text-sm font-medium text-muted-foreground mt-1 flex items-center gap-1.5">
           {label}
        </div>
        {sub && <div className="text-xs text-muted-foreground/70 mt-2">{sub}</div>}
      </div>
    </div>
  );
  return href ? <Link href={href} className="block">{inner}</Link> : inner;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<DashboardCharts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      dashboardApi.getStats(),
      dashboardApi.getCharts()
    ])
      .then(([statsRes, chartsRes]) => {
        setStats(statsRes.data);
        setCharts(chartsRes.data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
  const fmtCurrency = (n: number) =>
    "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6 pb-10">
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your banking platform today.</p>
        </div>
        <div className="text-sm font-medium px-4 py-2 bg-card/50 border border-border backdrop-blur-sm rounded-lg shadow-sm flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <span>{new Date().toLocaleDateString("en-IN", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm font-medium flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-destructive flex-shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard label="Customers" value={fmt(stats.total_customers)} icon={<Users className="h-5 w-5"/>} accent="#3b82f6" href="/customers" />
            <StatCard label="Active Loans" value={fmt(stats.active_loans)} icon={<CreditCard className="h-5 w-5"/>} accent="#8b5cf6" href="/loans" />
            <StatCard label="FD Accounts" value={fmt(stats.total_fd_accounts)} icon={<PiggyBank className="h-5 w-5"/>} accent="#10b981" href="/fd" />
            <StatCard label="Outstanding" value={fmtCurrency(stats.total_outstanding_loans)} icon={<CircleDollarSign className="h-5 w-5"/>} accent="#f59e0b" />
            <StatCard label="Today's Payments" value={fmt(stats.payments_today)} icon={<Activity className="h-5 w-5"/>} accent="#06b6d4" href="/payments" />
          </div>

          {charts && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              <div className="card lg:col-span-2">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight">Loan Balance Trend</h3>
                    <p className="text-sm text-muted-foreground mt-1">Total outstanding balance over the last 6 months</p>
                  </div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={charts.timeSeriesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorLoan" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.1} />
                      <XAxis dataKey="name" stroke="currentColor" opacity={0.5} fontSize={12} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="currentColor" opacity={0.5} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} dx={-10} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: 'var(--foreground)', fontWeight: 500 }}
                        formatter={(v: number | string) => fmtCurrency(Number(v))} 
                      />
                      <Area type="monotone" dataKey="loanBalance" name="Balance" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorLoan)" activeDot={{ r: 6, strokeWidth: 0, fill: "#8b5cf6" }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <div className="mb-6">
                  <h3 className="text-base font-semibold tracking-tight">Interest vs Principal</h3>
                  <p className="text-sm text-muted-foreground mt-1">Breakdown of total recovered funds</p>
                </div>
                <div className="h-[250px] w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.interestVsPrincipal}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {charts.interestVsPrincipal.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.name.includes("Principal") ? "#1d4ed8" : "#fbbf24"} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: 'var(--foreground)', fontWeight: 500 }}
                        formatter={(v: number | string) => fmtCurrency(Number(v))} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Total</span>
                    <span className="text-lg font-bold text-foreground">
                      {fmtCurrency(charts.interestVsPrincipal.reduce((acc, curr) => acc + curr.value, 0))}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-3">
                  {charts.interestVsPrincipal.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: entry.name.includes("Principal") ? "#1e3a8a" : "#facc15", color: entry.name.includes("Principal") ? "#1e3a8a" : "#facc15" }} />
                        <span className="font-medium text-muted-foreground">{entry.name}</span>
                      </div>
                      <span className="font-semibold">{fmtCurrency(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

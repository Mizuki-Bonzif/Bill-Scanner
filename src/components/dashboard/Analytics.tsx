"use client"
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { PieChartIcon, TrendingUp, Receipt } from 'lucide-react';

export function Analytics({ bills }: { bills: any[] }) {
    const totalAmount = bills.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const totalTax = bills.reduce((sum, b) => sum + (b.taxAmount || 0), 0);
    const billCount = bills.length;

    // Group by date (month) for simple trend chart
    const trends: any = {};
    bills.forEach(b => {
        if (!b.date) return;
        const date = new Date(b.date);
        const label = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (!trends[label]) trends[label] = 0;
        trends[label] += (b.totalAmount || 0);
    });

    const chartData = Object.keys(trends).sort().map(key => ({
        name: key,
        amount: trends[key]
    })).slice(-6); // last 6 months

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 mt-2">
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-muted-foreground">Total Expenses</h3>
                    <div className="p-2 bg-primary/10 rounded-full text-primary">
                        <PieChartIcon className="w-5 h-5" />
                    </div>
                </div>
                <div>
                    <span className="text-3xl font-bold tracking-tight">{formatCurrency(totalAmount)}</span>
                    <p className="text-sm text-muted-foreground mt-1">Across {billCount} bills</p>
                </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-muted-foreground">Total Tax Paid</h3>
                    <div className="p-2 bg-destructive/10 rounded-full text-destructive">
                        <Receipt className="w-5 h-5" />
                    </div>
                </div>
                <div>
                    <span className="text-3xl font-bold tracking-tight">{formatCurrency(totalTax)}</span>
                </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-6 shadow-sm h-36 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-muted-foreground">Recent Trend</h3>
                    <div className="p-2 bg-accent rounded-full text-foreground">
                        <TrendingUp className="w-5 h-5" />
                    </div>
                </div>
                <div className="flex-1 w-full mt-2 h-[60px]">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No data</div>
                    )}
                </div>
            </div>
        </div>
    );
}

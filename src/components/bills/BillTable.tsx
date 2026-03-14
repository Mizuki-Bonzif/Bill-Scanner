"use client"
import React, { useState, useMemo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { formatCurrency, cn } from '@/lib/utils';
import { Search, GripVertical, FileText, Calendar, Edit } from 'lucide-react';

export function BillTable({ bills, loading }: { bills: any[], loading: boolean }) {
    const [search, setSearch] = useState('');
    const [sortField, setSortField] = useState<string>('date');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    const filteredBills = useMemo(() => {
        return bills.filter(b => {
            const q = search.toLowerCase();
            const vendorMatch = b.vendorName?.toLowerCase().includes(q);
            const itemsMatch = b.lineItems?.some((i: any) => i.name.toLowerCase().includes(q));
            return vendorMatch || itemsMatch;
        }).sort((a, b) => {
            let valA = a[sortField];
            let valB = b[sortField];

            if (sortField === 'date') {
                valA = valA ? new Date(valA).getTime() : 0;
                valB = valB ? new Date(valB).getTime() : 0;
            }

            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [bills, search, sortField, sortOrder]);

    const toggleSort = (field: string) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-border flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search vendor or items..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50 sticky top-0 z-10">
                        <tr>
                            <th className="px-4 py-3 font-medium w-10"></th>
                            <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => toggleSort('vendorName')}>Vendor {sortField === 'vendorName' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                            <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => toggleSort('date')}>Date {sortField === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                            <th className="px-4 py-3 font-medium">Items Summary</th>
                            <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => toggleSort('totalAmount')}>Total {sortField === 'totalAmount' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                            <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => toggleSort('taxAmount')}>Tax {sortField === 'taxAmount' && (sortOrder === 'asc' ? '↑' : '↓')}</th>
                            <th className="px-4 py-3 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading bills...</td></tr>
                        ) : filteredBills.length === 0 ? (
                            <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No bills found in this view.</td></tr>
                        ) : (
                            filteredBills.map(bill => (
                                <DraggableBillRow key={bill.id} bill={bill} />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function DraggableBillRow({ bill }: { bill: any }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: bill.id,
        data: { bill }
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 999,
    } : undefined;

    const itemsSummary = bill.lineItems && bill.lineItems.length > 0
        ? bill.lineItems.map((i: any) => i.name).slice(0, 3).join(', ') + (bill.lineItems.length > 3 ? '...' : '')
        : '-';

    return (
        <tr
            ref={setNodeRef}
            style={style}
            className={cn("border-b border-border bg-card hover:bg-muted/50 transition-colors group",
                isDragging ? "opacity-50 shadow-xl ring-2 ring-primary" : ""
            )}
        >
            <td className="px-4 py-3">
                <div {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground opacity-50 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="w-4 h-4" />
                </div>
            </td>
            <td className="px-4 py-3 font-medium text-foreground max-w-[200px] truncate" title={bill.vendorName || 'Unknown'}>
                {bill.vendorName || <span className="text-muted-foreground italic">Unknown Vendor</span>}
            </td>
            <td className="px-4 py-3 text-muted-foreground whitespace-nowrap whitespace-nowrap">
                {bill.date ? (
                    <div className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(bill.date).toLocaleDateString()}
                    </div>
                ) : '-'}
            </td>
            <td className="px-4 py-3 text-muted-foreground max-w-[250px] truncate" title={itemsSummary}>
                {itemsSummary}
            </td>
            <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                {formatCurrency(bill.totalAmount)}
            </td>
            <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                {formatCurrency(bill.taxAmount)}
            </td>
            <td className="px-4 py-3 text-right">
                <button
                    onClick={() => {
                        const event = new CustomEvent('open-edit-modal', { detail: bill });
                        window.dispatchEvent(event);
                    }}
                    className="p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground rounded transition-colors inline-block"
                >
                    <Edit className="w-4 h-4" />
                </button>
            </td>
        </tr>
    )
}

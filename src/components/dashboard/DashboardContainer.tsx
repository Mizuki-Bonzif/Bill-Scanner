"use client"
import React, { useState, useEffect } from 'react';
import { DndContext, DragEndEvent, useSensor, useSensors, PointerSensor, closestCorners } from '@dnd-kit/core';
import { AppLayout } from '../layout/AppLayout';
import { BillTable } from '../bills/BillTable';
import { Analytics } from './Analytics';
import { useSearchParams } from 'next/navigation';

export function DashboardContainer() {
    const [bills, setBills] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const searchParams = useSearchParams();
    const groupId = searchParams.get('groupId');

    const fetchBills = async () => {
        setLoading(true);
        try {
            let url = '/api/bills';
            if (groupId && groupId !== 'uncategorized') {
                url += `?groupId=${groupId}`;
            }
            const res = await fetch(url);
            if (res.ok) {
                let data = await res.json();
                // Custom logic for uncategorized
                if (groupId === 'uncategorized') {
                    data = data.filter((b: any) => !b.groupId);
                }
                setBills(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBills();

        // Listen for custom event to refresh bills
        const handleRefresh = () => fetchBills();
        window.addEventListener('refresh-bills', handleRefresh);
        return () => window.removeEventListener('refresh-bills', handleRefresh);
    }, [groupId]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // 5px tolerance until drag starts, allowing clicking
            },
        })
    );

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        const billId = active.id as string;
        const targetGroupId = over.data.current?.groupId || null;

        // Optimistic UI update
        setBills(prev => prev.map(b => b.id === billId ? { ...b, groupId: targetGroupId } : b));

        // Persist changes
        try {
            const billToUpdate = bills.find(b => b.id === billId);
            if (billToUpdate) {
                await fetch(`/api/bills/${billId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...billToUpdate, groupId: targetGroupId })
                });
                // Dispatch event to refresh sidebar counts
                window.dispatchEvent(new Event('refresh-groups'));

                // If we are currently viewing a specific group and dragging OUT, remove it from view
                if (groupId && groupId !== 'all' && targetGroupId !== groupId && targetGroupId !== 'uncategorized') {
                    // If we drag from Uncategorized to a group, remove it from Uncategorized view
                    if (groupId === 'uncategorized' && targetGroupId) {
                        setBills(prev => prev.filter(b => b.id !== billId));
                    } else if (targetGroupId !== groupId) {
                        setBills(prev => prev.filter(b => b.id !== billId));
                    }
                } else if (targetGroupId === 'uncategorized' && groupId === 'uncategorized') {
                    // Keep it
                } else if (targetGroupId !== groupId && groupId !== null) {
                    setBills(prev => prev.filter(b => b.id !== billId));
                }
            }
        } catch (e) {
            console.error('Failed to update bill group', e);
            fetchBills(); // Revert on failure
        }
    };

    return (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
            <AppLayout>
                <div className="flex flex-col h-full space-y-4">
                    <div className="flex justify-between items-center bg-card p-6 rounded-xl border border-border shadow-sm">
                        <div>
                            <h1 className="text-2xl font-bold">
                                {groupId === 'uncategorized' ? 'Uncategorized Bills' : groupId ? 'Group Bills' : 'All Bills'}
                            </h1>
                            <p className="text-muted-foreground text-sm mt-1">Manage and organize your scanned receipts.</p>
                        </div>
                        <div>
                            <button
                                onClick={() => window.dispatchEvent(new Event('open-upload-modal'))}
                                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium shadow-sm hover:bg-primary/90 transition-colors"
                            >
                                + New Bill
                            </button>
                        </div>
                    </div>

                    <Analytics bills={bills} />

                    <div className="flex-1 min-h-0 bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
                        <BillTable bills={bills} loading={loading} />
                    </div>
                </div>
            </AppLayout>
        </DndContext>
    );
}

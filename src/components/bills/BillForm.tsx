"use client"
import React, { useState } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export function BillForm({ bill, onClose, onSuccess }: { bill: any, onClose: () => void, onSuccess: () => void }) {
    const [vendorName, setVendorName] = useState(bill.vendorName || '');
    const [date, setDate] = useState(bill.date ? bill.date.substring(0, 10) : '');
    const [totalAmount, setTotalAmount] = useState(bill.totalAmount || '');
    const [taxAmount, setTaxAmount] = useState(bill.taxAmount || '');
    const [lineItems, setLineItems] = useState<any[]>(bill.lineItems || []);
    const [isSaving, setIsSaving] = useState(false);

    const searchParams = useSearchParams();
    const currentGroupId = searchParams.get('groupId') !== 'uncategorized' && searchParams.get('groupId') !== null ? searchParams.get('groupId') : null;

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        const payload = {
            vendorName,
            date: date || null,
            totalAmount: totalAmount ? parseFloat(totalAmount) : null,
            taxAmount: taxAmount ? parseFloat(taxAmount) : null,
            lineItems: lineItems.map((item: any) => ({
                name: item.name || 'Unknown item',
                quantity: item.quantity ? parseInt(item.quantity) : 1,
                price: item.price ? parseFloat(item.price) : 0
            })),
            rawText: bill.rawText || null,
            groupId: bill.groupId || currentGroupId || null, // Preserve existing group, fallback to current view filter
        };

        try {
            const url = bill.isNew ? '/api/bills' : `/api/bills/${bill.id}`;
            const method = bill.isNew ? 'POST' : 'PUT';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                onSuccess();
            } else {
                alert('Failed to save bill');
            }
        } catch (error) {
            console.error(error);
            alert('An error occurred');
        } finally {
            setIsSaving(false);
        }
    };

    const addLineItem = () => {
        setLineItems([...lineItems, { name: '', quantity: 1, price: '' }]);
    };

    const removeLineItem = (index: number) => {
        setLineItems(lineItems.filter((_, i) => i !== index));
    };

    const updateLineItem = (index: number, field: string, value: any) => {
        const newItems = [...lineItems];
        newItems[index][field] = value;
        setLineItems(newItems);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-card w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl shadow-lg border border-border relative">
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <h2 className="text-xl font-bold">{bill.isNew ? 'Review & Save Bill' : 'Edit Bill'}</h2>
                    <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50" disabled={isSaving}>
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form id="bill-form" onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Vendor Name</label>
                            <input type="text" value={vendorName} onChange={e => setVendorName(e.target.value)} required placeholder="e.g. Walmart"
                                className="w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Date</label>
                            <input type="date" value={date} onChange={e => setDate(e.target.value)}
                                className="w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Total Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                <input type="number" step="0.01" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} required placeholder="0.00"
                                    className="w-full pl-7 pr-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Tax Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                <input type="number" step="0.01" value={taxAmount} onChange={e => setTaxAmount(e.target.value)} placeholder="0.00"
                                    className="w-full pl-7 pr-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" />
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-border">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Line Items</h3>
                            <button type="button" onClick={addLineItem} className="text-sm text-primary font-medium flex items-center gap-1 hover:text-primary/80 transition-colors">
                                <Plus className="w-4 h-4" /> Add Item
                            </button>
                        </div>

                        <div className="space-y-3">
                            {lineItems.length === 0 ? (
                                <p className="text-sm text-muted-foreground italic text-center py-4 bg-muted/20 border border-dashed rounded-md">No line items specified.</p>
                            ) : lineItems.map((item, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                    <input type="text" placeholder="Item name" value={item.name} onChange={e => updateLineItem(idx, 'name', e.target.value)} required
                                        className="flex-[2] px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring" />
                                    <input type="number" placeholder="Qty" value={item.quantity} onChange={e => updateLineItem(idx, 'quantity', e.target.value)} min="1" required
                                        className="w-20 px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring" />
                                    <div className="relative w-28">
                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">$</span>
                                        <input type="number" step="0.01" placeholder="Price" value={item.price} onChange={e => updateLineItem(idx, 'price', e.target.value)} required
                                            className="w-full pl-5 pr-2 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring" />
                                    </div>
                                    <button type="button" onClick={() => removeLineItem(idx)} className="p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors h-9">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {bill.rawText && (
                        <div className="pt-4 border-t border-border">
                            <h3 className="font-semibold mb-2 text-sm">Extracted Text (Reference)</h3>
                            <div className="bg-muted p-3 rounded-md max-h-32 overflow-y-auto text-xs font-mono whitespace-pre-wrap text-muted-foreground border border-border">
                                {bill.rawText}
                            </div>
                        </div>
                    )}
                </form>

                <div className="px-6 py-4 border-t border-border bg-muted/30 rounded-b-xl flex justify-end gap-3">
                    <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 font-medium text-sm text-foreground bg-background border border-input rounded-lg hover:bg-accent transition-colors disabled:opacity-50">
                        Cancel
                    </button>
                    <button type="submit" form="bill-form" disabled={isSaving} className="px-4 py-2 font-medium text-sm text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 flex items-center gap-2 transition-colors disabled:opacity-50">
                        {isSaving ? 'Saving...' : <><Save className="w-4 h-4" /> Save Bill</>}
                    </button>
                </div>
            </div>
        </div>
    );
}

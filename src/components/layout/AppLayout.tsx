"use client"
import React from 'react';
import { Sidebar } from './Sidebar';

export function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar />
            <main className="flex-1 overflow-y-auto w-full">
                <div className="mx-auto max-w-7xl max-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
}

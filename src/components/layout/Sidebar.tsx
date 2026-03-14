"use client"
import React, { useEffect, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Folder, Plus, Trash2, Edit2, Download, Home } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';
import { cn } from '@/lib/utils';
import { useRouter, useSearchParams } from 'next/navigation';

export function Sidebar() {
    const [groups, setGroups] = useState<any[]>([]);
    const searchParams = useSearchParams();
    const currentGroupId = searchParams.get('groupId');
    const router = useRouter();

    const fetchGroups = async () => {
        try {
            const res = await fetch('/api/groups');
            if (res.ok) {
                setGroups(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch groups', error);
        }
    };

    useEffect(() => {
        fetchGroups();

        // Listen for custom event to refresh groups (e.g. after uploading a bill or dropping a bill)
        const handleRefresh = () => fetchGroups();
        window.addEventListener('refresh-groups', handleRefresh);
        return () => window.removeEventListener('refresh-groups', handleRefresh);
    }, []);

    const currentRoute = !currentGroupId ? 'all' : currentGroupId;

    const createGroup = async () => {
        const name = prompt('Enter group name:');
        if (name) {
            await fetch('/api/groups', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            fetchGroups();
        }
    };

    const deleteGroup = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this group? Bills inside will become Uncategorized.')) {
            await fetch(`/api/groups/${id}`, { method: 'DELETE' });
            if (currentGroupId === id) router.push('/');
            fetchGroups();
            window.dispatchEvent(new Event('refresh-bills'));
        }
    };

    const renameGroup = async (id: string, currentName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const name = prompt('Enter new name:', currentName);
        if (name && name !== currentName) {
            await fetch(`/api/groups/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            fetchGroups();
        }
    };

    return (
        <div className="w-64 bg-card border-r border-border h-full flex flex-col p-4 shadow-sm shrink-0">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-xl font-bold tracking-tight text-primary flex items-center gap-2">
                    <Folder className="w-5 h-5" /> Receipts
                </h1>
                <ThemeToggle />
            </div>

            <div className="space-y-1 mb-6">
                <button
                    onClick={() => router.push('/')}
                    className={cn("w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium border border-transparent",
                        currentRoute === 'all' ? "bg-primary/10 text-primary border-primary/20" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                >
                    <Home className="w-4 h-4 shrink-0" />
                    <span className="truncate">All Bills</span>
                </button>
            </div>

            <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Groups</h2>
                <button onClick={createGroup} className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent transition-colors">
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 pb-4">
                <GroupItem
                    group={{ id: 'uncategorized', name: 'Uncategorized' }}
                    isActive={currentRoute === 'uncategorized'}
                    onClick={() => router.push(`/?groupId=uncategorized`)}
                    isVirtual
                />
                {groups.map(group => (
                    <GroupItem
                        key={group.id}
                        group={group}
                        isActive={currentRoute === group.id}
                        onClick={() => router.push(`/?groupId=${group.id}`)}
                        onDelete={(e: any) => deleteGroup(group.id, e)}
                        onRename={(e: any) => renameGroup(group.id, group.name, e)}
                        count={group._count?.bills}
                    />
                ))}
            </div>

            <div className="pt-4 mt-auto border-t border-border space-y-2">
                <a href={currentGroupId && currentGroupId !== 'uncategorized' ? `/api/export?groupId=${currentGroupId}` : "/api/export"} className="w-full flex justify-center items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm">
                    <Download className="w-4 h-4" />
                    Export {currentGroupId && currentGroupId !== 'uncategorized' ? 'Group' : 'All'}
                </a>
            </div>
        </div>
    );
}

function GroupItem({ group, isActive, onClick, onDelete, onRename, isVirtual, count }: any) {
    // Setup drop target for this group
    const droppableId = isVirtual ? 'group-uncategorized' : `group-${group.id}`;
    const { isOver, setNodeRef } = useDroppable({
        id: droppableId,
        data: { groupId: isVirtual ? null : group.id }
    });

    return (
        <div
            ref={setNodeRef}
            onClick={onClick}
            className={cn("group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-sm font-medium transition-colors border",
                isActive ? "bg-primary/10 text-primary border-primary/20" : "text-muted-foreground border-transparent hover:bg-accent hover:text-accent-foreground",
                isOver ? "bg-primary/20 border-primary border-dashed scale-[1.02] transform transition-transform" : ""
            )}
        >
            <div className="flex items-center gap-3 overflow-hidden">
                <Folder className={cn("w-4 h-4 shrink-0 transition-colors", isActive ? "text-primary fill-primary/20" : "")} />
                <span className="truncate">{group.name}</span>
            </div>

            {!isVirtual && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {count !== undefined && <span className="text-xs mr-1 bg-accent px-1.5 py-0.5 rounded-full">{count}</span>}
                    <button onClick={onRename} className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded transition-colors text-muted-foreground hover:text-foreground">
                        <Edit2 className="w-3 h-3" />
                    </button>
                    <button onClick={onDelete} className="p-1 hover:bg-destructive/20 text-destructive rounded transition-colors">
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            )}
        </div>
    )
}

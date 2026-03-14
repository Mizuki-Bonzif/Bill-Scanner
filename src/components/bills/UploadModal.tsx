"use client"
import React, { useState, useCallback } from 'react';
import { UploadCloud, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function UploadModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: (data: any) => void }) {
    const [isDragging, setIsDragging] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    }, []);

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            await handleFile(e.dataTransfer.files[0]);
        }
    }, []);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            await handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (file: File) => {
        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });
            const data = await res.json();
            if (res.ok) {
                onSuccess(data.parsedData);
            } else {
                alert(data.error || 'Failed to upload');
            }
        } catch (e) {
            alert('An error occurred during upload.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-card w-full max-w-md rounded-xl shadow-lg border border-border relative flex flex-col pt-5">
                <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1" disabled={isLoading}>
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-bold px-6 mb-2">Upload Bill</h2>
                <p className="px-6 text-sm text-muted-foreground mb-6">Upload a receipt or bill to automatically extract data using OCR.</p>

                <div className="p-6 pt-0">
                    <div
                        className={cn("border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors relative",
                            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
                            isLoading ? "pointer-events-none opacity-50" : ""
                        )}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        <input
                            type="file"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            accept="image/jpeg, image/png, application/pdf"
                            onChange={handleFileChange}
                            disabled={isLoading}
                        />
                        {isLoading ? (
                            <div className="flex flex-col items-center text-primary">
                                <Loader2 className="w-10 h-10 animate-spin mb-4" />
                                <p className="font-medium">Scanning Bill...</p>
                                <p className="text-sm text-muted-foreground mt-1">This might take a moment.</p>
                            </div>
                        ) : (
                            <>
                                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                                    <UploadCloud className="w-6 h-6" />
                                </div>
                                <p className="font-semibold mb-1">Click or drag file to this area to upload</p>
                                <p className="text-sm text-muted-foreground">Support for a single image file (JPG, PNG)</p>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

"use client"
import { DashboardContainer } from '@/components/dashboard/DashboardContainer';
import { UploadModal } from '@/components/bills/UploadModal';
import { BillForm } from '@/components/bills/BillForm';
import { Suspense, useState, useEffect } from 'react';

// Main page container with modals integrated. Modal states are managed via global events for simplicity in this structure.
function DashboardWithModals() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editBill, setEditBill] = useState<any>(null);

  useEffect(() => {
    const handleOpenUpload = () => setIsUploadOpen(true);
    const handleOpenEdit = (e: any) => setEditBill(e.detail);

    window.addEventListener('open-upload-modal', handleOpenUpload);
    window.addEventListener('open-edit-modal', handleOpenEdit);

    return () => {
      window.removeEventListener('open-upload-modal', handleOpenUpload);
      window.removeEventListener('open-edit-modal', handleOpenEdit);
    }
  }, []);

  return (
    <>
      <DashboardContainer />

      {isUploadOpen && (
        <UploadModal
          onClose={() => setIsUploadOpen(false)}
          onSuccess={(parsedData) => {
            setIsUploadOpen(false);
            setEditBill({ ...parsedData, isNew: true });
          }}
        />
      )}

      {editBill && (
        <BillForm
          bill={editBill}
          onClose={() => setEditBill(null)}
          onSuccess={() => {
            setEditBill(null);
            window.dispatchEvent(new Event('refresh-bills'));
            window.dispatchEvent(new Event('refresh-groups'));
          }}
        />
      )}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background">Loading...</div>}>
      <DashboardWithModals />
    </Suspense>
  );
}

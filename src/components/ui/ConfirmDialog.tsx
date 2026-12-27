'use client';

import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onCancel(); }}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-pcfi-green-900/70 backdrop-blur-[3px]" />
        <AlertDialog.Content className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh-2rem)] w-auto max-w-md -translate-y-1/2 overflow-y-auto rounded-[1.75rem] border border-white/70 bg-white p-5 shadow-[0_30px_90px_rgba(14,42,18,0.3)] focus:outline-none sm:p-7">
          <div className={`-mx-5 -mt-5 mb-6 h-1 sm:-mx-7 sm:-mt-7 ${danger ? 'bg-red-500' : 'bg-pcfi-green-600'}`} />
          <div className="flex items-start justify-between gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${danger ? 'bg-red-50 text-red-600' : 'bg-pcfi-green-50 text-pcfi-green-700'}`}>
              <AlertTriangle className="h-6 w-6" />
            </div>
            <AlertDialog.Cancel aria-label="Cancel and close" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pcfi-green-500">
              <X className="h-5 w-5" />
            </AlertDialog.Cancel>
          </div>
          <AlertDialog.Title className="mt-5 font-display text-xl font-bold text-gray-900">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-6 text-gray-600">{message}</AlertDialog.Description>
          <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 px-5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pcfi-green-500">Cancel</AlertDialog.Cancel>
            <AlertDialog.Action onClick={(event) => { event.preventDefault(); onConfirm(); }} className={`inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${danger ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-500' : 'bg-pcfi-green-700 hover:bg-pcfi-green-800 focus-visible:ring-pcfi-green-500'}`}>{confirmLabel}</AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

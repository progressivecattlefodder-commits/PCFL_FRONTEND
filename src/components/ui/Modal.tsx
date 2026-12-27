'use client';

import { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-xl',
  xl: 'sm:max-w-3xl',
};

export default function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-pcfi-green-900/70 backdrop-blur-[3px]" />
        <Dialog.Content
          aria-describedby={undefined}
          className={clsx(
            'modal-panel fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-0.75rem)] w-full flex-col overflow-hidden rounded-t-[1.75rem] border border-white/70 bg-white shadow-[0_30px_90px_rgba(14,42,18,0.3)] focus:outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[calc(100%-2rem)] sm:max-h-[min(90dvh,900px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[1.75rem]',
            sizeMap[size],
          )}
        >
          <div className="h-1 shrink-0 bg-gradient-to-r from-pcfi-green-600 via-pcfi-green-400 to-pcfi-gold-500" />
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-gradient-to-r from-pcfi-green-50/80 to-white px-5 py-4 sm:px-7 sm:py-5">
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-pcfi-green-700">PCFI Admin</p>
              <Dialog.Title className="font-display text-lg font-bold leading-tight text-pcfi-green-900 sm:text-xl">{title}</Dialog.Title>
            </div>
            <Dialog.Close aria-label="Close dialog" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm transition-colors hover:border-pcfi-green-200 hover:bg-pcfi-green-50 hover:text-pcfi-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pcfi-green-500">
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7 sm:py-6">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

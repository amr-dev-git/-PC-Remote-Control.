import { create } from 'zustand';

interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: 'default' | 'success' | 'destructive' | 'warning';
  action?: React.ReactNode;
}

interface ToastState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

let toastId = 0;

export const useToast = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = `${++toastId}-${Date.now()}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    return id;
  },

  dismiss: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  dismissAll: () => {
    set({ toasts: [] });
  },
}));

// Convenience functions
export function toast(options: Omit<Toast, 'id'>) {
  return useToast.getState().addToast(options);
}

export function toastSuccess(title: string, description?: string) {
  return toast({ title, description, variant: 'success' });
}

export function toastError(title: string, description?: string) {
  return toast({ title, description, variant: 'destructive' });
}

export function toastWarning(title: string, description?: string) {
  return toast({ title, description, variant: 'warning' });
}

export function toastInfo(title: string, description?: string) {
  return toast({ title, description, variant: 'default' });
}
'use client';

import { type CreateToasterReturn, createToaster } from '@chakra-ui/react';

export const toaster: CreateToasterReturn = createToaster({
  placement: 'top-end',
  pauseOnPageIdle: true,
});

export interface ToastOptions {
  title: string;
  description?: string;
  duration?: number;
}

export function showSuccessToast({ title, description, duration = 5000 }: ToastOptions) {
  return toaster.create({
    title,
    description,
    duration,
    type: 'success',
  });
}

export function showErrorToast({ title, description, duration = 5000 }: ToastOptions) {
  return toaster.create({
    title,
    description,
    duration,
    type: 'error',
  });
}

export function showInfoToast({ title, description, duration = 5000 }: ToastOptions) {
  return toaster.create({
    title,
    description,
    duration,
    type: 'info',
  });
}

export function showWarningToast({ title, description, duration = 5000 }: ToastOptions) {
  return toaster.create({
    title,
    description,
    duration,
    type: 'warning',
  });
}

export function showLoadingToast({ title, description }: Omit<ToastOptions, 'duration'>) {
  return toaster.create({
    title,
    description,
    type: 'loading',
  });
}

export function closeToast(id: string) {
  toaster.remove(id);
}

export function closeAllToasts() {
  toaster.dismiss();
}

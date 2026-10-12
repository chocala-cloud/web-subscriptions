import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  closeAllToasts,
  closeToast,
  showErrorToast,
  showInfoToast,
  showLoadingToast,
  showSuccessToast,
  showWarningToast,
  toaster,
} from '../../utils/toast';

describe('toast helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['success', showSuccessToast],
    ['error', showErrorToast],
    ['info', showInfoToast],
    ['warning', showWarningToast],
  ] as const)('creates a %s toast with default duration', (type, show) => {
    const create = vi.spyOn(toaster, 'create').mockReturnValue('id');

    show({ title: 'Title', description: 'Desc' });

    expect(create).toHaveBeenCalledWith({
      title: 'Title',
      description: 'Desc',
      duration: 5000,
      type,
    });
  });

  it('creates a loading toast without duration', () => {
    const create = vi.spyOn(toaster, 'create').mockReturnValue('id');

    showLoadingToast({ title: 'Loading' });

    expect(create).toHaveBeenCalledWith({
      title: 'Loading',
      description: undefined,
      type: 'loading',
    });
  });

  it('closes one or all toasts', () => {
    const remove = vi.spyOn(toaster, 'remove').mockImplementation(() => undefined);
    const dismiss = vi.spyOn(toaster, 'dismiss').mockImplementation(() => undefined);

    closeToast('id');
    closeAllToasts();

    expect(remove).toHaveBeenCalledWith('id');
    expect(dismiss).toHaveBeenCalled();
  });
});

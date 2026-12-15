'use client';
import { createComponentImplementation } from '@a2ui/react';
import { MessageApi } from '@/lib/catalog/apis';
import { cx } from './shared';

/** Highlighted message: information by default, or success, warning, danger. */
export const Message = createComponentImplementation(MessageApi, ({ props }) => {
  const status = props.status ?? 'information';
  return (
    <div className={cx('m3-message', status !== 'information' && `m3-message--${status}`)} role="status">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z" />
      </svg>
      <p>{props.text}</p>
    </div>
  );
});

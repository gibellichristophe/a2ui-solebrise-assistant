'use client';
import { createComponentImplementation } from '@a2ui/react';
import { ColumnApi } from '@/lib/catalog/apis';
import { cx, renderChildren } from './shared';

/** Vertical stack. */
export const Column = createComponentImplementation(ColumnApi, ({ props, buildChild }) => (
  <div className={cx('app-stack', `app-stack--${props.gap ?? 'medium'}`)}>{renderChildren(props.children, buildChild)}</div>
));

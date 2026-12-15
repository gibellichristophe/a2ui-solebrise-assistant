'use client';
import { createComponentImplementation } from '@a2ui/react';
import { RowApi } from '@/lib/catalog/apis';
import { renderChildren } from './shared';

/** Responsive grid for cards and key figures. */
export const Row = createComponentImplementation(RowApi, ({ props, buildChild }) => (
  <div className="app-grid">{renderChildren(props.children, buildChild)}</div>
));

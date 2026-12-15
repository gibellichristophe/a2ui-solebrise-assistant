'use client';
import { createComponentImplementation } from '@a2ui/react';
import { KeyFigureApi } from '@/lib/catalog/apis';

/** Key figure on a raised surface (not a Material component). */
export const KeyFigure = createComponentImplementation(KeyFigureApi, ({ props }) => (
  <div className="app-key-figure" data-surface="container">
    <p className="app-key-figure__value">{props.value}</p>
    <p className="m3-body-medium">{props.label}</p>
  </div>
));

'use client';
import { createComponentImplementation } from '@a2ui/react';
import { TagApi } from '@/lib/catalog/apis';
import { cx } from './shared';

/** Small label in one of the three Material container colours. */
export const Tag = createComponentImplementation(TagApi, ({ props }) => (
  <span className={cx('m3-label', props.color && props.color !== 'primary' && `m3-label--${props.color}`)}>{props.label}</span>
));

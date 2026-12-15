'use client';
import { createComponentImplementation } from '@a2ui/react';
import { ButtonApi } from '@/lib/catalog/apis';
import { cx, dispatch } from './shared';

/** Material button: filled when primary, tonal by default. Its action is sent to the agent. */
export const Button = createComponentImplementation(ButtonApi, ({ props }) => (
  <button
    type="button"
    className={cx('m3-button', props.variant !== 'primary' && 'm3-button--tonal')}
    onClick={() => dispatch(props.action)}
  >
    {props.label}
  </button>
));

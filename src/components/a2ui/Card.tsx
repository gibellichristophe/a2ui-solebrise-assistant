'use client';
import { createComponentImplementation } from '@a2ui/react';
import { CardApi } from '@/lib/catalog/apis';
import { dispatch } from './shared';

/** Material filled card; .m3-card__action makes the whole card clickable. */
export const Card = createComponentImplementation(CardApi, ({ props }) => (
  <article className="m3-card">
    {props.tag ? <span className="m3-label">{props.tag}</span> : null}
    <h3 className="m3-card__title m3-title-medium">{props.title}</h3>
    <p className="m3-card__text m3-body-medium">{props.text}</p>
    {props.action && props.actionLabel ? (
      <button type="button" className="m3-card__action" onClick={() => dispatch(props.action)}>
        {props.actionLabel}
      </button>
    ) : null}
  </article>
));

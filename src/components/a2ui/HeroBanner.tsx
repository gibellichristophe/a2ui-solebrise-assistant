'use client';
import { createComponentImplementation } from '@a2ui/react';
import { HeroBannerApi } from '@/lib/catalog/apis';
import { HeroSun } from '@/components/shared/HeroSun';
import { dispatch } from './shared';

/** Hero in its own colour scheme, Signature by default. */
export const HeroBanner = createComponentImplementation(HeroBannerApi, ({ props }) => (
  <section className="app-hero" data-scheme={props.tone ?? 'signature'}>
    <HeroSun />
    <div className="app-hero__content">
      {props.eyebrow ? <p className="m3-label-large app-hero__eyebrow">{props.eyebrow}</p> : null}
      <h1 className="m3-display-medium">{props.title}</h1>
      <p className="m3-title-large app-hero__lead">{props.text}</p>
      {props.action && props.actionLabel ? (
        <button type="button" className="m3-button m3-button--medium" onClick={() => dispatch(props.action)}>
          {props.actionLabel}
        </button>
      ) : null}
    </div>
  </section>
));

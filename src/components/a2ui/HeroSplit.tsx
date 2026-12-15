'use client';
import { createComponentImplementation } from '@a2ui/react';
import { HeroSplitApi } from '@/lib/catalog/apis';
import { HeroSun } from '@/components/shared/HeroSun';

/** Hero in the Accent scheme: the title on the left, a key figure on a raised surface on the right. */
export const HeroSplit = createComponentImplementation(HeroSplitApi, ({ props }) => (
  <section className="app-hero" data-scheme="accent">
    <HeroSun />
    <div className="app-hero__content app-hero__split">
      <div className="app-hero__text">
        {props.eyebrow ? <p className="m3-label-large app-hero__eyebrow">{props.eyebrow}</p> : null}
        <h1 className="m3-display-medium">{props.title}</h1>
        <p className="m3-title-large app-hero__lead">{props.text}</p>
      </div>
      <div className="app-key-figure app-hero__figure" data-surface="container-high">
        <p className="app-key-figure__value">{props.value}</p>
        <p className="m3-body-medium">{props.label}</p>
      </div>
    </div>
  </section>
));

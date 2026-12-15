'use client';
import { createComponentImplementation } from '@a2ui/react';
import { TextApi } from '@/lib/catalog/apis';

/** Text in the Material 3 type scale. */
export const Text = createComponentImplementation(TextApi, ({ props }) => {
  switch (props.variant) {
    case 'title':
      return <h2 className="m3-headline-small">{props.text}</h2>;
    case 'subtitle':
      return <h3 className="m3-title-medium">{props.text}</h3>;
    case 'lead':
      return <p className="m3-title-large">{props.text}</p>;
    case 'caption':
      return <p className="m3-body-small app-caption">{props.text}</p>;
    default:
      return <p className="m3-body-large">{props.text}</p>;
  }
});

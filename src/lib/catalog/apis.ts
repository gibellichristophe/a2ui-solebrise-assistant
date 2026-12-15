/**
 * Solébrise component catalog for A2UI v1.0: the component APIs (Zod schemas).
 *
 * Shared by the server (prompt generation and validation with @a2ui/agent)
 * and the client (React rendering with @a2ui/react). No React import here.
 * The descriptions are read by the model: keep them short and directive.
 */
import { z } from 'zod';
import { CommonSchemas } from '@a2ui/web_core/v1_0';

export const CATALOG_ID = 'https://solebrise.example/a2ui/catalogs/site/v1.json';

/**
 * Adds our description to a common A2UI type without losing its `REF:#/$defs/<Name>` marker,
 * by which A2UI recognises the type.
 * Not A2UI's own dynamicString() / childList(): in @a2ui/web_core 0.18.0 they write the
 * literal text "${description}" instead of the description (escaped template literal).
 */
function describeA2uiType<T extends z.ZodTypeAny>(schema: T, name: string, description: string): T {
  return schema.describe(`REF:#/$defs/${name}|${description}`) as T;
}

const text = (description: string) => describeA2uiType(CommonSchemas.DynamicString, 'DynamicString', description);
const children = (description: string) => describeA2uiType(CommonSchemas.ChildList, 'ChildList', description);
const child = (description: string) => describeA2uiType(CommonSchemas.Child, 'Child', description);
const action = (description: string) => describeA2uiType(CommonSchemas.Action, 'Action', description);

export const ColumnApi = {
  name: 'Column',
  schema: z
    .object({
      children: children('Component ids stacked vertically.'),
      gap: z.enum(['small', 'medium', 'large']).optional().describe('Space between children. Default medium.'),
    })
    .strict()
    .describe('Vertical stack. Use it as the root of every answer.'),
};

export const RowApi = {
  name: 'Row',
  schema: z
    .object({
      children: children('Component ids laid out side by side; they wrap on small screens.'),
    })
    .strict()
    .describe('Responsive grid for 2 to 4 Card or KeyFigure components.'),
};

export const TextApi = {
  name: 'Text',
  schema: z
    .object({
      text: text('Plain text, no Markdown.'),
      variant: z
        .enum(['title', 'subtitle', 'lead', 'body', 'caption'])
        .optional()
        .describe('title: block title. subtitle: small heading. lead: intro sentence. body: default. caption: source or note.'),
    })
    .strict()
    .describe('Text in the type scale of the site.'),
};

export const KeyFigureApi = {
  name: 'KeyFigure',
  schema: z
    .object({
      value: text('The figure with its unit, e.g. "6 200" or "2,4 Md€".'),
      label: text('What the figure measures, one short line.'),
    })
    .strict()
    .describe('A key figure. Put 2 to 4 of them in a Row.'),
};

export const CardApi = {
  name: 'Card',
  schema: z
    .object({
      title: text('Card title, a few words.'),
      text: text('One or two sentences.'),
      tag: text('Optional category shown as a pill above the title.').optional(),
      actionLabel: text('Optional label of the link at the bottom of the card.').optional(),
      action: action('Optional event sent when the card is chosen. Requires actionLabel.').optional(),
    })
    .strict()
    .describe('Card for an activity, an offer or a topic. Put 2 to 3 cards in a Row.'),
};

export const TagApi = {
  name: 'Tag',
  schema: z
    .object({
      label: text('Short label.'),
      color: z.enum(['primary', 'secondary', 'tertiary']).optional().describe('primary: green, default. secondary: grey green. tertiary: amber.'),
    })
    .strict()
    .describe('Small pill to categorise content.'),
};

export const ButtonApi = {
  name: 'Button',
  schema: z
    .object({
      label: text('Button label, a short verb phrase.'),
      action: action('Event sent to the assistant when the button is pressed.'),
      variant: z.enum(['primary', 'secondary']).optional().describe('primary: main action, at most one. secondary: default.'),
    })
    .strict()
    .describe('Button that sends an event to the assistant, e.g. a follow-up question.'),
};

export const TabsApi = {
  name: 'Tabs',
  schema: z
    .object({
      tabs: z
        .array(
          z.object({
            title: text('Tab label, one or two words.'),
            child: child('Id of the component shown in this tab.'),
          }),
        )
        .min(2)
        .max(5)
        .describe('2 to 5 tabs.'),
    })
    .strict()
    .describe('Tabs to compare or split related content.'),
};

export const MessageApi = {
  name: 'Message',
  schema: z
    .object({
      text: text('The message, one or two sentences.'),
      status: z.enum(['information', 'success', 'warning', 'danger']).optional().describe('Default information.'),
    })
    .strict()
    .describe('Highlighted notice, e.g. a tip or a limit of the answer.'),
};

export const LinkApi = {
  name: 'Link',
  schema: z
    .object({
      label: text('Link text.'),
      url: z.string().url().describe('Absolute https URL, taken from the official links.'),
    })
    .strict()
    .describe('External link, opened in a new tab.'),
};

export const HeroBannerApi = {
  name: 'HeroBanner',
  schema: z
    .object({
      title: text('Page title, a few words. Shown as the main heading.'),
      text: text('One or two sentences that say what the page offers.'),
      eyebrow: text('Optional small line above the title, e.g. the audience.').optional(),
      actionLabel: text('Optional label of the main button.').optional(),
      action: action('Optional event of the main button. Requires actionLabel.').optional(),
      tone: z.enum(['signature', 'highlight']).optional().describe('signature: dark green, default. highlight: green tint.'),
    })
    .strict()
    .describe('Large banner that opens a page. Use it once, first, for an offer, a service or a topic.'),
};

export const HeroSplitApi = {
  name: 'HeroSplit',
  schema: z
    .object({
      title: text('Page title, a few words. Shown as the main heading.'),
      text: text('One or two sentences that say what the page offers.'),
      value: text('The key figure with its unit, e.g. "3 GW".'),
      label: text('What the figure measures, with its year.'),
      eyebrow: text('Optional small line above the title.').optional(),
    })
    .strict()
    .describe('Banner that opens a page with a key figure beside the title. Use it once, first, when one figure sums up the request.'),
};

export const COMPONENT_APIS = [
  ColumnApi,
  RowApi,
  TextApi,
  KeyFigureApi,
  CardApi,
  TagApi,
  ButtonApi,
  TabsApi,
  MessageApi,
  LinkApi,
  HeroBannerApi,
  HeroSplitApi,
] as const;

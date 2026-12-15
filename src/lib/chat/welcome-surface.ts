/**
 * Static A2UI v1.0 messages for the welcome screen: rendered with the same
 * Solébrise catalog as the agent's answers, without calling the model.
 */
import type { AgentToRendererMessage } from '@a2ui/agent';
import { CATALOG_ID } from '../catalog/apis';

const ask = (question: string) => ({ event: { name: 'ask', userMessage: question, context: { question } } });

export const WELCOME_MESSAGES: readonly AgentToRendererMessage[] = [
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'welcome',
      catalogId: CATALOG_ID,
      components: [
        { id: 'root', component: 'Column', children: ['intro', 'starters'] },
        { id: 'intro', component: 'Text', variant: 'lead', text: 'Posez une question sur Solébrise ou choisissez un sujet.' },
        { id: 'starters', component: 'Row', children: ['figures', 'activities', 'offers'] },
        {
          id: 'figures',
          component: 'Card',
          tag: 'Entreprise',
          title: 'Chiffres clés',
          text: "Chiffre d'affaires, clients, capacité renouvelable.",
          actionLabel: 'Voir les chiffres',
          action: ask("Quels sont les chiffres clés de Solébrise ?"),
        },
        {
          id: 'activities',
          component: 'Card',
          tag: 'Métiers',
          title: 'Activités',
          text: 'Renouvelables, chaleur, stockage, services.',
          actionLabel: 'Découvrir les activités',
          action: ask("Quelles sont les activités de Solébrise ?"),
        },
        {
          id: 'offers',
          component: 'Card',
          tag: 'Particuliers',
          title: 'Offres',
          text: 'Électricité verte, gaz, solaire, recharge.',
          actionLabel: 'Comparer les offres',
          action: ask('Quelles offres Solébrise propose aux particuliers ?'),
        },
      ],
    },
  } as AgentToRendererMessage,
];

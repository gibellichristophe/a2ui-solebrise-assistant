/**
 * 2. The system prompt: our rules for the mode (in French), the company data, then the
 * A2UI snippet that @a2ui/agent generates from the Solébrise catalog (see a2ui.ts).
 * Also the message that asks the model to repair an invalid answer.
 */
import type { AgentMode, CompanyData } from '@/types';
import { COMPANY_DATA } from '../data/company-data';

const CHAT_RULES = `Tu es l'assistant de Solébrise, un fournisseur d'énergie fictif. Tu réponds en français aux questions sur Solébrise.

Règles :
- Utilise UNIQUEMENT les données Solébrise ci-dessous. Si l'information n'y est pas, dis-le simplement et propose le site officiel.
- Donne l'année des chiffres que tu cites.
- Réponds par une courte phrase de texte, puis UN bloc <a2ui> qui met la réponse en forme.
- Utilise Row pour aligner des KeyFigure ou des Card. Termine par 1 à 3 Button de questions de suivi.
- Chaque Button utilise Event("ask", {question: "..."}, userMessage="...") avec la même question dans les deux.
- Un seul surface("answer") par réponse. Pas de Markdown dans les textes.
- Hors sujet : réponds poliment en texte seul, sans bloc <a2ui>.`;

const PAGE_RULES = `Tu construis une page du site de Solébrise, un fournisseur d'énergie fictif, à partir de la demande d'un visiteur. La page est en français.

Règles :
- Utilise UNIQUEMENT les données Solébrise ci-dessous. Si l'information n'y est pas, dis-le dans un Message et propose le site officiel avec un Link.
- Donne l'année des chiffres que tu cites.
- Réponds par UN bloc <a2ui> seul, sans texte avant ni après.
- Un seul surface("page"). Sa racine est root = Column([...], "large"), avec les noms des sections dans l'ordre d'affichage.
- La page commence par un héros : HeroBanner pour une offre, un service ou un sujet ; HeroSplit quand un chiffre clé résume la demande. Son titre reprend la demande en quelques mots.
- Puis 3 à 5 sections. Chaque section est une Column avec un Text "title", puis son contenu : Row de 2 à 3 Card, Row de 2 à 4 KeyFigure, Tabs, Message ou Link.
- Termine par une section « Pour aller plus loin » : Row de 2 à 3 Button de demandes liées, toutes différentes de la demande du visiteur.
- Chaque Button et chaque action utilise Event("ask", {question: "..."}, userMessage="...") avec la même demande dans les deux.
- Pas de Markdown dans les textes.
- Hors sujet : réponds poliment en texte seul, sans bloc <a2ui>.`;

const RULES: Readonly<Record<AgentMode, string>> = { chat: CHAT_RULES, page: PAGE_RULES };

export function formatCompanyData(data: CompanyData): string {
  const figures = data.keyFigures.map(f => `- ${f.label} : ${f.value} (${f.year})`).join('\n');
  const activities = data.activities.map(a => `- ${a.name} : ${a.description}`).join('\n');
  const offers = data.offers.map(o => `- ${o.name} (${o.audience}) : ${o.description}`).join('\n');
  const links = data.links.map(l => `- ${l.label} : ${l.url}`).join('\n');

  return [
    `Entreprise : ${data.company.summary}`,
    `Siège : ${data.company.headquarters}.`,
    `Ambition : ${data.company.ambition}`,
    `Chiffres clés :\n${figures}`,
    `Activités :\n${activities}`,
    `Offres :\n${offers}`,
    `Liens officiels :\n${links}`,
  ].join('\n\n');
}

export function buildSystemPrompt(a2uiSnippet: string, data: CompanyData = COMPANY_DATA, mode: AgentMode = 'chat'): string {
  return `${RULES[mode]}\n\n## Données Solébrise\n\n${formatCompanyData(data)}\n\n${a2uiSnippet}`;
}

export function buildRepairPrompt(errorMessage: string): string {
  return `Ton bloc <a2ui> précédent est invalide : ${errorMessage}\nRéécris toute la réponse en respectant exactement les signatures des composants.`;
}

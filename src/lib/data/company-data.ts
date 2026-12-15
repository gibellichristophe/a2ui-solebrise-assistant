/**
 * Demo data about Solébrise, given to the model as its only source.
 * Solébrise does not exist: the company, its figures and its offers are invented.
 */
import type { CompanyData } from '@/types';

export const COMPANY_DATA: CompanyData = {
  company: {
    name: 'Solébrise',
    summary:
      "Fournisseur d'énergie fictif, imaginé pour cette démonstration. Solébrise produit de l'électricité solaire et éolienne, fournit de l'électricité et du gaz, et aide ses clients à consommer moins.",
    headquarters: 'Nantes, France',
    ambition: 'Une énergie 100 % renouvelable pour tous nos clients en 2035.',
  },
  keyFigures: [
    { label: "Chiffre d'affaires", value: '2,4 Md€', year: 2025 },
    { label: 'Collaborateurs', value: '≈ 6 200', year: 2025 },
    { label: 'Clients', value: '1,8 million', year: 2025 },
    { label: 'Capacité renouvelable installée', value: '≈ 3 GW', year: 2025 },
  ],
  activities: [
    { name: 'Solaire et éolien', description: 'Construction et exploitation de parcs solaires et éoliens, à terre et en mer.' },
    { name: 'Chaleur locale', description: 'Réseaux de chaleur alimentés par la géothermie et la biomasse pour les villes.' },
    { name: 'Stockage', description: 'Batteries qui gardent l’électricité du vent et du soleil pour les heures de pointe.' },
    { name: 'Fourniture', description: 'Électricité et gaz pour les particuliers, les professionnels et les collectivités.' },
    { name: 'Services', description: 'Rénovation énergétique, suivi des consommations et bornes de recharge.' },
  ],
  offers: [
    { name: 'Électricité verte', audience: 'particuliers', description: 'Électricité couverte par des garanties d’origine renouvelable, à prix fixe un ou deux ans.' },
    { name: 'Gaz et biométhane', audience: 'particuliers', description: 'Gaz à prix fixe ou indexé, avec 10 à 50 % de biométhane au choix.' },
    { name: 'Solaire à la maison', audience: 'particuliers', description: 'Étude, pose et suivi de panneaux solaires pour consommer sa propre électricité, avec batterie en option.' },
    { name: 'Recharge à domicile', audience: 'particuliers', description: 'Borne de recharge installée chez soi et tarif réduit la nuit pour la voiture électrique.' },
    { name: 'Contrat long terme (PPA)', audience: 'entreprises', description: 'Électricité d’un parc solaire ou éolien à prix stable, sur 10 à 20 ans.' },
  ],
  // example.com is reserved for examples: these links never reach a real company.
  links: [
    { label: 'Site de Solébrise (fictif)', url: 'https://example.com' },
    { label: 'Espace client (fictif)', url: 'https://www.example.com' },
  ],
};

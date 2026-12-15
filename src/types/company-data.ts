/**
 * The company data given to the model (the values are in src/lib/data/company-data.ts).
 */
export interface KeyFigure {
  readonly label: string;
  readonly value: string;
  readonly year: number;
}

export interface Activity {
  readonly name: string;
  readonly description: string;
}

export interface Offer {
  readonly name: string;
  readonly audience: 'particuliers' | 'entreprises';
  readonly description: string;
}

export interface OfficialLink {
  readonly label: string;
  readonly url: string;
}

export interface CompanyData {
  readonly company: {
    readonly name: string;
    readonly summary: string;
    readonly headquarters: string;
    readonly ambition: string;
  };
  readonly keyFigures: readonly KeyFigure[];
  readonly activities: readonly Activity[];
  readonly offers: readonly Offer[];
  readonly links: readonly OfficialLink[];
}

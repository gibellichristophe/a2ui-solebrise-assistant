import { HomeSearch } from '@/components/home/HomeSearch';
import { HeroSun } from '@/components/shared/HeroSun';

/** Home: one question, and the page that answers it is built by the model. */
export default function HomePage() {
  return (
    <section className="app-hero app-home-hero" data-scheme="signature" aria-labelledby="home-title">
      <HeroSun />
      <div className="app-hero__content">
        <p className="m3-label-large app-hero__eyebrow">Particuliers, professionnels, entreprises</p>
        <h1 id="home-title" className="m3-display-large">
          Que pouvons-nous faire pour vous ?
        </h1>
        <p className="m3-title-large app-hero__lead">Décrivez votre besoin : nous construisons la page qui y répond.</p>
        <HomeSearch />
      </div>
    </section>
  );
}

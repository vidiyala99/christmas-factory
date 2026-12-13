import { CreateFamilyForm } from './create-form';

export default function Home() {
  return (
    <>
      <header className="hero">
        <p className="eyebrow">Family Santa Factory</p>
        <h1>Everyone&apos;s flying home.</h1>
        <p className="lede">
          Type the names. Everyone answers 3 quick questions on their own link. Each person gets a page with their
          Secret Santa giftee, gift ideas, and memories the family wrote.
        </p>
      </header>
      <section className="card">
        <CreateFamilyForm />
      </section>
    </>
  );
}

import { CreateFamilyForm } from './create-form';

export default function Home() {
  return (
    <>
      <header className="hero">
        <p className="eyebrow">Christmas Factory</p>
        <h1>Everyone&apos;s flying home.</h1>
        <p className="lede">
          Write one line about each person. The factory builds everyone a personal invite (Secret Santa, dinner,
          family tree, fun plans) and opens each one with the part that person will love most.
        </p>
      </header>
      <section className="card">
        <CreateFamilyForm />
      </section>
    </>
  );
}

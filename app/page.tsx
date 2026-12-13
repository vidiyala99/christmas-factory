import { CreateFamilyForm } from './create-form';
import { ParcelPaper } from './parcel-paper';

const STEPS = [
  ['Write one line per person', 'A name and a little about them is enough.'],
  ['The factory builds and checks each invite', 'Review the invites and approve them when you’re ready.'],
  ['Everyone unwraps theirs', 'Send each person their own link. They unwrap it and RSVP in one tap.'],
];

export default function Home() {
  return (
    <div className="landing">
      <header className="parcel-stage">
        <div className="content-wrap landing-hero">
          <div>
            <p className="eyebrow">Christmas Factory</p>
            <h1>Everyone&apos;s<br /> flying <em>home.</em></h1>
            <p className="lede">Make Christmas invites that feel like opening a present. Each one starts with something that person loves.</p>
            <a className="btn parcel-cta" href="#guest-list">Start your guest list <span aria-hidden="true">↓</span></a>
          </div>
          <div className="parcel landing-parcel">
            <ParcelPaper recipient="the whole family" />
          </div>
        </div>
      </header>
      <div className="content-wrap landing-body">
        <section aria-labelledby="how-it-works">
          <p className="eyebrow">From notes to parcels</p>
          <h2 id="how-it-works">How it works</h2>
          <ol className="landing-steps">
            {STEPS.map(([title, description], index) => (
              <li key={title}>
                <span aria-hidden="true">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="card festive guest-list" id="guest-list" aria-labelledby="guest-list-heading">
          <p className="eyebrow">The guest list</p>
          <h2 id="guest-list-heading">Who&apos;s coming home?</h2>
          <CreateFamilyForm />
        </section>
      </div>
    </div>
  );
}

import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="hero editorial-hero">
      <p className="eyebrow">Christmas Factory · Parcel not found</p>
      <h1>That link doesn&apos;t work</h1>
      <p className="lede">Check that you copied the whole link, or ask the organizer to send it again.</p>
      <Link className="btn parcel-cta" href="/">Start a new family</Link>
    </section>
  );
}

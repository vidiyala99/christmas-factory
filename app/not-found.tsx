import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="card festive">
      <h1>That link doesn&apos;t work</h1>
      <p>Check that you copied the whole link, or ask the organizer to send it again.</p>
      <Link href="/">Start a new family</Link>
    </section>
  );
}

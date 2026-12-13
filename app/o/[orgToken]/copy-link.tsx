'use client';

import { useState } from 'react';

export function CopyLink({ path, label = 'Copy link' }: { path: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copy this link', url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button type="button" className="btn small" onClick={copy}>
      {copied ? 'Copied!' : label}
    </button>
  );
}

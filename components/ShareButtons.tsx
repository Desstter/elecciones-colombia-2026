"use client";

import { useState } from "react";

export default function ShareButtons({
  url,
  text,
}: {
  url: string;
  text: string;
}) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const shareText = `${text} ${url}`;

  async function nativeOrCopy() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Resultados Colombia 2026", text, url });
        return;
      } catch {
        /* usuario canceló: caemos a copiar */
      }
    }
    await copy();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  }

  const btn =
    "inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors";

  return (
    <div className="flex flex-wrap gap-2">
      <a
        className={`${btn} bg-[#25D366] text-black hover:opacity-90`}
        href={`https://wa.me/?text=${enc(shareText)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp
      </a>
      <a
        className={`${btn} bg-black text-white ring-1 ring-line hover:bg-panel2`}
        href={`https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        X
      </a>
      <a
        className={`${btn} bg-[#1877F2] text-white hover:opacity-90`}
        href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Facebook
      </a>
      <button className={`${btn} bg-accent text-ink hover:opacity-90`} onClick={copy}>
        {copied ? "¡Copiado!" : "Copiar enlace"}
      </button>
      <button
        className={`${btn} border border-line bg-panel2 text-white sm:hidden`}
        onClick={nativeOrCopy}
      >
        Compartir…
      </button>
    </div>
  );
}

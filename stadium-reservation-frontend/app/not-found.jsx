import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-32 grid lg:grid-cols-[1fr_1fr] gap-10 items-center">
      <div>
        <span className="eyebrow">404</span>
        <h1 className="mt-3 text-[56px] sm:text-[72px] tracking-tight font-semibold leading-[0.95]">
          Wrong gate.
        </h1>
        <p className="mt-5 text-[15px] text-[color:var(--color-mute)] max-w-[42ch] leading-relaxed">
          The page you tried to reach doesn't exist. Head back to the home pitch.
        </p>
        <Link href="/" className="btn btn-primary mt-8 inline-flex">Back to home</Link>
      </div>
      <div className="font-mono text-[140px] leading-none text-[color:var(--color-paper-2)] hidden lg:block select-none">
        404
      </div>
    </div>
  );
}

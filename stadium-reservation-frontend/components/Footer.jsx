import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#e6e3d8] bg-[color:var(--color-paper-2)]">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="text-[20px] font-semibold tracking-tight">Statium</div>
          <p className="mt-3 text-[14px] text-[color:var(--color-mute)] max-w-[40ch] leading-relaxed">
            Match tickets without the bot queue. Pick a stadium, pick a seat,
            walk in.
          </p>
        </div>
        <FooterCol title="Fans">
          <FooterLink href="/matches">Matches</FooterLink>
          <FooterLink href="/stadiums">Stadiums</FooterLink>
          <FooterLink href="/my-tickets">My tickets</FooterLink>
        </FooterCol>
        <FooterCol title="Account">
          <FooterLink href="/login">Sign in</FooterLink>
          <FooterLink href="/register">Register</FooterLink>
        </FooterCol>
        <FooterCol title="Operators">
          <FooterLink href="/admin">Admin console</FooterLink>
          <a
            href="http://localhost:8081/swagger-ui/index.html"
            target="_blank"
            rel="noreferrer"
            className="text-[14px] text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)]"
          >
            API docs
          </a>
        </FooterCol>
      </div>
      <div className="border-t border-[#dcd9cd]">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-5 flex items-center justify-between text-[12px] text-[color:var(--color-mute)]">
          <span>© {new Date().getFullYear()} Statium Reservation</span>
          <span className="font-mono">v1.0 · built with the design-taste skill</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }) {
  return (
    <div>
      <div className="text-[13px] font-medium text-[color:var(--color-ink)]">{title}</div>
      <ul className="mt-3 flex flex-col gap-2">{children}</ul>
    </div>
  );
}
function FooterLink({ href, children }) {
  return (
    <li>
      <Link
        href={href}
        className="text-[14px] text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)] transition-colors"
      >
        {children}
      </Link>
    </li>
  );
}

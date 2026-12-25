import { site } from "@/content/site";

/* Drawn for LYNORM from straight lines and 45 degree cuts. */
const icons: Record<string, React.ReactNode> = {
  Instagram: (
    <>
      <path d="M2 2h16l4 4v16H6l-4-4z" />
      <path d="M8.5 8.5h7v7h-7z" />
      <path d="M17.6 6.4h.1" strokeWidth="3" strokeLinecap="square" />
    </>
  ),
  LinkedIn: (
    <>
      <path d="M2 2h20v20H2z" />
      <path d="M7 10.5V17M7 7v.1M11.5 17v-6.5M11.5 13l2.5-2.5h1l2 2V17" />
    </>
  ),
  Facebook: (
    <>
      <path d="M2 2h20v20H2z" />
      <path d="M13 22v-12l3-3h2M9.5 13H17" />
    </>
  ),
  TikTok: <path d="M13 2v13.5L9.5 19H7l-2.5-2.5V14L7 11.5h2M13 2l5.5 5.5H20" />,
  YouTube: (
    <>
      <path d="M2 5h16l4 4v10H6l-4-4z" />
      <path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" />
    </>
  ),
};

/** Social icons. One without an address in src/content/site.ts is shown but cannot be clicked. */
export function Social() {
  return (
    <ul className="social">
      {site.social.map((s) => (
        <li key={s.name}>
          {s.url ? (
            <a
              className="icon-btn"
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LYNORM on ${s.name}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden
              >
                {icons[s.name]}
              </svg>
            </a>
          ) : (
            <span className="icon-btn social-soon" title={`${s.name}, coming soon`}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden
              >
                {icons[s.name]}
              </svg>
              <span className="vh">{s.name}, coming soon</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

import { Seal } from "./Seal";

/** The seller tag on a founder. It opens the public profile, so anyone can check it. */
export function SellerBadge({ text, profile }: { text: string; profile: string }) {
  return (
    <a className="seller" href={profile} target="_blank" rel="noopener noreferrer">
      <Seal />
      <span>{text}</span>
    </a>
  );
}

import { getImageProps } from "next/image";

/** The three cuts of each picture: file name ending, width and height. */
const CUT = {
  tall: ["", 1280, 1600],
  wide: ["-wide", 1500, 1050],
  square: ["-square", 1440, 1440],
} as const;
type Cut = keyof typeof CUT;

/** A service picture. Every one exists in more than one cut, so each frame gets the cut that fits it and nothing is lost at the edges. */
export function ServicePicture({
  slug,
  base,
  at,
  sizes,
  first = false,
}: {
  slug: string;
  base: Cut;
  at?: Record<string, Cut>;
  sizes: string;
  first?: boolean;
}) {
  const props = (cut: Cut) =>
    getImageProps({
      alt: "",
      quality: 82,
      src: `/service-art/${slug}${CUT[cut][0]}.webp`,
      width: CUT[cut][1],
      height: CUT[cut][2],
      sizes,
      loading: first ? "eager" : "lazy",
    }).props;
  return (
    <picture>
      {Object.entries(at ?? {}).map(([media, cut]) => {
        const p = props(cut);
        return <source key={media} media={media} srcSet={p.srcSet} sizes={p.sizes} />;
      })}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the props come from next/image and carry the alt */}
      <img {...props(base)} />
    </picture>
  );
}

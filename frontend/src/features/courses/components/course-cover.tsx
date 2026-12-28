import Image from "next/image";

/** The cover image, or a krama pattern while the course has none. Set the width with className. */
export function CourseCover({ url, className = "" }: { url: string | null; className?: string }) {
  const shape = `aspect-video shrink-0 rounded-md ${className}`;
  if (!url) return <div aria-hidden="true" className={`krama [background-size:28px_28px] ${shape}`} />;
  // unoptimized: the image comes from the Laravel server, which is a private address during development.
  return <Image src={url} alt="" width={640} height={360} unoptimized className={`object-cover ${shape}`} />;
}

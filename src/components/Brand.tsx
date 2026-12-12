import Image from "next/image";
import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" aria-label="Ticktofly home" className="ttf-brand">
      <span>
        <Image unoptimized src="/new_logo.jpeg" alt="" width={64} height={58} />
      </span>
      <span>
        <Image
          unoptimized
          src="/company_name_removed_bg.png"
          alt="Ticktofly"
          width={210}
          height={110}
        />
      </span>
    </Link>
  );
}

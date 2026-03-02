"use client";

import Image from "next/image";
import { useState } from "react";

export default function DeveloperAvatar({
  src,
  name,
  className = "size-28",
}: {
  src: string;
  name: string;
  className?: string;
}) {
  const [hasError, setHasError] = useState(false);
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (hasError || !src) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl text-3xl font-bold text-white ${className}`}
        style={{ backgroundColor: "#4f39f6" }}
      >
        {initials}
      </div>
    );
  }

  return (
    <div className={`relative shrink-0 overflow-hidden rounded-2xl border-2 border-slate-100 ${className}`}>
      <Image
        src={src}
        alt={name}
        fill
        className="object-cover"
        sizes="112px"
        onError={() => setHasError(true)}
      />
    </div>
  );
}

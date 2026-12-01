"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { FileText, ArrowUpRight } from "lucide-react";

interface IssueCover3DProps {
  issueNumber: string;
  title: string;
  seasonLabel: string;
  coverImage: string;
  href: string;
  pageCount: number;
}

export function IssueCover3D({
  issueNumber,
  title,
  seasonLabel,
  coverImage,
  href,
  pageCount,
}: IssueCover3DProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div
      className="group relative mx-auto w-full max-w-[340px] [perspective:1100px]"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <Link
        href={href}
        className="block focus-visible:outline-none"
        aria-label={`Open ${issueNumber}: ${title}`}
      >
        <div
          className="relative transition-transform duration-200 ease-out [transform-style:preserve-3d] motion-reduce:transform-none"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* Paper thickness / spine edge */}
          <div
            aria-hidden="true"
            className="absolute inset-y-2 -right-2.5 w-3 -md border border-ink bg-paper-deep"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-2 -bottom-2.5 h-3 -md border border-ink bg-rule"
          />

          {/* Main 3D Front Cover */}
          <div className="relative overflow-hidden border-2 border-ink bg-warm-white shadow-[8px_10px_0_#2A1B18]">
            <Image
              src={coverImage}
              alt={`${issueNumber} cover: ${title}`}
              width={600}
              height={800}
              unoptimized
              className="aspect-[3/4] w-full object-cover"
            />

            {/* Specular paper sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,252,247,0.34), transparent 55%)`,
              }}
            />

            {/* Floating retro badge */}
            <div className="absolute top-3 left-3 border border-ink bg-warm-white/95 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-red shadow-sm">
              {issueNumber} · {seasonLabel}
            </div>

            <div className="flex items-center justify-between border-t-2 border-ink bg-paper px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ink">
                <FileText className="h-3.5 w-3.5 text-red" />
                <span>PDF · {pageCount} Pages</span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-red group-hover:text-dark-red">
                Read Issue <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

"use client";
import React, { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Award, ChevronDown, ChevronUp } from "lucide-react";

interface KeyMember {
  id: string;
  name: string;
  credentials?: string;
  role: string;
  institution: string;
  imageUrl: string;
  bio: string;
}

interface MemberCardProps {
  member: KeyMember;
  index: number;
}

export const MemberCard: React.FC<MemberCardProps> = ({ member, index }) => {
  const [expanded, setExpanded] = useState(false);
  const charLimit = 240;
  const isLong = member.bio && member.bio.length > charLimit;
  const bioPreview = isLong
    ? member.bio.slice(0, charLimit).replace(/\s+\S*$/, "") + "…"
    : member.bio;

  return (
    <article
      id={`member-${member.id}`}
      className="group flex gap-5 rounded-xl bg-white border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Photo — small portrait crop, fixed size */}
      <div className="w-[110px] h-[110px] flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${member.imageUrl}${member.imageUrl.includes("?") ? "&" : "?"}v=${member.id.slice(0, 8)}`}
          alt={member.name}
          className="object-cover w-full h-full"
          loading={index < 3 ? "eager" : "lazy"}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        {/* Name + Role on one line */}
        <div className="flex items-baseline gap-2 flex-wrap mb-0.5">
          <h3 className="text-base font-extrabold text-gray-900">
            {member.name}
          </h3>
          {member.credentials && (
            <span className="text-xs text-gray-400 italic">
              {member.credentials}
            </span>
          )}
        </div>

        {/* Role badge + Institution */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[#9b1d20] mb-2">
          <Award size={12} />
          <span>{member.role}</span>
          <span className="text-gray-300">·</span>
          <span className="text-gray-500 font-medium truncate">{member.institution}</span>
        </div>

        {/* Bio — short preview, toggle to expand */}
        <p className="text-xs text-gray-500 leading-relaxed max-w-[640px] text-left">
          {expanded ? member.bio : bioPreview}
        </p>
        {isLong && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-1 self-start text-[10px] font-bold text-[#9b1d20] hover:underline uppercase tracking-wider inline-flex items-center gap-0.5"
          >
            {expanded ? "Collapse" : "Read more"}
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        )}
      </div>
    </article>
  );
};

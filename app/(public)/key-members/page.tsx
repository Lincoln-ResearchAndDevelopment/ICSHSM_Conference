import React from "react";
import { Metadata } from "next";
import { MemberCard } from "@/components/features/key-members/MemberCard";
import { SquigglyLine } from "@/components/ui/SquigglyLine";
import { Users } from "lucide-react";
import { query } from "@/lib/db";

// Force dynamic rendering — never cache this page.
// Admin edits must reflect immediately without a rebuild.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Key Members | ICSHSM 2026",
  description:
    "Meet the key members of the ICSHSM 2026 organizing committee — distinguished academics and leaders from Lincoln University College, Nigeria.",
};

export default async function KeyMembersPage() {
  let members: any[] = [];
  try {
    members = await query("SELECT * FROM key_members ORDER BY display_order ASC");
  } catch (error) {
    console.error("Error fetching key members:", error);
  }

  const displayMembers = (members && members.length > 0)
    ? members.map((m: any) => ({
        id: m.member_id || m.id,
        name: m.name,
        role: m.role,
        institution: m.institution,
        imageUrl: m.image_url,
        bio: m.bio,
        credentials: m.credentials,
      }))
    : [];

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Hero Header */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-3 mb-4">
              <Users className="text-[#9b1d20]" size={24} />
              <span className="text-sm font-semibold uppercase tracking-widest text-[#9b1d20]">
                ICSHSM 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-2">
              Key{" "}
              <span className="text-[#9b1d20]">Members</span>
            </h1>
            <SquigglyLine />
            <p className="mt-4 text-gray-600 max-w-2xl leading-relaxed">
              Meet the distinguished academics, leaders, and professionals who
              form the backbone of the ICSHSM 2026 organizing committee at
              Lincoln University College, Nigeria.
            </p>
          </div>
        </div>
      </section>

      {/* Members List */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {displayMembers.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Users size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">Key members will be announced soon.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayMembers.map((member: any, index: number) => (
              <MemberCard key={member.id} member={member} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

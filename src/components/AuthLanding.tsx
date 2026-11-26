import React, { useState } from 'react';
import { ArrowRight, BookOpen, Globe2, ShieldCheck, Users } from 'lucide-react';
import { useNexus } from '../context/NexusContext';
import { SHL_BRAND, SHL_IMAGES } from '../lib/shlAssets';
import { ShlCrestIcon, SmartImage } from './ShlBrandMark';

export function AuthLanding() {
  const { signInWithGoogle } = useNexus();
  const [signingIn, setSigningIn] = useState(false);

  const handleLogin = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex flex-col lg:flex-row">
      {/* Left Deep Navy SHL Editorial Showcase */}
      <div className="lg:w-[56%] bg-[#080E1B] text-white relative overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        <div className="absolute inset-0 opacity-25 pointer-events-none">
          <SmartImage
            src={SHL_IMAGES.londonSummit}
            alt="Social House Learning Global Youth Summit"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080E1B] via-[#080E1B]/85 to-[#080E1B]/65" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <ShlCrestIcon className="w-10 h-10" />
          <div>
            <p className="font-editorial text-xl font-semibold tracking-tight text-white">NEXUS CRM</p>
            <p className="text-xs text-[#F2B528] font-medium">Social House Learning Ecosystem</p>
          </div>
        </div>

        <div className="relative z-10 my-12 max-w-xl">
          <p className="text-xs font-semibold text-[#F2B528] tracking-wide mb-3">
            Global Youth Leadership · Experiential Education · Institutional Alliances
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold leading-[1.15] text-white mb-5">
            Every student relationship, summit, and institutional partnership in one unified home.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8">
            NEXUS connects Social House Learning&apos;s internal counseling and operations teams with a seamless
            self-service experience for students, parents, schools, colleges, and global partners.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/15 pt-6">
            <div>
              <Globe2 className="w-4 h-4 text-[#F2B528] mb-2" />
              <p className="text-sm font-semibold text-white">Global Youth Summits</p>
              <p className="text-xs text-slate-400 mt-0.5">London, Oxford, New Delhi & Chandigarh delegations</p>
            </div>
            <div>
              <BookOpen className="w-4 h-4 text-[#F2B528] mb-2" />
              <p className="text-sm font-semibold text-white">Libre by SHL</p>
              <p className="text-xs text-slate-400 mt-0.5">SDG-4 future-skills fellowships & policy labs</p>
            </div>
            <div>
              <Users className="w-4 h-4 text-[#F2B528] mb-2" />
              <p className="text-sm font-semibold text-white">Partner Institutions</p>
              <p className="text-xs text-slate-400 mt-0.5">Schools, universities, NGOs & corporate allies</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 border-t border-white/10 pt-5">
          <span>{SHL_BRAND.name} · {SHL_BRAND.headquarters}</span>
          <span>{SHL_BRAND.email}</span>
        </div>
      </div>

      {/* Right Crisp White Unified Sign-In Panel */}
      <div className="lg:w-[44%] flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="max-w-md w-full">
          <p className="text-xs font-semibold text-[#394A9A] mb-2">Unified Portal Access</p>
          <h2 className="font-editorial text-3xl font-semibold text-[#080E1B] mb-3">
            Sign in to NEXUS
          </h2>
          <p className="text-sm text-[#526075] leading-relaxed mb-8">
            Access your role-secured SHL workspace using Google Sign-In. SHL Administrators can switch seamlessly
            between the Internal Staff CRM, Counselor view, Student Portal, and Institutional Partner Portal.
          </p>

          <button
            type="button"
            disabled={signingIn}
            onClick={handleLogin}
            className="w-full py-3.5 px-5 rounded-xl bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] font-semibold text-sm flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>{signingIn ? 'Connecting to Firebase Auth...' : 'Continue with Google'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="mt-8 border-t border-[#E5E7EB] pt-6 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#394A9A] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#080E1B]">Role-Based Privacy & Data Isolation</p>
                <p className="text-xs text-[#526075] mt-0.5 leading-relaxed">
                  Internal SHL pipelines, leads, and operational notes are strictly protected by Firestore security rules.
                  External students, parents, and partners access only their personal journey and public SHL opportunities.
                </p>
              </div>
            </div>

            <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-4 text-xs text-[#526075] space-y-1.5">
              <p className="font-semibold text-[#080E1B]">Complete Connected Customer Journey</p>
              <p className="leading-relaxed">
                Discover SHL · Explore Opportunities · Submit Enquiry · Connect · Register · Participate · Receive Support · Track Achievements · Stay Connected
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

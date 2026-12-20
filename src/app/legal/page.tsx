"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  Scale,
  Lock,
  FileCheck2,
  Cookie,
  Database,
  Globe,
  Building2,
} from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";

export default function LegalPage() {
  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] px-3 py-6 md:px-6 lg:px-12">
      <div className="w-full space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to App
          </Link>
          <VibeMateLogo size="sm" />
        </div>

        <div className="space-y-5 rounded-3xl border border-[#0F172A]/10 bg-white p-6 shadow-xs">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#4F46E5]">
              <Scale className="h-3.5 w-3.5" />
              DPDP Act (India) & Platform Compliance
            </span>
            <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">
              Legal, Privacy, Cookies & Business Disclosures
            </h1>
            <p className="mt-1 text-xs text-[#475569]">
              Last updated: December 2026 • Applicable to all guests, companions, and visitors.
            </p>
          </div>

          <div className="space-y-4 text-xs leading-relaxed text-[#334155]">
            {/* 1. Privacy Policy & What Data We Collect */}
            <section id="privacy" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Database className="h-4 w-4 text-[#4F46E5]" />
                1. Privacy Policy & What User Data We Collect
              </h2>
              <p className="mt-1.5">
                Under India’s Digital Personal Data Protection (DPDP) Act, we collect only the minimum data required to operate a safe, verified platonic meetup platform:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li><strong>Account & Age Data:</strong> Name, mobile number (+91), and Date of Birth (strictly to verify 18+ eligibility).</li>
                <li><strong>KYC Verification Data:</strong> ID type (DigiLocker/Aadhaar/PAN), masked last 4 digits, and live selfie verification status. Full Aadhaar numbers are never stored in plaintext.</li>
                <li><strong>Meetup & Safety Data:</strong> Selected public venue, booking timestamps, OTP check-in status, and GPS coordinates only when you explicitly tap Check-In or trigger SOS.</li>
                <li><strong>In-App Chat Logs:</strong> Messages are filtered server-side to mask phone numbers and external handles before storage.</li>
                <li><strong>Your Rights:</strong> You may request data export or account deletion anytime via our Grievance Officer below.</li>
              </ul>
            </section>

            {/* 2. Terms and Conditions */}
            <section id="terms" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                2. Terms & Conditions (Strict Platonic Policy)
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li><strong>100% Platonic & Public Venues Only:</strong> VibeMate is strictly for social companionship (coffee, cinema, malls, events, city walks). Escorting, sexual solicitation, or private-room meetups are strictly banned.</li>
                <li><strong>Escrow & 80/20 Split:</strong> Booking funds are held in escrow until OTP Check-In and Check-Out complete. Companions receive 80% of the companion fee (subject to applicable TDS/GST).</li>
                <li><strong>Cancellation Policy:</strong> 24h+ before meetup = 100% refund; 6–24h = 50% refund; &lt;6h or no-show = 0% refund.</li>
                <li><strong>Zero-Tolerance & 3-Strike Rule:</strong> Harassment, fake IDs, or off-platform payment/contact sharing result in immediate permanent ban.</li>
              </ul>
            </section>

            {/* 2b. Dedicated Refund Policy */}
            <section id="refund-policy" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <FileCheck2 className="h-4 w-4 text-[#4F46E5]" />
                3. Dedicated Refund & Escrow Policy
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li><strong>Companion Declines / Cancels:</strong> 100% automatic refund to original UPI/Card within 5–7 business days.</li>
                <li><strong>Guest Cancels 24h+ Before Meetup:</strong> 100% full refund.</li>
                <li><strong>Guest Cancels 6–24h Before Meetup:</strong> 50% refund (50% compensates companion’s blocked slot).</li>
                <li><strong>Guest Cancels &lt;6h or No-Show:</strong> 0% refund.</li>
                <li><strong>Companion &gt;15 Mins Late:</strong> 100% penalty-free refund for the guest.</li>
                <li><strong>Zero Hidden Fees:</strong> Total payable shown at checkout includes companion fee + 10% platform safety fee (or ₹0 with VibePass).</li>
              </ul>
            </section>

            {/* 3. Cookies Policy */}
            <section id="cookies" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Cookie className="h-4 w-4 text-[#4F46E5]" />
                3. Cookies Policy
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li><strong>Essential Cookies (`vibemate_session`):</strong> HttpOnly, HMAC-signed session cookie required strictly for login, 18+ verification, and Admin security. Cannot be disabled.</li>
                <li><strong>Preference Storage (`vibemate_cookie_consent`):</strong> Remembers your cookie consent choice locally in your browser.</li>
                <li><strong>No Third-Party Ad Trackers:</strong> VibeMate does not use advertising pixels or cross-site tracking cookies.</li>
              </ul>
            </section>

            {/* 4. Third-Party Embeds & Subprocessors */}
            <section id="third-party" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Globe className="h-4 w-4 text-[#4F46E5]" />
                4. Third-Party Services & Embeds
              </h2>
              <p className="mt-1.5">
                To deliver core functionality, VibeMate connects with the following vetted infrastructure providers (only when activated):
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li><strong>Hosting & Database:</strong> Vercel (application hosting) and Neon Serverless PostgreSQL (encrypted database).</li>
                <li><strong>Media Preview:</strong> Unsplash CDN (used strictly for sample/demo companion avatars in preview mode).</li>
                <li><strong>Production Integrations (Opt-In):</strong> MSG91 (SMS OTP), Cashfree/Setu (DigiLocker KYC), Razorpay Route (UPI Escrow), and Pusher (real-time chat).</li>
              </ul>
            </section>

            {/* 5. Reviews Integrity & Demo Transparency */}
            <section id="reviews-policy" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <FileCheck2 className="h-4 w-4 text-[#0D9488]" />
                5. Authentic Reviews & Demo Data Disclosure
              </h2>
              <p className="mt-1.5">
                In production, only guests who have completed an OTP-verified meetup can submit a rating/review. Fake, paid, or incentivized reviews are strictly prohibited. <strong>Note:</strong> Companion profiles and reviews currently visible on this preview site are illustrative sample data for product demonstration.
              </p>
            </section>

            {/* 6. Copyrighted Images & IP Policy */}
            <section id="copyright" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Lock className="h-4 w-4 text-[#4F46E5]" />
                6. Copyrighted Images & Intellectual Property
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li><strong>Demo Media:</strong> Sample avatars shown in preview mode are sourced under the royalty-free Unsplash License strictly for UI demonstration.</li>
                <li><strong>User/Companion Uploads:</strong> Companions must only upload original photographs of themselves to which they hold full copyright. Uploading copyrighted stock photos, celebrity images, or another person’s photos is strictly prohibited and leads to immediate removal and account ban.</li>
                <li><strong>Takedown Requests:</strong> Copyright owners may report unauthorized media to <strong>grievance@vibemate.in</strong> for removal within 24 hours.</li>
              </ul>
            </section>

            {/* 7. Applicable Local Laws & Jurisdiction */}
            <section id="local-laws" className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Scale className="h-4 w-4 text-[#0D9488]" />
                7. Applicable Local Laws & Jurisdiction (India)
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li><strong>IT Act, 2000 & IT Rules, 2021:</strong> Operated as a compliant intermediary with mandatory KYC, masked chat moderation, and a designated Grievance Officer.</li>
                <li><strong>DPDP Act, 2023:</strong> Explicit consent for age/KYC data, purpose limitation, and right to erasure.</li>
                <li><strong>Anti-Solicitation & Safety (BNS / ITPA):</strong> Zero tolerance for escorting, sexual solicitation, coercion, or illegal acts; verified public-venue meetups only.</li>
                <li><strong>Tax & Consumer Laws:</strong> Transparent pricing under Consumer Protection Act, 2019; companion payouts subject to applicable GST/TDS under Indian tax laws.</li>
                <li><strong>Jurisdiction:</strong> Governed by the laws of India, subject to the exclusive jurisdiction of competent courts in Bengaluru / Delhi / Mumbai.</li>
              </ul>
            </section>

            {/* 8. Business Details & Grievance Officer */}
            <section id="business" className="rounded-2xl border border-[#0F172A]/10 bg-[#EEF2FF]/50 p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Building2 className="h-4 w-4 text-[#4F46E5]" />
                8. Business Details & Grievance Officer
              </h2>
              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <p><strong>Platform Name:</strong> VibeMate (India)</p>
                <p><strong>Operating Regions:</strong> Bengaluru, Mumbai, Delhi NCR</p>
                <p>
                  <strong>Support Email:</strong>{" "}
                  <a href="mailto:support@vibemate.in" className="font-semibold text-[#4F46E5] underline">
                    support@vibemate.in
                  </a>
                </p>
                <p>
                  <strong>Grievance / DPDP Officer:</strong>{" "}
                  <a href="mailto:grievance@vibemate.in" className="font-semibold text-[#4F46E5] underline">
                    grievance@vibemate.in
                  </a>
                </p>
                <p>
                  <strong>24×7 Safety Helpline:</strong>{" "}
                  <a href="tel:+918045681200" className="font-semibold text-[#0D9488] underline">
                    +91 80 4568 1200
                  </a>
                </p>
                <p><strong>Copyright:</strong> © 2026 VibeMate India</p>
              </div>
              <p className="mt-2">
                <strong>Self-Serve Data Deletion:</strong> You can permanently erase your session and personal records anytime from the <strong>Rules &amp; Privacy</strong> tab in the app or by emailing{" "}
                <a href="mailto:grievance@vibemate.in" className="font-semibold text-[#4F46E5] underline">
                  grievance@vibemate.in
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

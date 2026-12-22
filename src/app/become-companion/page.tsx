"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";
import { CITIES } from "@/data/companions";
import { validateGovernmentId } from "@/lib/kycValidation";

export default function BecomeCompanionPage() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("24");
  const [city, setCity] = useState("Bengaluru");
  const [area, setArea] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [introGreeting, setIntroGreeting] = useState("");
  const [hourlyRate, setHourlyRate] = useState("299");
  const [interests, setInterests] = useState("Coffee, Movies, City Walks");
  const [publicSpots, setPublicSpots] = useState("Third Wave Coffee, Central Mall");
  const [languages, setLanguages] = useState("English, Hindi");
  const [billRule, setBillRule] = useState<"Split / Dutch" | "Guest Covers Basic">("Split / Dutch");
  const [idType, setIdType] = useState<"AADHAAR" | "PAN" | "DIGILOCKER">("AADHAAR");
  const [idNumber, setIdNumber] = useState("");
  const [idDocFileName, setIdDocFileName] = useState("");
  const [idDocDataUrl, setIdDocDataUrl] = useState("");
  const [selfieFileName, setSelfieFileName] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [galleryPhotos, setGalleryPhotos] = useState<string[]>([]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d?.session?.userId) {
          window.location.replace("/");
        }
      })
      .catch(() => {});
  }, []);

  const compressImageFile = (
    file: File,
    onDone: (dataUrl: string, fileName: string) => void
  ) => {
    setFileError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Only JPG, PNG, or WebP images are allowed.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError("Image must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const img = new Image();
      img.onload = () => {
        const maxSide = 480;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        const output = ctx
          ? (ctx.drawImage(img, 0, 0, canvas.width, canvas.height),
            canvas.toDataURL("image/jpeg", 0.78))
          : (reader.result as string);
        onDone(output, file.name);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, (dataUrl, fileName) => {
      setPhotoDataUrl(dataUrl);
      setSelfieFileName(fileName);
    });
  };

  const handleIdDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, (dataUrl, fileName) => {
      setIdDocDataUrl(dataUrl);
      setIdDocFileName(fileName);
    });
  };

  const handleGalleryPhotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4 - galleryPhotos.length);
    for (const file of files) {
      compressImageFile(file, (dataUrl) => {
        setGalleryPhotos((prev) => (prev.length < 4 ? [...prev, dataUrl] : prev));
      });
    }
    e.target.value = "";
  };

  const startLiveSelfieCamera = async () => {
    setFileError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setFileError("Camera permission denied or unavailable. Please upload a clear selfie photo instead.");
    }
  };

  const captureLiveSelfie = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = Math.round((video.videoHeight / (video.videoWidth || 1)) * 480) || 360;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setPhotoDataUrl(canvas.toDataURL("image/jpeg", 0.82));
      setSelfieFileName("live-camera-selfie.jpg");
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (Number(age) < 18) {
      setFormError("You must be 18 or older to create a companion profile.");
      return;
    }
    const idCheck = validateGovernmentId({ idType, idNumber });
    if (!idCheck.valid) {
      setFormError(idCheck.error || "Invalid Government ID number.");
      return;
    }
    if (!idDocDataUrl) {
      setFormError("Please upload your Government ID document photo (Aadhaar / PAN / DigiLocker) for verification.");
      return;
    }
    if (!photoDataUrl) {
      setFormError("Please capture a Live Selfie or upload your original photo so Admin can verify your identity.");
      return;
    }
    setLoading(true);
    try {
      const compRes = await fetch("/api/companions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          age: Number(age),
          city,
          area,
          headline,
          bio,
          introGreeting,
          hourlyRate: Number(hourlyRate),
          interests,
          publicSpots,
          languages,
          billRule,
          photoUrl: photoDataUrl,
          photoUrls: galleryPhotos.length > 0 ? galleryPhotos : [photoDataUrl],
        }),
      });

      const compData = await compRes.json();
      if (!compRes.ok) {
        throw new Error(compData.error || "Could not create profile.");
      }

      const kycRes = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: name,
          companionId: compData.companion?.id,
          role: "COMPANION",
          idType,
          idNumber,
          idDocUrl: idDocDataUrl,
          selfieUrl: photoDataUrl,
          city,
        }),
      });
      const kycData = await kycRes.json();
      if (!kycRes.ok) {
        throw new Error(kycData.error || "KYC verification submission failed.");
      }

      setSubmitted(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] px-3 py-6 md:px-6 lg:px-12">
      <div className="w-full">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Explore
          </Link>
          <VibeMateLogo size="sm" />
        </div>

        <div className="mt-6 rounded-3xl border border-[#0F172A]/10 bg-white p-6 shadow-xs">
          {submitted ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <h1 className="mt-4 text-xl font-bold text-[#0F172A]">
                Profile Submitted — Pending KYC Verification
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                <strong>{name}</strong> is saved and hidden from public Explore until VibeMate Head Admin verifies your Govt ID &amp; Live Selfie. Check status in your Companion Portal.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link
                  href="/"
                  className="rounded-2xl bg-[#4F46E5] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  View in Explore
                </Link>
                <Link
                  href="/companion"
                  className="rounded-2xl border border-[#0F172A]/15 px-5 py-2.5 text-xs font-semibold text-[#0F172A]"
                >
                  Open Companion Portal
                </Link>
              </div>
            </div>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#4F46E5]">
                <Sparkles className="h-3.5 w-3.5" />
                Earn 80% Payout • 100% Platonic &amp; Public Venues
              </span>
              <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">
                Create Your Companion Profile
              </h1>
              <p className="mt-1 text-xs text-[#475569]">
                List yourself as a verified platonic companion so guests can discover and book you.
              </p>

              {formError && (
                <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {formError}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="comp-name" className="text-xs font-semibold text-[#0F172A]">
                      Full Name
                    </label>
                    <input
                      id="comp-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your display name"
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label htmlFor="comp-age" className="text-xs font-semibold text-[#0F172A]">
                      Age (18+)
                    </label>
                    <input
                      id="comp-age"
                      type="number"
                      min={18}
                      max={65}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="comp-city" className="text-xs font-semibold text-[#0F172A]">
                      City
                    </label>
                    <select
                      id="comp-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none"
                    >
                      {CITIES.filter((c) => c !== "All Cities").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="comp-area" className="text-xs font-semibold text-[#0F172A]">
                      Locality / Area
                    </label>
                    <input
                      id="comp-area"
                      required
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. Indiranagar / Bandra"
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="comp-headline" className="text-xs font-semibold text-[#0F172A]">
                    Short Headline
                  </label>
                  <input
                    id="comp-headline"
                    required
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="Coffee lover, movie buff & respectful +1"
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                  />
                </div>

                <div>
                  <label htmlFor="comp-bio" className="text-xs font-semibold text-[#0F172A]">
                    About You
                  </label>
                  <textarea
                    id="comp-bio"
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your vibe, hobbies, and what kind of meetups you enjoy..."
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                  />
                </div>

                <div>
                  <label htmlFor="comp-greeting" className="text-xs font-semibold text-[#0F172A]">
                    Quick First-Meetup Greeting (Optional)
                  </label>
                  <input
                    id="comp-greeting"
                    maxLength={140}
                    value={introGreeting}
                    onChange={(e) => setIntroGreeting(e.target.value)}
                    placeholder="e.g. Hey! Let's grab iced coffee & talk tech or movies!"
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="comp-rate" className="text-xs font-semibold text-[#0F172A]">
                      Hourly Rate (₹199+)
                    </label>
                    <input
                      id="comp-rate"
                      type="number"
                      min={199}
                      max={5000}
                      required
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="comp-bill" className="text-xs font-semibold text-[#0F172A]">
                      Meetup Bill Rule
                    </label>
                    <select
                      id="comp-bill"
                      value={billRule}
                      onChange={(e) =>
                        setBillRule(
                          e.target.value === "Guest Covers Basic"
                            ? "Guest Covers Basic"
                            : "Split / Dutch"
                        )
                      }
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none"
                    >
                      <option value="Split / Dutch">Split / Dutch</option>
                      <option value="Guest Covers Basic">Guest Covers Basic</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="comp-interests" className="text-xs font-semibold text-[#0F172A]">
                      Interests (comma-separated)
                    </label>
                    <input
                      id="comp-interests"
                      value={interests}
                      onChange={(e) => setInterests(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="comp-langs" className="text-xs font-semibold text-[#0F172A]">
                      Languages
                    </label>
                    <input
                      id="comp-langs"
                      value={languages}
                      onChange={(e) => setLanguages(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="comp-spots" className="text-xs font-semibold text-[#0F172A]">
                    Preferred Public Meetup Spots (comma-separated)
                  </label>
                  <input
                    id="comp-spots"
                    required
                    value={publicSpots}
                    onChange={(e) => setPublicSpots(e.target.value)}
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="comp-id-type" className="text-xs font-semibold text-[#0F172A]">
                      Govt ID Type
                    </label>
                    <select
                      id="comp-id-type"
                      value={idType}
                      onChange={(e) => setIdType(e.target.value as "AADHAAR" | "PAN" | "DIGILOCKER")}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 bg-white px-3.5 py-2.5 text-xs outline-none"
                    >
                      <option value="AADHAAR">Aadhaar Card</option>
                      <option value="PAN">PAN Card</option>
                      <option value="DIGILOCKER">DigiLocker</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="comp-kyc" className="text-xs font-semibold text-[#0F172A]">
                      {idType === "AADHAAR"
                        ? "12-Digit Aadhaar Number"
                        : idType === "PAN"
                        ? "PAN Number"
                        : "DigiLocker ID"}
                    </label>
                    <input
                      id="comp-kyc"
                      required
                      maxLength={idType === "AADHAAR" ? 14 : idType === "PAN" ? 10 : 32}
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      placeholder={
                        idType === "AADHAAR"
                          ? "Enter 12-digit Aadhaar number"
                          : idType === "PAN"
                          ? "ABCDE1234F"
                          : "Enter DigiLocker ID"
                      }
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 font-mono text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="id-doc-upload" className="text-xs font-semibold text-[#0F172A]">
                    Govt ID Photo
                  </label>
                  <input
                    id="id-doc-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleIdDocChange}
                    className="mt-1 block w-full rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F172A] file:mr-3 file:rounded-xl file:border-0 file:bg-[#0D9488] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                  {idDocFileName && (
                    <p className="mt-1 text-[11px] font-medium text-[#0D9488]">
                      Govt ID attached: {idDocFileName}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="selfie-upload" className="text-xs font-semibold text-[#0F172A]">
                      Live Selfie
                    </label>
                    <button
                      type="button"
                      onClick={startLiveSelfieCamera}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#4F46E5]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Take Live Selfie
                    </button>
                  </div>
                  {cameraOpen && (
                    <div className="mt-2 overflow-hidden rounded-2xl border border-[#4F46E5]/30 bg-black p-2 text-center">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="mx-auto max-h-56 rounded-xl"
                      />
                      <p className="mt-1.5 text-[11px] font-medium text-amber-300">
                        Liveness Check: Look straight at the camera, blink once, and tap Capture
                      </p>
                      <button
                        type="button"
                        onClick={captureLiveSelfie}
                        className="mt-2 rounded-xl bg-[#0D9488] px-4 py-1.5 text-xs font-semibold text-white"
                      >
                        Capture Live Selfie
                      </button>
                    </div>
                  )}
                  <input
                    id="selfie-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="mt-1 block w-full rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F172A] file:mr-3 file:rounded-xl file:border-0 file:bg-[#4F46E5] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                  {fileError && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">{fileError}</p>
                  )}
                  {selfieFileName && !fileError && (
                    <p className="mt-1 text-[11px] font-medium text-[#0D9488]">
                      Verified selfie ready: {selfieFileName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="gallery-upload" className="text-xs font-semibold text-[#0F172A]">
                    Profile Gallery Photos (Up to 4 Photos • {galleryPhotos.length}/4 added)
                  </label>
                  <input
                    id="gallery-upload"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    disabled={galleryPhotos.length >= 4}
                    onChange={handleGalleryPhotosChange}
                    className="mt-1 block w-full rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F172A] file:mr-3 file:rounded-xl file:border-0 file:bg-[#4F46E5] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white disabled:opacity-50"
                  />
                  {galleryPhotos.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {galleryPhotos.map((src, idx) => (
                        <div key={idx} className="relative h-16 w-16 overflow-hidden rounded-xl border border-[#0F172A]/15">
                          <img
                            src={src}
                            alt={`Profile photo ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setGalleryPhotos((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label={`Remove photo ${idx + 1}`}
                            className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-[10px] font-bold text-white"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label className="flex cursor-pointer items-start gap-2 rounded-2xl bg-[#E6F7F5] p-3 text-xs text-[#0F172A]">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0D9488]"
                  />
                  <span>
                    I confirm I am 18+, will upload only original uncopyrighted photos of myself, consent to DigiLocker KYC processing, and agree to the{" "}
                    <Link href="/legal#terms" className="font-semibold text-[#4F46E5] underline">
                      Contractor Terms
                    </Link>{" "}
                    &amp;{" "}
                    <Link href="/legal#privacy" className="font-semibold text-[#4F46E5] underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setName("");
                      setArea("");
                      setHeadline("");
                      setBio("");
                      setHourlyRate("899");
                      setIdNumber("");
                      setIdDocFileName("");
                      setIdDocDataUrl("");
                      setSelfieFileName("");
                      setPhotoDataUrl("");
                      setConsentChecked(false);
                    }}
                    className="rounded-2xl border border-[#0F172A]/15 bg-white px-4 py-3.5 text-xs font-semibold text-[#0F172A]"
                  >
                    Clear
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !consentChecked}
                    className="flex-1 rounded-2xl bg-[#4F46E5] py-3.5 text-xs font-semibold text-white shadow-md shadow-[#4F46E5]/25 disabled:opacity-50"
                  >
                    {loading ? "Publishing Profile..." : "Publish Companion Profile"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

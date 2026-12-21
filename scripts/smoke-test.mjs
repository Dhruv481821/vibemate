import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3010";

async function run() {
  console.log(`Running VibeMate smoke tests against ${BASE}...`);

  // 1. Health endpoint
  const health = await fetch(`${BASE}/api/health`).then((r) => r.json());
  assert.ok(Array.isArray(health.services) && health.services.length >= 6, "Health services missing");
  console.log("PASS 1: /api/health");

  // 1b. Verify unauthenticated access is blocked (401) + obtain user session cookie
  const unauthBookings = await fetch(`${BASE}/api/bookings`);
  assert.equal(unauthBookings.status, 401, "Unauthenticated /api/bookings must return 401");
  const unauthChat = await fetch(`${BASE}/api/chat`);
  assert.equal(unauthChat.status, 401, "Unauthenticated /api/chat must return 401");
  const unauthCompEdit = await fetch(`${BASE}/api/companion`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ companionId: "any", hourlyRate: 200 }),
  });
  assert.equal(unauthCompEdit.status, 401, "Unauthenticated /api/companion PATCH must return 401");

  const userAuthRes = await fetch(`${BASE}/api/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "verify-otp",
      phone: "9876543210",
      otp: "123456",
      name: "Smoke Test User",
      dob: "1998-05-15",
    }),
  });
  assert.equal(userAuthRes.status, 200, "Test user OTP login should succeed");
  const userCookie = userAuthRes.headers.get("set-cookie").split(";")[0];

  // 2. Create a real companion profile (hidden from public Explore until Admin verifies KYC)
  const createComp = await fetch(`${BASE}/api/companions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({
      name: "Arjun Test",
      age: 25,
      city: "Bengaluru",
      area: "HSR Layout",
      headline: "Coffee & coding buddy",
      hourlyRate: 799,
      publicSpots: "Third Wave Coffee HSR",
    }),
  }).then((r) => r.json());
  assert.equal(createComp.ok, true);
  assert.equal(createComp.companion.verifiedId, false, "New companion must start unverified");
  const compId = createComp.companion.id;
  const compSpot = createComp.companion.publicSpots[0];

  const hiddenList = await fetch(`${BASE}/api/companions`).then((r) => r.json());
  assert.equal(hiddenList.companions.some((c) => c.id === compId), false, "Unverified companion must be hidden from Explore");

  // Fake Aadhaar fails Verhoeff checksum
  const fakeKyc = await fetch(`${BASE}/api/kyc`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({
      userName: "Arjun Test",
      companionId: compId,
      role: "COMPANION",
      idType: "AADHAAR",
      idNumber: "123456789012",
      city: "Bengaluru",
    }),
  });
  assert.equal(fakeKyc.status, 400, "Fake Aadhaar must be rejected by Verhoeff check");

  // Valid PAN + Admin KYC approval unlocks public Explore listing
  const validKyc = await fetch(`${BASE}/api/kyc`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({
      userName: "Arjun Test",
      companionId: compId,
      role: "COMPANION",
      idType: "PAN",
      idNumber: "ABCDE1234F",
      city: "Bengaluru",
    }),
  }).then((r) => r.json());
  assert.equal(validKyc.ok, true);

  const adminLogin = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passcode: "vibemate-admin-2026" }),
  });
  const adminCookie = adminLogin.headers.get("set-cookie").split(";")[0];
  await fetch(`${BASE}/api/kyc`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: adminCookie },
    body: JSON.stringify({ id: validKyc.record.id, status: "VERIFIED" }),
  });

  const listComp = await fetch(`${BASE}/api/companions`).then((r) => r.json());
  assert.ok(listComp.companions.some((c) => c.id === compId && c.verifiedId === true));
  console.log("PASS 2: KYC Gate, Verhoeff Fake-ID Rejection & Explore Unlock");

  // 3. Strict booking validation (invalid hours & private spot)
  const badHours = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({ companionId: compId, hours: 1 }),
  });
  assert.equal(badHours.status, 400, "Should reject invalid duration");

  const badSpot = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({
      companionId: compId,
      hours: 2,
      spot: "Private Hotel Room",
    }),
  });
  assert.equal(badSpot.status, 400, "Should reject unapproved private spot");
  console.log("PASS 3: Strict booking duration & public-spot validation");

  // 4. Valid booking + Start PIN check-in enforcement + 100% cancellation refund
  const createdRes = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({
      companionId: compId,
      hours: 2,
      spot: compSpot,
    }),
  });
  assert.equal(createdRes.status, 200);
  const created = await createdRes.json();

  const wrongPin = await fetch(`${BASE}/api/bookings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({ id: created.booking.id, action: "checkin", pin: "0000" }),
  });
  assert.equal(wrongPin.status, 400, "Wrong 4-digit Start PIN must be rejected");

  // Cross-user IDOR check: another user must get 403 on someone else's booking
  const user2Auth = await fetch(`${BASE}/api/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "verify-otp",
      phone: "9123456789",
      otp: "123456",
      name: "Attacker User",
      dob: "1997-01-01",
    }),
  });
  const user2Cookie = user2Auth.headers.get("set-cookie").split(";")[0];
  const idorAttempt = await fetch(`${BASE}/api/bookings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: user2Cookie },
    body: JSON.stringify({ id: created.booking.id, action: "cancel" }),
  });
  assert.equal(idorAttempt.status, 403, "Cross-user booking IDOR must return 403");

  const rightPin = await fetch(`${BASE}/api/bookings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({ id: created.booking.id, action: "checkin", pin: created.booking.otpCode }),
  });
  assert.equal(rightPin.status, 200, "Valid 4-digit Start PIN should check in");

  const cancelRes = await fetch(`${BASE}/api/bookings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({ id: created.booking.id, action: "cancel", hoursBefore: 24 }),
  }).then((r) => r.json());
  assert.equal(cancelRes.refundPct, 100, "24h+ cancel should give 100% refund");
  console.log("PASS 4: Escrow booking, 4-digit PIN check-in & 24h cancellation refund");

  // 5. Server-side chat masking (phone, @handle, UPI ID, external link)
  const chatRes = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({
      companionId: compId,
      text: "Call 9876543210 or @myinsta or pay rahul@okaxis at https://wa.me/919876543210",
    }),
  }).then((r) => r.json());
  assert.equal(chatRes.didMask, true);
  assert.ok(chatRes.message.text.includes("[masked-number]"));
  assert.ok(chatRes.message.text.includes("[masked-handle]"));
  assert.ok(chatRes.message.text.includes("[masked-upi]"));
  assert.ok(chatRes.message.text.includes("[masked-link]"));
  console.log("PASS 5: Server-side phone, @handle, UPI & link masking");

  // 6. Admin guard (403 without cookie, 200 with Admin login cookie)
  const unauthAdmin = await fetch(`${BASE}/api/admin/moderation`);
  assert.equal(unauthAdmin.status, 403, "Unauthenticated admin call must return 403");

  const loginRes = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passcode: "vibemate-admin-2026" }),
  });
  assert.equal(loginRes.status, 200);
  const cookie = loginRes.headers.get("set-cookie");
  assert.ok(cookie, "Admin login should set session cookie");

  const authAdmin = await fetch(`${BASE}/api/admin/moderation`, {
    headers: { cookie: cookie.split(";")[0] },
  });
  assert.equal(authAdmin.status, 200, "Authenticated admin call must succeed");
  console.log("PASS 6: Admin role guard & session login");

  // 7. Two-way review submission (auth required)
  const unauthReview = await fetch(`${BASE}/api/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ companionId: compId, rating: 1, comment: "Fake" }),
  });
  assert.equal(unauthReview.status, 401, "Unauthenticated review must return 401");

  const revRes = await fetch(`${BASE}/api/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({
      companionId: compId,
      rating: 5,
      comment: "Punctual and respectful!",
    }),
  }).then((r) => r.json());
  assert.equal(revRes.ok, true);
  console.log("PASS 7: Two-way review submission");

  // 8. Contact form submission
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email: "test@vibemate.in",
      topic: "General Support",
      message: "Checking support contact endpoint.",
    }),
  }).then((r) => r.json());
  assert.equal(contactRes.ok, true);
  assert.ok(contactRes.ticketId?.startsWith("TKT-"));
  console.log("PASS 8: Contact form API (/api/contact)");

  // 9. DPDP Data deletion endpoint
  const delRes = await fetch(`${BASE}/api/account/delete`, {
    method: "POST",
  }).then((r) => r.json());
  assert.equal(delRes.ok, true);
  assert.ok(delRes.deletionId?.startsWith("DEL-"));
  console.log("PASS 9: DPDP Data deletion (/api/account/delete)");

  // 10. Break-test: Invalid action, oversized chat, unauthenticated KYC PATCH
  const badAction = await fetch(`${BASE}/api/bookings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({ id: "non-existent", action: "hack" }),
  });
  assert.equal(badAction.status, 400, "Invalid booking action must return 400");

  const longChat = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: userCookie },
    body: JSON.stringify({ companionId: compId, text: "a".repeat(600) }),
  });
  assert.equal(longChat.status, 400, "Oversized chat message must return 400");

  const unauthKyc = await fetch(`${BASE}/api/kyc`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "KYC-104", status: "VERIFIED" }),
  });
  assert.equal(unauthKyc.status, 403, "Unauthenticated KYC approval must return 403");
  console.log("PASS 10: Break-test invalid inputs & unauthenticated admin mutations");

  // 11. Razorpay webhook signature guard
  const badWebhook = await fetch(`${BASE}/api/webhooks/razorpay`, {
    method: "POST",
    headers: { "x-razorpay-signature": "forged_sig" },
    body: JSON.stringify({ event: "payment.captured" }),
  });
  assert.ok(
    badWebhook.status === 401 || badWebhook.status === 503,
    "Unverified webhook must never succeed"
  );
  console.log("PASS 11: Razorpay webhook signature guard");

  // 12. Community City & Feature Feedback API (/api/feedback)
  const fbRes = await fetch(`${BASE}/api/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      city: "Pune",
      suggestion: "Add verified coffee spots in Koregaon Park",
    }),
  }).then((r) => r.json());
  assert.equal(fbRes.ok, true);
  console.log("PASS 12: City & Feature Feedback API (/api/feedback)");

  console.log("\nAll 12 VibeMate security & smoke tests PASSED.");
}

run().catch((err) => {
  console.error("Smoke test failed:", err);
  process.exit(1);
});

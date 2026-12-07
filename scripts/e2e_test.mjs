const base = "http://127.0.0.1:3199";

async function run() {
  const must200 = ["/", "/account", "/admin", "/katha/1", "/katha/6"];
  for (const p of must200) {
    const r = await fetch(base + p);
    if (r.status !== 200) throw new Error(`${p} returned ${r.status}`);
  }

  // Auto-verification webhook must be removed
  const webhookGone = await fetch(`${base}/api/webhook/gpay-sms`, {
    method: "POST",
  });
  if (webhookGone.status !== 404) {
    throw new Error(`Expected 404 for removed webhook, got ${webhookGone.status}`);
  }

  // Free katha 1
  const k1 = await (await fetch(`${base}/api/katha/1?lang=hi`)).json();
  if (!k1.unlocked || !k1.chapter?.sections?.length) {
    throw new Error("Katha 1 should be free & readable");
  }

  // Locked katha 6 (unauthenticated)
  const k6Locked = await (await fetch(`${base}/api/katha/6?lang=en`)).json();
  if (k6Locked.unlocked !== false || k6Locked.chapter !== null) {
    throw new Error("Katha 6 must be locked and null");
  }

  // Register user & verify unique per-account GPay QR
  const regRes = await fetch(`${base}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Devotee",
      email: "devotee@test.local",
      phone: "9876543210",
      password: "password123",
    }),
  });
  if (regRes.status !== 201) throw new Error(`Register failed: ${regRes.status}`);
  const userCookie = regRes.headers.get("set-cookie").split(";")[0];

  const me = await (
    await fetch(`${base}/api/auth/me`, { headers: { Cookie: userCookie } })
  ).json();

  if (
    !me.qr?.upiLink?.startsWith(
      "upi://pay?pa=dharam.mehra4-1@okhdfcbank&pn=dharam%20mehra"
    )
  ) {
    throw new Error(`Unexpected UPI link: ${me.qr?.upiLink}`);
  }

  // Submit 1st payment proof -> Owner REJECTS -> stays locked
  const sub1 = await (
    await fetch(`${base}/api/payments/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userCookie },
      body: JSON.stringify({
        utr: "111122223333",
        smsText: `Test UTR 111122223333 ShivKatha ${me.user.qrRefCode}`,
      }),
    })
  ).json();
  if (!sub1.payment?.id) throw new Error("Failed to submit 1st payment");

  const admLogin = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "dharam.mehra@shivkatha.local",
      password: "ShivAdmin@11",
    }),
  });
  if (!admLogin.ok) throw new Error("Admin login failed");
  const admCookie = admLogin.headers.get("set-cookie").split(";")[0];

  const rejRes = await (
    await fetch(`${base}/api/admin/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: admCookie },
      body: JSON.stringify({
        action: "reject",
        paymentId: sub1.payment.id,
        note: "UTR not found in GPay",
      }),
    })
  ).json();
  if (!rejRes.ok || rejRes.payment?.status !== "rejected") {
    throw new Error("Admin reject failed");
  }

  const k6AfterReject = await (
    await fetch(`${base}/api/katha/6?lang=en`, { headers: { Cookie: userCookie } })
  ).json();
  if (k6AfterReject.unlocked !== false || k6AfterReject.chapter !== null) {
    throw new Error("Katha 6 must stay locked after rejection");
  }

  // Submit 2nd payment proof -> Owner ACCEPTS -> Katha 6 unlocks!
  const sub2 = await (
    await fetch(`${base}/api/payments/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: userCookie },
      body: JSON.stringify({
        utr: "434219876543",
        smsText: `Paid Rs.11 via GPay Ref 434219876543 ShivKatha ${me.user.qrRefCode}`,
      }),
    })
  ).json();

  const accRes = await (
    await fetch(`${base}/api/admin/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: admCookie },
      body: JSON.stringify({
        action: "approve",
        paymentId: sub2.payment.id,
        note: "Verified ₹11 in GPay",
      }),
    })
  ).json();
  if (!accRes.ok || accRes.payment?.status !== "approved") {
    throw new Error("Admin approve failed");
  }

  const k6Unlocked = await (
    await fetch(`${base}/api/katha/6?lang=en`, { headers: { Cookie: userCookie } })
  ).json();
  if (!k6Unlocked.unlocked || !k6Unlocked.chapter?.sections?.length) {
    throw new Error("Katha 6 should be unlocked after owner accept");
  }

  console.log(
    `ALL MANUAL ACCEPT/REJECT E2E TESTS PASSED! Ref=${me.user.qrRefCode}`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

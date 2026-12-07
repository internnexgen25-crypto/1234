const base = "http://127.0.0.1:3199";

async function run() {
  const must200 = ["/", "/account", "/admin", "/katha/1", "/katha/6"];
  for (const p of must200) {
    const r = await fetch(base + p);
    if (r.status !== 200) throw new Error(`${p} returned ${r.status}`);
  }

  // Free katha 1 & 5
  const k1 = await (await fetch(`${base}/api/katha/1?lang=hi`)).json();
  if (!k1.unlocked || !k1.chapter?.sections?.length) {
    throw new Error("Katha 1 should be free & readable");
  }

  // Locked katha 6 (unauthenticated)
  const k6Locked = await (await fetch(`${base}/api/katha/6?lang=en`)).json();
  if (k6Locked.unlocked !== false || k6Locked.chapter !== null) {
    throw new Error("Katha 6 must be locked and null");
  }

  // Register user 1 & verify unique per-account GPay QR + /pay/[ref]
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

  // Check shareable /pay/[ref] page and API
  const payPage = await fetch(`${base}/pay/${me.user.qrRefCode}`);
  if (payPage.status !== 200) throw new Error("/pay/[ref] page failed");
  const payApi = await (
    await fetch(`${base}/api/pay/${me.user.qrRefCode}`)
  ).json();
  if (payApi.unlocked !== false || payApi.amountInr !== 11) {
    throw new Error("Unexpected /api/pay/[ref] state");
  }

  // Admin login to get webhook secret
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

  const hookInfo = await (
    await fetch(`${base}/api/admin/webhook-info`, { headers: { Cookie: admCookie } })
  ).json();
  if (!hookInfo.webhookSecret) throw new Error("Missing webhookSecret");

  // 1. Wrong secret rejected
  const badHook = await fetch(`${base}/api/webhook/gpay-sms`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-webhook-secret": "wrong" },
    body: JSON.stringify({ message: `Rs.11.00 ShivKatha ${me.user.qrRefCode}` }),
  });
  if (badHook.status !== 401) throw new Error("Webhook should reject bad secret");

  // 2. Wrong rupee amount (Rs.1) must NOT unlock
  const wrongAmt = await (
    await fetch(`${base}/api/webhook/gpay-sms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": hookInfo.webhookSecret,
      },
      body: JSON.stringify({
        message: `Credited Rs.1.00 via UPI/111122223333 ShivKatha ${me.user.qrRefCode}`,
      }),
    })
  ).json();
  if (!wrongAmt.ignored) throw new Error("Rs.1 should be ignored, not unlocked");

  // 3. Valid Rs.11 automated SMS webhook unlocks user immediately!
  const goodHook = await (
    await fetch(`${base}/api/webhook/gpay-sms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": hookInfo.webhookSecret,
      },
      body: JSON.stringify({
        message: `HDFC Bank: Rs.11.00 credited via UPI/998877665544 Ref ShivKatha ${me.user.qrRefCode}`,
      }),
    })
  ).json();
  if (!goodHook.ok || !goodHook.unlockedUsers?.includes("devotee@test.local")) {
    throw new Error(`Webhook auto-unlock failed: ${JSON.stringify(goodHook)}`);
  }

  // Katha 6 & /api/pay/[ref] now unlocked automatically!
  const k6Unlocked = await (
    await fetch(`${base}/api/katha/6?lang=en`, { headers: { Cookie: userCookie } })
  ).json();
  if (!k6Unlocked.unlocked || !k6Unlocked.chapter?.sections?.length) {
    throw new Error("Katha 6 should now be unlocked automatically");
  }
  const payApiAfter = await (
    await fetch(`${base}/api/pay/${me.user.qrRefCode}`)
  ).json();
  if (payApiAfter.unlocked !== true) {
    throw new Error("/api/pay/[ref] should now report unlocked: true");
  }

  console.log(
    `ALL AUTOMATED WEBHOOK & PAY PAGE TESTS PASSED! Ref=${me.user.qrRefCode}`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

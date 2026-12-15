import nodemailer from "nodemailer";

// Cloudflare Pages Function, served at POST /api/lead.
type Env = {
  EMAIL_HOST?: string;
  EMAIL_PORT?: string;
  EMAIL_USER?: string;
  EMAIL_PASSWORD?: string;
};

export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const body = (await request.json()) as any;
    const bad = () =>
      Response.json(
        { error: "Check your contact and travel details" },
        { status: 400 },
      );
    if (!body || typeof body !== "object") return bad();
    const {
      name,
      email,
      phone,
      origin,
      destination,
      departureDate,
      returnDate,
      adults,
      children,
      infants,
      childAges,
      cabinClass,
      rooms,
      callTime,
      timezone,
      notes,
      flexible,
      method = "Call",
    } = body;
    const hotel = body.service === "hotel";
    const vacation = body.service === "package";
    const includesStay = hotel || vacation;
    const range = includesStay || body.tripType === "roundtrip";
    const text = (value: unknown, max = 150) =>
      typeof value === "string" &&
      value.trim() !== "" &&
      value.length <= max &&
      !/[\r\n]/.test(value);
    const date = (value: string) =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value;
    const validCount = (n: number, min: number, max: number) =>
      Number.isInteger(n) && n >= min && n <= max;
    if (
      !text(name, 100) ||
      !text(destination) ||
      (!hotel && (!text(origin) || origin === destination)) ||
      !date(departureDate) ||
      (range &&
        (!date(returnDate) ||
          returnDate < departureDate ||
          (includesStay && returnDate === departureDate))) ||
      !validCount(adults, 1, 9) ||
      !validCount(children, 0, 6) ||
      !validCount(infants, 0, adults) ||
      (includesStay && !validCount(rooms, 1, 100)) ||
      !Array.isArray(childAges) ||
      childAges.length !== children ||
      !childAges.every((age: number) => validCount(age, 2, 11)) ||
      (notes != null && (typeof notes !== "string" || notes.length > 800))
    )
      return bad();
    const call = method === "Call";
    if (
      call
        ? !text(phone, 25) ||
          !/^\+?[1-9]\d{6,14}$/.test(phone.replace(/[ ().-]/g, ""))
        : method !== "Email" ||
          !text(email, 254) ||
          !/^\S+@[^\s@]+\.[^\s@]+$/.test(email)
    )
      return bad();

    // Check if email credentials are configured
    if (!env.EMAIL_USER || !env.EMAIL_PASSWORD) {
      console.error("Email credentials not configured");
      return Response.json(
        { error: "Email service not configured" },
        { status: 500 },
      );
    }

    // Create transporter with Zoho SSL settings (port 465)
    const transporter = nodemailer.createTransport({
      host: env.EMAIL_HOST || "smtp.zoho.com",
      port: parseInt(env.EMAIL_PORT || "465"),
      secure: true, // SSL connection for port 465
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASSWORD,
      },
    });

    // Helper function to format dates
    const formatDate = (dateStr: string) => {
      if (!dateStr) return "Not specified";
      const date = new Date(dateStr + "T00:00:00");
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    };

    // Helper function to format cabin class
    const cabinClassLabels: Record<string, string> = {
      economy: "Economy",
      premium: "Premium Economy",
      business: "Business Class",
      first: "First Class",
    };

    const reference = "TTF-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const journey = hotel ? destination : origin + " → " + destination;
    const service = vacation
      ? "Vacation package"
      : hotel
        ? "Hotel"
        : range
          ? "Round trip"
          : "One way";
    const rows = [
      ["Name", name.trim()],
      ["Contact via", method],
      ...(call
        ? [
            ["Phone", phone],
            [
              "Call time",
              [callTime || "Any time", timezone].filter(Boolean).join(" · "),
            ],
          ]
        : [["Email", email]]),
      [hotel ? "Check-in" : "Departure", formatDate(departureDate)],
      ...(range
        ? [[hotel ? "Check-out" : "Return", formatDate(returnDate)]]
        : []),
      [
        "Travellers",
        adults +
          " adults · " +
          children +
          " children · " +
          infants +
          " infants",
      ],
      ...(children ? [["Child ages", childAges.join(", ")]] : []),
      ...(includesStay ? [["Rooms", String(rooms)]] : []),
      ...(!hotel ? [["Cabin", cabinClassLabels[cabinClass] || "Economy"]] : []),
      ["Dates flexible", flexible ? "Up to 3 days" : "No"],
      ...(notes ? [["Preferences", notes]] : []),
    ];
    const escape = (value: unknown) =>
      String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    const title = service + " · " + journey;
    const html = `<div style="max-width:560px;margin:auto;font:16px Arial;color:#081d40">
    <div style="padding:24px;background:#005ae2;color:white;border-radius:20px 20px 0 0">Ticktofly · ${reference}<h2>${escape(title)}</h2></div>
    <table style="width:100%;border:1px solid #dae6f8;border-top:2px dashed #9eb6d9;border-radius:0 0 20px 20px;padding:16px">
    ${rows.map(([label, value]) => `<tr><th style="text-align:left;padding:8px;color:#47618a">${label}</th><td style="white-space:pre-wrap;overflow-wrap:anywhere">${escape(value)}</td></tr>`).join("")}
    </table></div>`;
    const result = await transporter.sendMail({
      from: `"TickToFly Lead" <${env.EMAIL_USER}>`,
      to: "info@ticktofly.com",
      subject: `[${reference}] ${method} enquiry · ${title}`,
      text: [reference, title, ...rows.map((row) => row.join(": "))].join("\n"),
      html,
    });
    if (!result.accepted.length) throw new Error("Message not accepted");
    return Response.json({ success: true, reference });
  } catch (error) {
    console.error("Lead email failed", error);
    return Response.json({ error: "Unable to send enquiry" }, { status: 500 });
  }
}

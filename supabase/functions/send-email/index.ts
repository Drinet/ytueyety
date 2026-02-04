import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  email: string;
  phone?: string;
  message?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email, phone, message }: RequestBody = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
                      req.headers.get("x-real-ip") ||
                      "unknown";

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Supabase credentials not found");
      return new Response(
        JSON.stringify({ error: "Service not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { count, error: countError } = await supabase
      .from("email_submissions")
      .select("*", { count: "exact", head: true })
      .eq("ip_address", ipAddress);

    if (countError) {
      console.error("Database error:", countError);
      return new Response(
        JSON.stringify({ error: "Service error" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (count !== null && count >= 3) {
      return new Response(
        JSON.stringify({ error: "Maximum submission limit reached. Please contact us directly." }),
        {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.error("RESEND_API_KEY not found");
      return new Response(
        JSON.stringify({
          error: "Email service not configured",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const escapedEmail = email.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const escapedPhone = (phone || "Not provided").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const escapedMessage = (message || "No additional message provided")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/\n/g, "<br />");

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Boltable Inquiry</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background-color: #f8fafc;
      color: #1e293b;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
    }
    .header {
      background: linear-gradient(135deg, #0084FF 0%, #0063E1 100%);
      padding: 32px 24px;
      text-align: center;
    }
    .logo {
      font-size: 28px;
      font-weight: 900;
      color: #ffffff;
      margin: 0;
      letter-spacing: -1px;
    }
    .content {
      padding: 32px 24px;
    }
    .badge {
      display: inline-block;
      background-color: #10b981;
      color: #ffffff;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .title {
      font-size: 20px;
      font-weight: 800;
      color: #1e293b;
      margin: 0 0 24px 0;
    }
    .info-section {
      background-color: #f1f5f9;
      border-left: 4px solid #0084FF;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 24px;
    }
    .info-row {
      margin-bottom: 16px;
    }
    .info-row:last-child {
      margin-bottom: 0;
    }
    .label {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      margin-bottom: 6px;
      letter-spacing: 0.5px;
    }
    .value {
      font-size: 15px;
      font-weight: 600;
      color: #1e293b;
      word-break: break-word;
      line-height: 1.4;
    }
    .message-content {
      background-color: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 16px;
      margin-top: 8px;
      font-size: 14px;
      color: #475569;
      line-height: 1.6;
    }
    .footer {
      background-color: #f8fafc;
      padding: 24px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
    }
    .footer-text {
      font-size: 13px;
      color: #64748b;
      margin: 0 0 8px 0;
    }
    .timestamp {
      font-size: 12px;
      color: #94a3b8;
      margin-top: 16px;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #0084FF 0%, #0063E1 100%);
      color: #ffffff;
      text-decoration: none;
      padding: 12px 24px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 14px;
      margin-top: 16px;
    }
  </style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1 class="logo">Boltable</h1>
  </div>

  <div class="content">
    <span class="badge">New Inquiry</span>
    <h2 class="title">New Lead Received</h2>

    <div class="info-section">
      <div class="info-row">
        <div class="label">Customer Email</div>
        <div class="value">${escapedEmail}</div>
      </div>

      <div class="info-row">
        <div class="label">Phone Number</div>
        <div class="value">${escapedPhone}</div>
      </div>

      <div class="info-row">
        <div class="label">Message</div>
        <div class="message-content">${escapedMessage}</div>
      </div>
    </div>

    <a href="mailto:${escapedEmail}" class="cta-button">Reply to Customer</a>

    <p class="timestamp">Received: ${new Date().toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    })} UTC</p>
  </div>

  <div class="footer">
    <p class="footer-text"><strong>Boltable</strong></p>
    <p class="footer-text">Premium ENGWE EP-2 Pro e-bike rentals for professional couriers</p>
    <p class="footer-text">&copy; 2024 Boltable. All rights reserved.</p>
  </div>
</div>
</body>
</html>`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: "contactboltable@gmail.com",
        subject: "New Boltable Inquiry",
        html: htmlContent,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("Resend error:", error);
      return new Response(
        JSON.stringify({
          error: "Failed to send email",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();

    const { error: insertError } = await supabase
      .from("email_submissions")
      .insert({
        ip_address: ipAddress,
        email,
        phone,
        message,
      });

    if (insertError) {
      console.error("Failed to log submission:", insertError);
    }

    return new Response(JSON.stringify({ success: true, id: data.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

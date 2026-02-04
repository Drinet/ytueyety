# Boltable Setup Guide

## Prerequisites

- Supabase account with a project
- Resend account for email functionality

## Email Configuration

The contact form requires a Resend API key to send emails.

### Setting Up Resend

1. **Create a Resend Account**
   - Go to [resend.com](https://resend.com) and sign up
   - Verify your email address

2. **Get Your API Key**
   - Log in to your Resend dashboard
   - Navigate to API Keys section
   - Click "Create API Key"
   - Give it a name (e.g., "Boltable Production")
   - Copy the API key (it starts with `re_`)

3. **Configure the Secret in Supabase**
   - Open your Supabase project dashboard
   - Go to Project Settings > Edge Functions
   - Click on "Manage secrets"
   - Add a new secret:
     - Name: `RESEND_API_KEY`
     - Value: Your Resend API key
   - Click "Save"

4. **Update Email Recipient**
   - Open `supabase/functions/send-email/index.ts`
   - Find the line: `to: "contactboltable@gmail.com"`
   - Replace with your desired email address
   - Redeploy the edge function

## Email Validation

The contact form includes:
- Format validation (valid email structure)
- Domain validation (checks if domain exists via MX records)
- Returns clear error messages for invalid emails

## Development

The edge function is already deployed and will automatically validate emails before sending.

All form submissions include:
- Email address (required, validated)
- Phone number (required)
- Additional message (optional)

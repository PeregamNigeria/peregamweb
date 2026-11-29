import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dealerReference } from "./brand-rules";

export const DEALER_CITIES = ["Lagos", "Port Harcourt", "Other"] as const;

export const dealerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name").max(120),
    companyName: z.string().trim().min(2, "Please enter your company name").max(160),
    businessAddress: z.string().trim().min(5, "Please enter your business address").max(400),
    city: z.enum(DEALER_CITIES, { errorMap: () => ({ message: "Please choose a city" }) }),
    otherCity: z.string().trim().max(120).optional().default(""),
    email: z.string().trim().email("Please enter a valid email address").max(200),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9\s()-]{7,20}$/, "Please enter a valid phone number, e.g. +234 803 000 0000"),
    additionalInfo: z.string().trim().max(5000).optional().default(""),
    website: z.string().max(0).optional().default(""), // honeypot
    clientToken: z.string().min(8).max(64),
  })
  .refine((d) => d.city !== "Other" || d.otherCity.length >= 2, { path: ["otherCity"], message: "Please specify your city" });

export type DealerInput = z.input<typeof dealerSchema>;

export const submitDealerApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => dealerSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Stable event reference keeps retries from creating a second application.
    const ref = dealerReference(data.clientToken, new Date().getUTCFullYear());
    const { data: existing } = await supabaseAdmin.from("dealer_applications").select("ref").eq("ref", ref).maybeSingle();
    if (existing) return { ok: true as const, ref };

    const { error } = await supabaseAdmin.from("dealer_applications").insert({
      ref,
      full_name: data.fullName,
      company_name: data.companyName,
      business_address: data.businessAddress,
      city: data.city,
      other_city: data.city === "Other" ? data.otherCity : null,
      email: data.email,
      phone: data.phone,
      additional_info: data.additionalInfo || null,
      email_status: "awaiting_email_setup",
    });
    if (error) {
      console.error("dealer insert failed", error);
      throw new Error("We couldn't save your application. Please try again.");
    }
    return { ok: true as const, ref };
  });

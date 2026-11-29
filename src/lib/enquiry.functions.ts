import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const itemSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().min(1).max(200),
  sku: z.string().max(100).nullable().optional(),
  catalog: z.string().max(20).optional(),
  quantity: z.number().positive().max(1_000_000),
  unit: z.string().min(1).max(30),
});

export const enquirySchema = z.object({
  kind: z.enum(["contact", "quote", "project"]),
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(200),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(30),
  company: z.string().trim().max(160).optional().default(""),
  enquiryType: z.string().trim().min(1, "Please choose an enquiry type").max(80),
  projectLocation: z.string().trim().max(160).optional().default(""),
  application: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(10, "Please add a few more details").max(5000),
  items: z.array(itemSchema).max(50).optional().default([]),
  website: z.string().max(0).optional().default(""), // honeypot
  clientToken: z.string().min(8).max(64),
});

export type EnquiryInput = z.input<typeof enquirySchema>;

const recentTokens = new Map<string, string>();

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => enquirySchema.parse(input))
  .handler(async ({ data }) => {
    // Duplicate-submission guard (same browser token).
    const prior = recentTokens.get(data.clientToken);
    if (prior) return { ok: true as const, ref: prior };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ref = `TP-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const { data: row, error } = await supabaseAdmin
      .from("enquiries")
      .insert({
        ref,
        kind: data.kind,
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        company: data.company || null,
        enquiry_type: data.enquiryType,
        project_location: data.projectLocation || null,
        application: data.application || null,
        message: data.message,
        email_status: "awaiting_email_setup",
      })
      .select("id")
      .single();
    if (error || !row) {
      console.error("enquiry insert failed", error);
      throw new Error("We couldn't save your request. Please try again.");
    }

    if (data.items.length) {
      const { error: itemErr } = await supabaseAdmin.from("enquiry_items").insert(
        data.items.map((i) => ({
          enquiry_id: row.id,
          product_id: i.productId,
          product_name: i.name,
          sku: i.sku ?? null,
          catalog: i.catalog ?? null,
          quantity: i.quantity,
          unit: i.unit,
        })),
      );
      if (itemErr) {
        await supabaseAdmin.from("enquiries").delete().eq("id", row.id);
        throw new Error("We couldn't save your request. Please try again.");
      }
    }

    recentTokens.set(data.clientToken, ref);
    const oldest = recentTokens.keys().next().value;
    if (recentTokens.size > 500 && oldest) recentTokens.delete(oldest);

    // Email notifications are sent once the sender domain is configured.
    return { ok: true as const, ref };
  });

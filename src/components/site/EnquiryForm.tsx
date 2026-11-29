import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { enquiryTypesQuery } from "@/lib/data";
import { enquirySchema, submitEnquiry } from "@/lib/enquiry.functions";
import type { QuoteItem } from "@/lib/quote";

type Props = {
  kind: "contact" | "quote" | "project";
  items?: QuoteItem[];
  onSuccess?: () => void;
  defaultType?: string | undefined;
};

const field = "mt-2 w-full border border-input bg-background px-4 py-3 text-sm text-foreground focus:border-primary";

export function EnquiryForm({ kind, items = [], onSuccess, defaultType }: Props) {
  const { data: types = [] } = useQuery(enquiryTypesQuery(kind === "contact" ? "contact" : "quote"));
  const [selectedType, setSelectedType] = useState(defaultType ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [ref, setRef] = useState("");
  const [serverError, setServerError] = useState("");
  const token = useMemo(() => crypto.randomUUID(), [status === "done"]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const payload = {
      kind,
      fullName: String(fd.get("fullName") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      company: String(fd.get("company") ?? ""),
      enquiryType: String(fd.get("enquiryType") ?? ""),
      projectLocation: String(fd.get("projectLocation") ?? ""),
      application: String(fd.get("application") ?? ""),
      message: String(fd.get("message") ?? ""),
      website: String(fd.get("website") ?? ""),
      clientToken: token,
      items: items.map((i) => ({
        productId: i.productId,
        name: i.name,
        sku: i.sku ?? null,
        catalog: i.catalog,
        quantity: Number(i.quantity),
        unit: i.unit,
      })),
    };
    const errs: Record<string, string> = {};
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) for (const iss of parsed.error.issues) errs[String(iss.path[0])] ??= iss.message;
    if (kind !== "contact" && !fd.get("consent")) errs["consent"] = "Please accept the privacy policy";
    if (kind === "contact" && !fd.get("consent")) errs["consent"] = "Please accept the privacy policy";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus("sending");
    setServerError("");
    try {
      const res = await submitEnquiry({ data: payload });
      setRef(res.ref);
      setStatus("done");
      onSuccess?.();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "done")
    return (
      <div className="border border-border bg-ivory p-10 text-center" role="status">
        <CheckCircle2 className="mx-auto h-10 w-10 text-leaf" />
        <h3 className="mt-4 text-2xl font-light text-ink">Thank you — we've received your request.</h3>
        <p className="mt-3 text-sm text-muted-foreground">
          Your reference is <strong className="text-ink">{ref}</strong>. A member of our team will be in touch.
        </p>
        <Button asChild variant="line" className="mt-6">
          <Link to="/tiles">Continue browsing</Link>
        </Button>
      </div>
    );

  const Err = ({ n }: { n: string }) =>
    errors[n] ? (
      <p id={`${n}-err`} className="mt-1 text-xs text-destructive">
        {errors[n]}
      </p>
    ) : null;
  const aria = (n: string) => ({ "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="text-sm text-ink">
        Full name *
        <input name="fullName" autoComplete="name" className={field} {...aria("fullName")} />
        <Err n="fullName" />
      </label>
      <label className="text-sm text-ink">
        Email address *
        <input name="email" type="email" autoComplete="email" className={field} {...aria("email")} />
        <Err n="email" />
      </label>
      <label className="text-sm text-ink">
        Phone number *
        <input name="phone" type="tel" autoComplete="tel" className={field} {...aria("phone")} />
        <Err n="phone" />
      </label>
      <label className="text-sm text-ink">
        Company / organisation <span className="text-muted-foreground">(optional)</span>
        <input name="company" autoComplete="organization" className={field} />
      </label>
      <label className="text-sm text-ink">
        Enquiry type *
        <select name="enquiryType" value={selectedType} onChange={e=>setSelectedType(e.target.value)} className={field} {...aria("enquiryType")}>
          <option value="" disabled>
            Select…
          </option>
          {types.map((t) => (
            <option key={t.id} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>
        <Err n="enquiryType" />
      </label>
      {kind !== "contact" ? (
        <label className="text-sm text-ink">
          Project location
          <input name="projectLocation" placeholder="e.g. Lekki, Lagos" className={field} />
        </label>
      ) : (
        <div className="hidden sm:block" />
      )}
      {kind !== "contact" && (
        <label className="text-sm text-ink sm:col-span-2">
          Intended application
          <input name="application" placeholder="e.g. Hotel lobby flooring, master bathroom" className={field} />
        </label>
      )}
      <label className="text-sm text-ink sm:col-span-2">
        {kind === "contact" ? "Message *" : "Project details *"}
        <textarea name="message" rows={5} className={field} {...aria("message")} />
        <Err n="message" />
      </label>
      <label className="flex items-start gap-3 text-sm text-muted-foreground sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-primary" {...aria("consent")} />
        <span>
          I agree that Peregam may use my details to respond to this enquiry, as described in the{" "}
          <Link to="/privacy" className="text-ink underline">
            Privacy Policy
          </Link>
          .
          <Err n="consent" />
        </span>
      </label>
      {serverError && <p className="text-sm text-destructive sm:col-span-2">{serverError}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" variant="navy" size="xl" disabled={status === "sending"}>
          {status === "sending" && <Loader2 className="animate-spin" />}
          {kind === "contact" ? "Send Enquiry" : "Submit Quote Request"}
        </Button>
      </div>
    </form>
  );
}

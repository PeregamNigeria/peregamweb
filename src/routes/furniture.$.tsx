import { createFileRoute, redirect } from "@tanstack/react-router";
import { LEGACY_FURNITURE_REDIRECT } from "@/lib/brand-rules";

export const Route = createFileRoute("/furniture/$")({
  beforeLoad: () => { throw redirect({ to: LEGACY_FURNITURE_REDIRECT, statusCode: 301 }); },
});
/**
 * src/lib/lead-capture/schema.ts
 *
 * Zod schema for the architecture-viz lead-capture form. Shared by the
 * client form (per-field inline validation) and the edge route handler
 * (final server-side validation before persistence / email).
 *
 * Honeypot field policy:
 *   The `honeypot` key must be the empty string. The form renders a
 *   visually-hidden text input that legitimate users never fill; bots
 *   filling every visible-looking input will trip it.
 */

import { z } from "zod";

const MOBILE_PATTERN: RegExp = /^[+\d\s\-()]+$/;

export const leadCaptureSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(80, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email.")
    .max(120, "Email is too long."),
  mobile: z
    .string()
    .trim()
    .min(7, "Please enter a valid mobile number.")
    .max(20, "Mobile number is too long.")
    .regex(MOBILE_PATTERN, "Use digits, spaces, +, -, or parentheses."),
  company: z
    .string()
    .trim()
    .max(120, "Company name is too long.")
    .optional(),
  honeypot: z
    .string()
    .max(0, "Invalid submission.")
    .optional()
    .default(""),
});

export type LeadCaptureInput = z.infer<typeof leadCaptureSchema>;

export const leadCaptureFieldNames = [
  "name",
  "email",
  "mobile",
  "company",
] as const;

export type LeadCaptureFieldName = (typeof leadCaptureFieldNames)[number];

"use client";

/**
 * src/components/lead-capture/viz-unlock-modal.tsx
 *
 * The shared modal used by every architecture-viz expand trigger.
 *
 *   - `unlocked === false`: renders the lead-capture form. Submitting
 *     posts JSON to `/api/lead-capture`. On 200 we mark the visitor
 *     unlocked (cookie + provider state) and swap to the viz view in
 *     the same render.
 *   - `unlocked === true`: renders the supplied `viz` at modal scale.
 *
 * The Dialog primitive (shadcn → @base-ui/react) handles focus trap,
 * ESC dismissal, click-outside, and overlay scroll lock.
 */

import { useCallback, useId, useMemo, useState } from "react";
import { Maximize2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  leadCaptureSchema,
  type LeadCaptureFieldName,
} from "@/lib/lead-capture/schema";
import { useVizUnlock } from "./viz-unlock-provider";

type FieldErrors = Partial<Record<LeadCaptureFieldName, string>>;

interface FormState {
  name: string;
  email: string;
  mobile: string;
  company: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  email: "",
  mobile: "",
  company: "",
};

interface VizUnlockModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vizLabel: string;
  viz: React.ReactNode;
}

export function VizUnlockModal({
  open,
  onOpenChange,
  vizLabel,
  viz,
}: VizUnlockModalProps): React.ReactElement {
  const { unlocked, markUnlocked } = useVizUnlock();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [honeypot, setHoneypot] = useState<string>("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState<boolean>(false);

  const fieldIds = useFieldIds();

  const onField = useCallback(
    (field: keyof FormState, value: string): void => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (prev[field] === undefined) return prev;
        const next: FieldErrors = { ...prev };
        delete next[field];
        return next;
      });
      if (submitError !== null) setSubmitError(null);
    },
    [submitError],
  );

  const onSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
      event.preventDefault();
      if (pending) return;

      const payload = {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        company: form.company.length > 0 ? form.company : undefined,
        honeypot,
      };

      const parsed = leadCaptureSchema.safeParse(payload);
      if (!parsed.success) {
        const next: FieldErrors = {};
        for (const issue of parsed.error.issues) {
          const key = issue.path[0];
          if (
            key === "name" ||
            key === "email" ||
            key === "mobile" ||
            key === "company"
          ) {
            if (next[key] === undefined) next[key] = issue.message;
          }
        }
        setErrors(next);
        return;
      }

      setSubmitError(null);
      setPending(true);
      try {
        const res: Response = await fetch("/api/lead-capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });

        if (res.status === 200) {
          markUnlocked();
          setForm(EMPTY_FORM);
          setHoneypot("");
          setErrors({});
          return;
        }

        if (res.status === 429) {
          setSubmitError(
            "Too many tries in a short window. Wait a moment then try again.",
          );
          return;
        }

        if (res.status === 503) {
          setSubmitError(
            "The form is not configured to send right now. Email pulkit.vijaydeep.kohli@outlook.com directly and I will share the architecture.",
          );
          return;
        }

        setSubmitError(
          "Could not reach the form right now. Try again or email pulkit.vijaydeep.kohli@outlook.com directly.",
        );
      } catch {
        setSubmitError(
          "Could not reach the form right now. Try again or email pulkit.vijaydeep.kohli@outlook.com directly.",
        );
      } finally {
        setPending(false);
      }
    },
    [form, honeypot, markUnlocked, pending],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className={cn(
          "w-[min(92vw,1100px)] max-w-[min(92vw,1100px)] sm:max-w-[min(92vw,1100px)]",
          "max-h-[min(86vh,720px)] gap-3 overflow-hidden p-0",
          "bg-[var(--bg-elevated)] text-[var(--fg)] ring-[var(--border)]",
        )}
        aria-labelledby={fieldIds.titleId}
        aria-describedby={fieldIds.descId}
      >
        {unlocked ? (
          <UnlockedView
            vizLabel={vizLabel}
            viz={viz}
            titleId={fieldIds.titleId}
            descId={fieldIds.descId}
          />
        ) : (
          <FormView
            vizLabel={vizLabel}
            form={form}
            errors={errors}
            submitError={submitError}
            pending={pending}
            honeypot={honeypot}
            onField={onField}
            onHoneypot={setHoneypot}
            onSubmit={onSubmit}
            fieldIds={fieldIds}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface FieldIds {
  titleId: string;
  descId: string;
  name: string;
  email: string;
  mobile: string;
  company: string;
  honeypot: string;
  nameError: string;
  emailError: string;
  mobileError: string;
  companyError: string;
  submitError: string;
}

function useFieldIds(): FieldIds {
  const base: string = useId();
  return useMemo<FieldIds>(
    () => ({
      titleId: `${base}-title`,
      descId: `${base}-desc`,
      name: `${base}-name`,
      email: `${base}-email`,
      mobile: `${base}-mobile`,
      company: `${base}-company`,
      honeypot: `${base}-honeypot`,
      nameError: `${base}-name-error`,
      emailError: `${base}-email-error`,
      mobileError: `${base}-mobile-error`,
      companyError: `${base}-company-error`,
      submitError: `${base}-submit-error`,
    }),
    [base],
  );
}

interface FormViewProps {
  vizLabel: string;
  form: FormState;
  errors: FieldErrors;
  submitError: string | null;
  pending: boolean;
  honeypot: string;
  onField: (field: keyof FormState, value: string) => void;
  onHoneypot: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  fieldIds: FieldIds;
}

function FormView({
  vizLabel,
  form,
  errors,
  submitError,
  pending,
  honeypot,
  onField,
  onHoneypot,
  onSubmit,
  fieldIds,
}: FormViewProps): React.ReactElement {
  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex max-h-[min(86vh,720px)] flex-col overflow-y-auto p-6 sm:p-8"
    >
      <DialogTitle
        id={fieldIds.titleId}
        className="text-balance text-lg font-medium tracking-[-0.01em] text-[var(--fg)] sm:text-xl"
      >
        See the full {vizLabel} architecture
      </DialogTitle>
      <DialogDescription
        id={fieldIds.descId}
        className="mt-2 text-sm text-[var(--fg-muted)]"
      >
        Drop your details once and every architecture viz on this page opens
        full-size for the next 30 days. I will only use this to follow up if
        you want to chat about the work.
      </DialogDescription>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Name"
          htmlFor={fieldIds.name}
          error={errors.name}
          errorId={fieldIds.nameError}
          required
        >
          <input
            id={fieldIds.name}
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-required="true"
            aria-invalid={errors.name !== undefined}
            aria-describedby={errors.name !== undefined ? fieldIds.nameError : undefined}
            disabled={pending}
            value={form.name}
            onChange={(e) => onField("name", e.target.value)}
            className={fieldInputClass(errors.name !== undefined)}
          />
        </Field>

        <Field
          label="Email"
          htmlFor={fieldIds.email}
          error={errors.email}
          errorId={fieldIds.emailError}
          required
        >
          <input
            id={fieldIds.email}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            aria-required="true"
            aria-invalid={errors.email !== undefined}
            aria-describedby={errors.email !== undefined ? fieldIds.emailError : undefined}
            disabled={pending}
            value={form.email}
            onChange={(e) => onField("email", e.target.value)}
            className={fieldInputClass(errors.email !== undefined)}
          />
        </Field>

        <Field
          label="Mobile"
          htmlFor={fieldIds.mobile}
          error={errors.mobile}
          errorId={fieldIds.mobileError}
          required
          hint="With country code, e.g. +1 555 123 4567."
        >
          <input
            id={fieldIds.mobile}
            name="mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            aria-required="true"
            aria-invalid={errors.mobile !== undefined}
            aria-describedby={errors.mobile !== undefined ? fieldIds.mobileError : undefined}
            disabled={pending}
            value={form.mobile}
            onChange={(e) => onField("mobile", e.target.value)}
            className={fieldInputClass(errors.mobile !== undefined)}
          />
        </Field>

        <Field
          label="Company"
          htmlFor={fieldIds.company}
          error={errors.company}
          errorId={fieldIds.companyError}
          hint="Optional."
        >
          <input
            id={fieldIds.company}
            name="company"
            type="text"
            autoComplete="organization"
            aria-invalid={errors.company !== undefined}
            aria-describedby={errors.company !== undefined ? fieldIds.companyError : undefined}
            disabled={pending}
            value={form.company}
            onChange={(e) => onField("company", e.target.value)}
            className={fieldInputClass(errors.company !== undefined)}
          />
        </Field>
      </div>

      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", top: "-9999px" }}
      >
        <label htmlFor={fieldIds.honeypot}>
          Company website (leave this blank)
        </label>
        <input
          id={fieldIds.honeypot}
          name="company-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => onHoneypot(e.target.value)}
        />
      </div>

      {submitError !== null && (
        <p
          id={fieldIds.submitError}
          role="alert"
          className="mt-5 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3 py-2 text-sm text-[var(--danger)]"
        >
          {submitError}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-[var(--fg-subtle)]">
          Stored for the next 30 days on this browser. No newsletter, no resale.
        </p>
        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          aria-describedby={submitError !== null ? fieldIds.submitError : undefined}
          className="h-10 px-5 text-sm"
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending
            </>
          ) : (
            <>See the architecture</>
          )}
        </Button>
      </div>
    </form>
  );
}

interface UnlockedViewProps {
  vizLabel: string;
  viz: React.ReactNode;
  titleId: string;
  descId: string;
}

function UnlockedView({
  vizLabel,
  viz,
  titleId,
  descId,
}: UnlockedViewProps): React.ReactElement {
  return (
    <div className="flex max-h-[min(86vh,720px)] flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4 pr-12">
        <div className="flex flex-col gap-1">
          <DialogTitle
            id={titleId}
            className="text-base font-medium tracking-[-0.01em] text-[var(--fg)]"
          >
            {vizLabel}
          </DialogTitle>
          <DialogDescription
            id={descId}
            className="text-xs text-[var(--fg-muted)]"
          >
            Drag nodes around. Hit replay where available.
          </DialogDescription>
        </div>
      </div>
      <div className="relative flex-1 overflow-auto p-3 sm:p-4">
        <div className="h-[min(72vh,640px)] min-h-[420px] w-full">{viz}</div>
      </div>
      <div className="flex items-center justify-end border-t border-[var(--border)] px-5 py-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
          Press ESC to close
        </p>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  htmlFor: string;
  error: string | undefined;
  errorId: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}

function Field({
  label,
  htmlFor,
  error,
  errorId,
  required,
  hint,
  children,
}: FieldProps): React.ReactElement {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-muted)]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[var(--accent)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error !== undefined ? (
        <span
          id={errorId}
          role="alert"
          className="text-xs text-[var(--danger)]"
        >
          {error}
        </span>
      ) : hint !== undefined ? (
        <span className="text-xs text-[var(--fg-subtle)]">{hint}</span>
      ) : null}
    </div>
  );
}

function fieldInputClass(hasError: boolean): string {
  return cn(
    "h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] outline-none transition-colors",
    "placeholder:text-[var(--fg-subtle)]",
    "focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30",
    "disabled:cursor-not-allowed disabled:opacity-60",
    hasError &&
      "border-[var(--danger)] focus-visible:border-[var(--danger)] focus-visible:ring-[var(--danger)]/30",
  );
}

export default VizUnlockModal;

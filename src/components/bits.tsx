import Link from "next/link";
import { CLINIC_ALERT } from "@/lib/alert";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="brand" style={light ? { color: "inherit" } : undefined}>
      <span className="mark" aria-hidden="true">
        ✓
      </span>
      <strong>Aftercare List</strong>
    </Link>
  );
}

export function ClinicAlert({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="clinic-alert" role="alert">
      {CLINIC_ALERT}
    </p>
  );
}

export function Fraction({ done, total }: { done: number; total: number }) {
  return (
    <p className="fraction" aria-label={`${done} of ${total} ticks`}>
      {done} <span>/ {total}</span>
    </p>
  );
}

export function SavedNote({ flag, text }: { flag?: string; text: string }) {
  if (!flag) return null;
  return <p className="note-ok">{text}</p>;
}

export function ErrorNote({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="note-bad" role="alert">
      {text}
    </p>
  );
}

export function StandingLine() {
  return (
    <p className="quiet-note">
      Ticks and notes only. The list does not give surgical steps and does not change treatment. Progress is ticks done
      / tasks.
    </p>
  );
}

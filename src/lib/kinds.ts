import type { TaskKind } from "@/lib/types";

export const TASK_KINDS: { key: TaskKind; label: string; blurb: string }[] = [
  {
    key: "walk",
    label: "Walk",
    blurb: "A tick that a walk the clinic already asked for was done. The list does not say how far or how fast.",
  },
  {
    key: "medication",
    label: "Medication taken",
    blurb: "A tick that the doses already written by the clinic were taken. The list does not change a dose.",
  },
  {
    key: "wound_photo",
    label: "Wound photo note",
    blurb: "A tick that a photo note was made. The list does not store the photo and does not read it.",
  },
  {
    key: "other",
    label: "Other clinic label",
    blurb: "A short label the clinic typed. It is a tick, not an instruction.",
  },
];

export function isTaskKind(value: string): value is TaskKind {
  return TASK_KINDS.some((kind) => kind.key === value);
}

export function kindLabel(kind: string) {
  return TASK_KINDS.find((item) => item.key === kind)?.label ?? kind;
}

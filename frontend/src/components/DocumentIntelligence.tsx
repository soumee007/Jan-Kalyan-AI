"use client";

import { ChangeEvent, useState } from "react";
import { FileCheck2, FileSearch } from "lucide-react";
import CameraCentre from "@/components/CameraCentre";

type ValidationResult = {
  fileName: string;
  fileSize: number;
  fileType: string;
  valid: boolean;
  message: string;
};

export default function DocumentIntelligence() {
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [checking, setChecking] = useState(false);

  async function validateFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setValidation(null);
    if (!file) return;

    setChecking(true);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
      const startsWith = (bytes: number[]) =>
        bytes.every((byte, index) => header[index] === byte);
      const isPdf = extension === "pdf" &&
        new TextDecoder().decode(header).includes("%PDF-");
      const isJpeg = ["jpg", "jpeg"].includes(extension ?? "") &&
        startsWith([0xff, 0xd8, 0xff]);
      const isPng = extension === "png" &&
        startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      const valid = file.size > 0 && (isPdf || isJpeg || isPng);

      setValidation({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || "Unknown",
        valid,
        message: valid
          ? "File type and basic file signature look valid. This does not verify its contents or authenticity."
          : "This file is empty, unsupported, or its file signature does not match its extension.",
      });
    } catch {
      setValidation({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || "Unknown",
        valid: false,
        message: "The file could not be checked locally.",
      });
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-orange-400/30 bg-orange-400/[0.03] p-6 text-center">
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            onChange={(event) => void validateFile(event)}
            className="sr-only"
          />
          <FileSearch className="text-orange-300" size={30} aria-hidden="true" />
          <span className="mt-4 font-medium">Choose a PDF, JPEG or PNG</span>
          <span className="mt-2 text-sm text-slate-500">
            Basic file-type checks run in this browser; no file is uploaded.
          </span>
          {checking && <span className="mt-3 text-sm text-cyan-200">Checking file…</span>}
          {validation && (
            <span
              aria-live="polite"
              className={`mt-4 w-full rounded-xl border p-3 text-left text-sm ${
                validation.valid
                  ? "border-emerald-300/20 bg-emerald-300/5 text-emerald-100"
                  : "border-red-300/20 bg-red-300/5 text-red-100"
              }`}
            >
              <span className="flex items-center gap-2 font-medium">
                <FileCheck2 size={16} aria-hidden="true" />
                {validation.fileName}
              </span>
              <span className="mt-1 block text-xs opacity-80">
                {validation.fileType} · {(validation.fileSize / 1024).toFixed(1)} KB
              </span>
              <span className="mt-2 block text-xs leading-5">{validation.message}</span>
            </span>
          )}
        </label>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h2 className="font-semibold">Verification boundary</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            Local checks only inspect the file type and a small header. They do not read document details, upload files, check eligibility, or establish that a document is genuine. Do not select Aadhaar, PAN, bank, medical, or other sensitive documents in this prototype.
          </p>
        </div>
      </div>

      <CameraCentre compact />
    </div>
  );
}

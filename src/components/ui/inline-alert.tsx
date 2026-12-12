import { AlertTriangle, CheckCircle2 } from "lucide-react";

export function InlineAlert({
  tone = "error",
  message,
}: {
  tone?: "error" | "success";
  message: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] ${
        tone === "error"
          ? "border-[#4a2424] bg-[#150b0b] text-[#e7a5a5]"
          : "border-[#243c2a] bg-[#0b140d] text-[#a9d7b5]"
      }`}
    >
      {tone === "error" ? (
        <AlertTriangle size={15} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}

import type { Device } from "../../types";

export default function StatusBadge({ status }: { status: Device["status"] }) {
  const m = {
    online:  { l: "在线", d: "bg-[#52c41a]", c: "bg-[#f6ffed] text-[#52c41a] border-[#b7eb8f]" },
    offline: { l: "离线", d: "bg-[#d9d9d9]", c: "bg-[#fafafa] text-[#8c8c8c] border-[#d9d9d9]" },
    alert:   { l: "告警", d: "bg-[#ff4d4f]", c: "bg-[#fff2f0] text-[#ff4d4f] border-[#ffccc7]" },
  }[status];
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border ${m.c}`}><span className={`w-1.5 h-1.5 rounded-full ${m.d}`} />{m.l}</span>;
}

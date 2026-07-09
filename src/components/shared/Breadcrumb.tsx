import { ChevronRight } from "lucide-react";

export default function Breadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <div className="flex items-center gap-1.5 text-[16px] text-[#8c8c8c] mb-5">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />}
          {item.onClick ? <button onClick={item.onClick} className="hover:text-[#1677ff] transition-colors">{item.label}</button>
            : <span className={i === items.length - 1 ? "text-[#262626]" : ""}>{item.label}</span>}
        </span>
      ))}
    </div>
  );
}

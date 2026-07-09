export default function TabBar({ tabs, active, onChange }: {
  tabs: { value: string; label: string }[]; active: string; onChange: (v: string) => void;
}) {
  return (
    <div className="flex">
      {tabs.map(tab => (
        <button key={tab.value} onClick={() => onChange(tab.value)}
          className={`px-5 py-3 text-[16px] font-medium transition-colors border-0 outline-none ${
            active === tab.value ? "text-[#1677ff] shadow-[inset_0_-3px_0_0_#1677ff]" : "text-[#595959] hover:text-[#1677ff]"
          }`}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

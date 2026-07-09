import { useState, useEffect, useRef } from "react";
import { Radio, ChevronDown, ChevronRight, Check, Folder, ArrowUpRight, PanelLeftClose, PanelLeftOpen, Home, Database, Activity, AlertTriangle, GitBranch, Settings, SlidersHorizontal, Download, Bell, Store } from "lucide-react";
import { useClickOutside } from "../hooks";
import { DEVICE_SIDEBAR } from "../constants";
import HeaderRight from "../components/shared/HeaderRight";
import type { Project, View, SidebarEntry } from "../types";

export default function ProjectShell({ view, project, allProjects, onNavigate, onSwitchProject, onLogout, children }: {
  view: View; project: Project; allProjects: Project[];
  onNavigate: (v: View) => void; onSwitchProject: (p: Project) => void; onLogout: () => void; children: React.ReactNode;
}) {
  const [activeKey, setActiveKey] = useState(view === "project-mgmt" ? "project-mgmt" : "devices");
  const [expanded, setExpanded] = useState<string[]>(["device-mgmt"]);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pr = useRef<HTMLDivElement>(null);
  useClickOutside(pr, () => setShowSwitcher(false));
  useEffect(() => { if (view === "project-mgmt") setActiveKey("project-mgmt"); else if (view === "devices") setActiveKey("devices"); }, [view]);
  useEffect(() => { if (view === "member-detail") setActiveKey("project-mgmt"); }, [view]);

  function toggleGroup(k: string) { setExpanded(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k]); }
  function handleNav(k: string) { setActiveKey(k); if (k === "devices") onNavigate("devices"); else if (k === "project-mgmt") onNavigate("project-mgmt"); }

  function renderItem(item: { icon: React.ElementType; label: string; key: string }, indent = false) {
    const Icon = item.icon; const isActive = item.key === activeKey;
    return <button key={item.key} onClick={() => handleNav(item.key)} title={collapsed ? item.label : undefined}
      className={`w-full flex items-center py-3 text-[16px] transition-colors text-left ${collapsed ? "justify-center px-0" : indent ? "pl-10 pr-5 gap-3" : "px-5 gap-3"} ${isActive ? "bg-[#e6f4ff] text-[#1677ff] font-medium border-r-[3px] border-[#1677ff]" : "text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"}`}>
      <Icon className="w-5 h-5 flex-shrink-0" />{!collapsed && item.label}</button>;
  }

  const activeNav = view === "system" ? "系统管理" : "物联网";

  return <div className="h-screen flex flex-col overflow-hidden">
    <header className="h-14 bg-white border-b border-[#f0f0f0] flex items-stretch flex-shrink-0 z-10 shadow-sm">
      <div className={`${collapsed ? "w-[72px]" : "w-[240px]"} flex items-center gap-3 px-5 flex-shrink-0 border-r border-[#f0f0f0] transition-all`}>
        <div className="w-8 h-8 bg-[#1677ff] rounded-lg flex items-center justify-center flex-shrink-0"><Radio className="w-4.5 h-4.5 text-white" /></div>
        {!collapsed && <span className="text-[18px] font-bold text-[#1677ff] truncate">星纵物联AIOT平台</span>}
      </div>
      <nav className="flex items-stretch flex-1 px-2">
        {(["物联网","系统管理","人工智能"] as const).map(item => <button key={item}
          onClick={() => { if (item === "系统管理") onNavigate("system"); else if (item === "物联网") onNavigate("devices"); }}
          className={`h-full px-5 text-[16px] font-medium border-b-2 transition-colors ${item === activeNav ? "text-[#1677ff] border-[#1677ff]" : "text-[#595959] border-transparent hover:text-[#1677ff]"}`}>{item}</button>)}
      </nav>
      <HeaderRight onLogout={onLogout} />
    </header>
    <div className="flex flex-1 overflow-hidden">
      <aside className={`${collapsed ? "w-[72px]" : "w-[240px]"} bg-white flex flex-col flex-shrink-0 border-r border-[#f0f0f0] overflow-visible transition-all duration-200`}>
        <div ref={pr} className="relative border-b border-[#f0f0f0]">
          <button onClick={() => !collapsed && setShowSwitcher(v => !v)} title={collapsed ? project.name : undefined}
            className={`w-full py-3.5 flex items-center hover:bg-[#f5f5f5] transition-colors text-left ${collapsed ? "justify-center px-0" : "px-5 gap-3"}`}>
            <div className="w-9 h-9 rounded-lg bg-[#1677ff] flex items-center justify-center flex-shrink-0"><Folder className="w-4.5 h-4.5 text-white" /></div>
            {!collapsed && <><div className="min-w-0 flex-1"><div className="text-[16px] font-semibold text-[#262626] truncate">{project.name}</div><div className="text-[12px] text-[#8c8c8c] font-mono truncate">{project.key}</div></div>
            <ChevronDown className={`w-4 h-4 text-[#8c8c8c] flex-shrink-0 transition-transform ${showSwitcher ? "rotate-180" : ""}`} /></>}
          </button>
          {showSwitcher && !collapsed && <div className="absolute left-0 right-0 top-full bg-white border border-[#f0f0f0] shadow-lg z-50 rounded-b-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#f5f5f5]"><div className="text-[13px] text-[#8c8c8c] font-medium uppercase tracking-wide">切换项目</div></div>
            <div className="max-h-[280px] overflow-y-auto py-1.5">
              {allProjects.map(p => <button key={p.id} onClick={() => { onSwitchProject(p); setShowSwitcher(false); }}
                className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors hover:bg-[#f5f5f5] ${p.id === project.id ? "bg-[#e6f4ff]" : ""}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${p.id === project.id ? "bg-[#1677ff]" : "bg-[#f0f0f0]"}`}>
                  <Folder className={`w-4 h-4 ${p.id === project.id ? "text-white" : "text-[#8c8c8c]"}`} /></div>
                <div className="min-w-0 flex-1"><div className={`text-[16px] truncate font-medium ${p.id === project.id ? "text-[#1677ff]" : "text-[#262626]"}`}>{p.name}</div>
                <div className="text-[12px] text-[#8c8c8c] font-mono truncate">{p.key}</div></div>
                {p.id === project.id && <Check className="w-4 h-4 text-[#1677ff] flex-shrink-0" />}
              </button>)}
            </div>
            <div className="border-t border-[#f5f5f5] p-2.5"><button onClick={() => { onNavigate("projects"); setShowSwitcher(false); }}
              className="w-full flex items-center justify-center gap-2 py-2 text-[14px] text-[#1677ff] hover:bg-[#e6f4ff] rounded transition-colors"><ArrowUpRight className="w-4 h-4" />所有项目</button></div>
          </div>}
        </div>
        <nav className="flex-1 py-1.5 overflow-y-auto">
          {DEVICE_SIDEBAR.map(entry => {
            if (entry.type === "item") return renderItem(entry);
            const g = entry as Extract<SidebarEntry, { type: "group" }>;
            const Icon = g.icon; const isExp = expanded.includes(g.key); const isActive = g.children.some(c => c.key === activeKey);
            if (collapsed) return <button key={g.key} title={g.label} onClick={() => toggleGroup(g.key)}
              className={`w-full flex items-center justify-center py-3 transition-colors ${isActive ? "text-[#1677ff]" : "text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"}`}><Icon className="w-5 h-5" /></button>;
            return <div key={g.key}><button onClick={() => toggleGroup(g.key)}
              className={`w-full flex items-center gap-3 px-5 py-3 text-[16px] transition-colors ${isActive ? "text-[#1677ff]" : "text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"}`}><Icon className="w-5 h-5 flex-shrink-0" /><span className="flex-1 text-left">{g.label}</span>{isExp ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}</button>
              {isExp && g.children.map(c => renderItem(c, true))}</div>;
          })}
        </nav>
        <div className="border-t border-[#f0f0f0]"><button onClick={() => setCollapsed(v => !v)} title={collapsed ? "展开菜单" : "收起菜单"}
          className={`w-full flex items-center py-3.5 text-[#8c8c8c] hover:bg-[#f5f5f5] hover:text-[#595959] transition-colors ${collapsed ? "justify-center px-0" : "px-5 gap-3"}`}>{collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5 flex-shrink-0" />}</button></div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-[#f0f2f5]">{children}</main>
    </div>
  </div>;
}

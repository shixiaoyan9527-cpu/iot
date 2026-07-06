import { useState, useEffect, useRef } from "react";
import {
  Home, Database, Activity, AlertTriangle, GitBranch, Radio,
  Bell, User, Copy, Pencil, Plus, Upload, Download, Search,
  RotateCcw, Trash2, ChevronDown, ChevronRight, Settings,
  Check, Shield, Key, LayoutGrid, List, ArrowUpRight,
  Sun, Globe, FileText, Store, Folder, Mail, Bot,
  LogOut, UserCircle, BookOpen, SlidersHorizontal, Smartphone, QrCode,
  Users, Lock, Layout, HardDrive, MessageSquare, ScrollText, Image, Save, ToggleLeft,
  PanelLeftClose, PanelLeftOpen,
} from "lucide-react";
// No Radix UI Dialog or Tabs — plain implementations to avoid forwardRef issues in Figma Make

// ─── Plain Modal (no Radix, no forwardRef) ───────────────────────────────────
function Modal({ open, onClose, title, maxWidth = 460, children }: {
  open: boolean; onClose: () => void; title?: string; maxWidth?: number; children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl overflow-hidden mx-4" style={{ width: "100%", maxWidth }}>
        {title && (
          <div className="px-6 py-4 border-b border-[#f0f0f0] flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-[#262626]">{title}</h3>
            <button onClick={onClose} className="text-[#8c8c8c] hover:text-[#262626] transition-colors w-6 h-6 flex items-center justify-center rounded">
              <span className="text-[18px] leading-none">×</span>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// ─── Plain TabBar (no Radix, no forwardRef) ───────────────────────────────────
function TabBar({ tabs, active, onChange }: {
  tabs: { value: string; label: string }[];
  active: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex">
      {tabs.map(tab => (
        <button key={tab.value} onClick={() => onChange(tab.value)}
          className={`px-5 py-3.5 text-[13px] font-medium transition-colors border-0 outline-none ${
            active === tab.value
              ? "text-[#1677ff] shadow-[inset_0_-3px_0_0_#1677ff]"
              : "text-[#595959] hover:text-[#1677ff]"
          }`}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

type View = "login" | "projects" | "devices" | "project-mgmt" | "member-detail" | "system";

interface Project {
  id: string;
  name: string;
  description: string;
  key: string;
  deviceCount: number;
  memberCount: number;
  onlineCount: number;
  createdAt: string;
  updatedAt: string;
  owned: boolean;
}

interface Device {
  id: string;
  name: string;
  status: "online" | "offline" | "alert";
  type: string;
  product: string;
  lastOnline: string;
}

interface Member {
  id: string;
  nickname: string;
  account: string;
  email: string;
  phone: string;
  deviceCount: number;
  lastAccess: string;
  editable: boolean;
}

const INITIAL_PROJECTS: Project[] = [
  {
    id: "1", name: "别墅智控", description: "别墅全屋智能设备监控与自动化控制系统", key: "PR_tCQmULaA3Z",
    deviceCount: 36, memberCount: 2, onlineCount: 34,
    createdAt: "2024-03-15 09:30:00", updatedAt: "2025-06-20 14:22:00", owned: true,
  },
  {
    id: "2", name: "F31智能管理", description: "F31型工业设备远程监控与数据采集平台", key: "PR_XReLo5xjpE",
    deviceCount: 455, memberCount: 13, onlineCount: 421,
    createdAt: "2024-05-08 11:00:00", updatedAt: "2025-06-18 09:10:00", owned: true,
  },
  {
    id: "3", name: "星纵C09智能管理", description: "C09系列设备集中管理与运维监控平台", key: "PR_oySHqYrHUE",
    deviceCount: 389, memberCount: 5, onlineCount: 362,
    createdAt: "2024-07-22 08:45:00", updatedAt: "2025-06-22 16:55:00", owned: true,
  },
  {
    id: "4", name: "分体空调控制器测试", description: "分体式空调控制器测试与验证环境", key: "PR_RLPIqYCZca",
    deviceCount: 0, memberCount: 3, onlineCount: 0,
    createdAt: "2025-01-10 14:00:00", updatedAt: "2025-06-15 10:30:00", owned: false,
  },
  {
    id: "5", name: "福海粮油", description: "粮油仓储温湿度监控及库存管理系统", key: "PR_MEoVGRqRE4",
    deviceCount: 17, memberCount: 4, onlineCount: 15,
    createdAt: "2025-02-20 09:00:00", updatedAt: "2025-06-21 11:45:00", owned: false,
  },
];

const MOCK_DEVICES: Device[] = [
  { id: "d1", name: "温度传感器-01", status: "online", type: "传感器", product: "TMP-3000", lastOnline: "2025-06-22 16:30:00" },
  { id: "d2", name: "振动检测仪-03", status: "online", type: "检测仪", product: "VIB-200X", lastOnline: "2025-06-22 16:28:00" },
  { id: "d3", name: "压力表-07", status: "offline", type: "传感器", product: "PRS-100", lastOnline: "2025-06-21 08:14:00" },
  { id: "d4", name: "电能表-12", status: "alert", type: "计量仪", product: "ELM-500", lastOnline: "2025-06-22 15:00:00" },
  { id: "d5", name: "流量计-02", status: "online", type: "传感器", product: "FLW-80A", lastOnline: "2025-06-22 16:31:00" },
  { id: "d6", name: "CO2检测仪-05", status: "online", type: "检测仪", product: "CO2-X1", lastOnline: "2025-06-22 16:25:00" },
  { id: "d7", name: "烟雾报警器-11", status: "offline", type: "报警器", product: "SMK-V2", lastOnline: "2025-06-20 22:10:00" },
  { id: "d8", name: "门禁控制器-04", status: "online", type: "控制器", product: "ACC-100", lastOnline: "2025-06-22 16:29:00" },
  { id: "d9", name: "摄像头-09", status: "online", type: "视频", product: "CAM-4K", lastOnline: "2025-06-22 16:32:00" },
  { id: "d10", name: "水位传感器-06", status: "alert", type: "传感器", product: "WLV-50", lastOnline: "2025-06-22 14:55:00" },
  { id: "d11", name: "湿度计-08", status: "online", type: "传感器", product: "HUM-30", lastOnline: "2025-06-22 16:27:00" },
  { id: "d12", name: "智能网关-01", status: "online", type: "网关", product: "GW-Pro", lastOnline: "2025-06-22 16:33:00" },
];

const MOCK_MEMBERS: Member[] = [
  { id: "m1", nickname: "张工", account: "zhang.gong", email: "zhang.gong@iotplatform.com", phone: "138****1234", deviceCount: 45, lastAccess: "2025-06-22 16:10:00", editable: true },
  { id: "m2", nickname: "李明", account: "li.ming", email: "li.ming@iotplatform.com", phone: "139****5678", deviceCount: 32, lastAccess: "2025-06-22 15:30:00", editable: true },
  { id: "m3", nickname: "王工程师", account: "wang.engineer", email: "wang.eng@iotplatform.com", phone: "137****9012", deviceCount: 28, lastAccess: "2025-06-21 09:00:00", editable: true },
  { id: "m4", nickname: "陈运维", account: "chen.ops", email: "chen.ops@iotplatform.com", phone: "135****3456", deviceCount: 15, lastAccess: "2025-06-20 14:45:00", editable: false },
  { id: "m5", nickname: "赵经理", account: "zhao.manager", email: "zhao.mgr@iotplatform.com", phone: "136****7890", deviceCount: 8, lastAccess: "2025-06-18 11:20:00", editable: false },
];

function genKey() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  return "PR_" + Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function useCurrentTime() {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString("zh-CN", { hour12: false }));
  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString("zh-CN", { hour12: false })), 1000);
    return () => clearInterval(t);
  }, []);
  return time;
}

// Close dropdown when clicking outside
function useClickOutside(ref: React.RefObject<HTMLElement | null>, cb: () => void) {
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) cb();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, cb]);
}

// ─── Shared Header Right Controls ────────────────────────────────────────────

type Lang = "zh" | "en";
const LANG_LABELS: Record<Lang, string> = { zh: "中文", en: "English" };

function HeaderRight({ onLogout }: { onLogout: () => void }) {
  const [lang, setLang] = useState<Lang>("zh");
  const [showLang, setShowLang] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  useClickOutside(langRef, () => setShowLang(false));
  useClickOutside(mobileRef, () => setShowMobile(false));
  useClickOutside(avatarRef, () => setShowAvatar(false));

  return (
    <div className="flex items-center gap-4 px-4">
      <button className="text-[#595959] hover:text-[#1677ff] transition-colors"><Bell className="w-4 h-4" /></button>

      {/* Mobile / Mini-program */}
      <div ref={mobileRef} className="relative">
        <button onClick={() => { setShowMobile(v => !v); setShowLang(false); setShowAvatar(false); }}
          className="flex items-center gap-1 text-[13px] text-[#595959] hover:text-[#1677ff] transition-colors">
          <Smartphone className="w-3.5 h-3.5" />
          <span>移动端</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${showMobile ? "rotate-180" : ""}`} />
        </button>
        {showMobile && (
          <div className="absolute right-0 top-full mt-1.5 bg-white border border-[#f0f0f0] rounded-lg shadow-lg p-4 z-50 w-[160px]">
            <div className="text-[12px] text-[#8c8c8c] text-center mb-3">扫码下载 App</div>
            {/* QR code placeholder */}
            <div className="w-[120px] h-[120px] mx-auto bg-[#f5f5f5] rounded flex items-center justify-center border border-[#f0f0f0]">
              <div className="grid grid-cols-5 gap-0.5 p-2 w-full h-full">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div key={i} className={`rounded-sm ${[0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24,7,12,17,6,8,11,13,16,18][i] % 3 === 0 ? "bg-[#262626]" : "bg-transparent"}`} />
                ))}
              </div>
            </div>
            <div className="text-[11px] text-[#8c8c8c] text-center mt-2">微信小程序</div>
          </div>
        )}
      </div>

      {/* Language switcher */}
      <div ref={langRef} className="relative">
        <button onClick={() => { setShowLang(v => !v); setShowMobile(false); setShowAvatar(false); }}
          className="flex items-center gap-1 text-[13px] text-[#595959] hover:text-[#1677ff] transition-colors">
          <Globe className="w-3.5 h-3.5" />
          <span>{LANG_LABELS[lang]}</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${showLang ? "rotate-180" : ""}`} />
        </button>
        {showLang && (
          <div className="absolute right-0 top-full mt-1.5 w-[110px] bg-white border border-[#f0f0f0] rounded-lg shadow-lg py-1 z-50">
            {(["zh", "en"] as Lang[]).map(l => (
              <button key={l} onClick={() => { setLang(l); setShowLang(false); }}
                className={`w-full flex items-center justify-between px-4 py-2 text-[13px] transition-colors ${
                  lang === l ? "text-[#1677ff] bg-[#e6f4ff]" : "text-[#595959] hover:bg-[#f5f5f5]"
                }`}>
                {LANG_LABELS[l]}
                {lang === l && <Check className="w-3 h-3" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Avatar / user menu */}
      <div ref={avatarRef} className="relative">
        <button onClick={() => { setShowAvatar(v => !v); setShowLang(false); setShowMobile(false); }}
          className="flex items-center gap-1.5 text-[#595959] hover:text-[#262626] transition-colors">
          <div className="w-7 h-7 rounded-full bg-[#1677ff] flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[13px]">游客</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${showAvatar ? "rotate-180" : ""}`} />
        </button>
        {showAvatar && (
          <div className="absolute right-0 top-full mt-1.5 w-[160px] bg-white border border-[#f0f0f0] rounded-lg shadow-lg py-1 z-50">
            <div className="px-4 py-2.5 border-b border-[#f5f5f5]">
              <div className="text-[13px] font-medium text-[#262626]">游客</div>
              <div className="text-[11px] text-[#8c8c8c] truncate">233233@example.com</div>
            </div>
            {[
              { icon: UserCircle, label: "个人中心" },
              { icon: BookOpen, label: "文档中心" },
            ].map(item => (
              <button key={item.label} onClick={() => setShowAvatar(false)}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626] transition-colors">
                <item.icon className="w-3.5 h-3.5 text-[#8c8c8c]" />
                {item.label}
              </button>
            ))}
            <div className="border-t border-[#f5f5f5] mt-1 pt-1">
              <button onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#ff4d4f] hover:bg-[#fff2f0] transition-colors">
                <LogOut className="w-3.5 h-3.5" />
                退出登录
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Device["status"] }) {
  const configs = {
    online: { label: "在线", dot: "bg-[#52c41a]", cls: "bg-[#f6ffed] text-[#52c41a] border-[#b7eb8f]" },
    offline: { label: "离线", dot: "bg-[#d9d9d9]", cls: "bg-[#fafafa] text-[#8c8c8c] border-[#d9d9d9]" },
    alert: { label: "告警", dot: "bg-[#ff4d4f]", cls: "bg-[#fff2f0] text-[#ff4d4f] border-[#ffccc7]" },
  };
  const { label, dot, cls } = configs[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

function Breadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <div className="flex items-center gap-1.5 text-[13px] text-[#8c8c8c] mb-4">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="w-3 h-3 flex-shrink-0" />}
          {item.onClick
            ? <button onClick={item.onClick} className="hover:text-[#1677ff] transition-colors">{item.label}</button>
            : <span className={i === items.length - 1 ? "text-[#262626]" : ""}>{item.label}</span>}
        </span>
      ))}
    </div>
  );
}

// ─── Create Project Modal ─────────────────────────────────────────────────────

function CreateProjectModal({ open, onClose, onSubmit }: {
  open: boolean; onClose: () => void; onSubmit: (name: string, desc: string) => void;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  function handle() { if (!name.trim()) return; onSubmit(name.trim(), desc.trim()); setName(""); setDesc(""); }
  return (
    <Modal open={open} onClose={onClose} title="创建项目" maxWidth={460}>
      <div className="px-6 py-5 space-y-4">
        <div>
          <label className="block text-[13px] text-[#595959] mb-1.5 font-medium">项目名称 <span className="text-[#ff4d4f]">*</span></label>
          <input autoFocus type="text" value={name} onChange={e => setName(e.target.value)} placeholder="请输入项目名称"
            className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#1677ff] bg-white" />
        </div>
        <div>
          <label className="block text-[13px] text-[#595959] mb-1.5 font-medium">项目描述</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="请输入项目描述（选填）" rows={3}
            className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#1677ff] bg-white resize-none" />
        </div>
        <p className="text-[12px] text-[#8c8c8c]">创建后将自动生成唯一的项目 Key</p>
      </div>
      <div className="px-6 py-4 border-t border-[#f0f0f0] flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
        <button onClick={handle} disabled={!name.trim()} className="px-4 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] disabled:bg-[#bae0ff] text-white rounded text-[13px] font-medium transition-colors">创建</button>
      </div>
    </Modal>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("password");
  return (
    <div className="min-h-screen bg-[#f0f2f5] flex items-center justify-center">
      <div className="bg-white rounded-lg shadow border border-[#f0f0f0] w-[380px] p-8">
        <div className="flex items-center gap-2.5 mb-8 justify-center">
          <div className="w-9 h-9 bg-[#1677ff] rounded-lg flex items-center justify-center">
            <Radio className="w-5 h-5 text-white" />
          </div>
          <span className="text-[20px] font-bold text-[#1677ff] tracking-wide">星纵物联AIOT平台</span>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] text-[#595959] mb-1.5 font-medium">账号</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#1677ff] focus:ring-1 focus:ring-[#1677ff] bg-white" />
          </div>
          <div>
            <label className="block text-[13px] text-[#595959] mb-1.5 font-medium">密码</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && onLogin()}
              className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#1677ff] focus:ring-1 focus:ring-[#1677ff] bg-white" />
          </div>
          <button onClick={onLogin} className="w-full bg-[#1677ff] hover:bg-[#4096ff] text-white rounded py-2 text-sm font-medium transition-colors mt-2">
            登 录
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Projects Page ────────────────────────────────────────────────────────────

function ProjectCard({ project, onEnter }: {
  project: Project; onEnter: () => void;
}) {
  return (
    <div onClick={onEnter} className="bg-white border border-[#e8e8e8] rounded-lg p-5 cursor-pointer hover:shadow-md hover:border-[#91caff] transition-all group">
      <div className="flex items-start justify-between mb-4">
        <span className="text-[15px] font-semibold text-[#262626] group-hover:text-[#1677ff] transition-colors leading-tight">{project.name}</span>
        <span className="text-[12px] text-[#bfbfbf] font-mono ml-2 flex-shrink-0">{project.key}</span>
      </div>
      <div className="flex items-center mb-4">
        <div className="flex-1 text-center border-r border-[#f0f0f0]">
          <div className="text-[28px] font-semibold text-[#262626] leading-none mb-1">{project.deviceCount}</div>
          <div className="text-[12px] text-[#8c8c8c]">设备</div>
        </div>
        <div className="flex-1 text-center">
          <div className="text-[28px] font-semibold text-[#262626] leading-none mb-1">{project.memberCount}</div>
          <div className="text-[12px] text-[#8c8c8c]">成员</div>
        </div>
      </div>
      <div className="pt-3 border-t border-[#f5f5f5] opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={e => { e.stopPropagation(); onEnter(); }}
          className="w-full py-1.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[12px] font-medium transition-colors">
          进入项目
        </button>
      </div>
    </div>
  );
}

function ProjectsPage({ projects, onEnter, onManage, onCreate, onLogout }: {
  projects: Project[]; onEnter: (p: Project) => void; onManage: (p: Project) => void;
  onCreate: (name: string, desc: string) => void; onLogout: () => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const time = useCurrentTime();
  const owned = projects.filter(p => p.owned);
  const joined = projects.filter(p => !p.owned);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="h-[52px] bg-white border-b border-[#f0f0f0] flex items-center px-6 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-2 flex-1">
          <div className="w-8 h-8 bg-[#1677ff] rounded-lg flex items-center justify-center">
            <Radio className="w-4 h-4 text-white" />
          </div>
          <span className="text-[16px] font-bold text-[#1677ff] tracking-wide">星纵物联AIOT平台</span>
        </div>
        <HeaderRight onLogout={onLogout} />
      </header>

      <main className="flex-1 px-8 py-8 max-w-[1400px] w-full mx-auto">
        {/* My created projects */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[18px] font-semibold text-[#262626]">我创建的项目</h2>
            <button className="text-[13px] text-[#8c8c8c] border border-[#e8e8e8] rounded px-3 py-1 hover:border-[#d9d9d9] hover:text-[#595959] bg-white transition-colors">排序</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div onClick={() => setShowModal(true)}
              className="bg-white border border-[#e8e8e8] border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#1677ff] hover:bg-[#fafeff] transition-all min-h-[148px] gap-2">
              <div className="w-10 h-10 rounded-full border-2 border-dashed border-[#91caff] flex items-center justify-center">
                <Plus className="w-5 h-5 text-[#1677ff]" />
              </div>
              <span className="text-[13px] text-[#1677ff]">点击此处创建项目</span>
            </div>
            {owned.map(p => (
              <ProjectCard key={p.id} project={p} onEnter={() => onEnter(p)} />
            ))}
          </div>
        </div>
        {joined.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[18px] font-semibold text-[#262626]">我加入的项目</h2>
              <button className="text-[13px] text-[#8c8c8c] border border-[#e8e8e8] rounded px-3 py-1 hover:border-[#d9d9d9] hover:text-[#595959] bg-white transition-colors">排序</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {joined.map(p => (
                <ProjectCard key={p.id} project={p} onEnter={() => onEnter(p)} />
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="px-8 py-4 flex justify-end">
        <button className="w-10 h-10 rounded-full bg-[#1677ff] flex items-center justify-center shadow-lg hover:bg-[#4096ff] transition-colors">
          <Bot className="w-5 h-5 text-white" />
        </button>
      </footer>

      <CreateProjectModal open={showModal} onClose={() => setShowModal(false)}
        onSubmit={(name, desc) => { onCreate(name, desc); setShowModal(false); }} />
    </div>
  );
}

// ─── Project App Shell (with sidebar) ────────────────────────────────────────

type SidebarEntry =
  | { type: "item"; icon: React.ElementType; label: string; key: string }
  | { type: "group"; icon: React.ElementType; label: string; key: string; children: { icon: React.ElementType; label: string; key: string }[] };

const DEVICE_SIDEBAR: SidebarEntry[] = [
  { type: "item", icon: Home, label: "首页", key: "home" },
  {
    type: "group", icon: Database, label: "设备管理", key: "device-mgmt",
    children: [
      { icon: Database, label: "设备列表", key: "devices" },
      { icon: Folder, label: "产品管理", key: "products" },
      { icon: Store, label: "设备分组", key: "groups" },
    ],
  },
  {
    type: "group", icon: Activity, label: "运维管理", key: "ops",
    children: [
      { icon: Activity, label: "运维概览", key: "ops-overview" },
      { icon: Settings, label: "远程配置", key: "remote-config" },
      { icon: Download, label: "固件升级", key: "firmware" },
    ],
  },
  {
    type: "group", icon: AlertTriangle, label: "告警中心", key: "alerts",
    children: [
      { icon: AlertTriangle, label: "告警记录", key: "alert-records" },
      { icon: Bell, label: "通知配置", key: "notify-config" },
    ],
  },
  { type: "item", icon: ArrowUpRight, label: "北向输出", key: "northbound" },
  {
    type: "group", icon: GitBranch, label: "规则引擎", key: "rules",
    children: [
      { icon: GitBranch, label: "场景联动", key: "scenes" },
      { icon: Settings, label: "数据流转", key: "data-flow" },
    ],
  },
  { type: "item", icon: Radio, label: "数据采集", key: "data" },
  { type: "item", icon: SlidersHorizontal, label: "项目设置", key: "project-mgmt" },
];

function ProjectShell({ view, project, allProjects, onNavigate, onSwitchProject, onLogout, children }: {
  view: View;
  project: Project;
  allProjects: Project[];
  onNavigate: (v: View) => void;
  onSwitchProject: (p: Project) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [activeKey, setActiveKey] = useState(view === "project-mgmt" ? "project-mgmt" : "devices");
  const [expanded, setExpanded] = useState<string[]>(["device-mgmt"]);
  const [showProjectSwitcher, setShowProjectSwitcher] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const projectRef = useRef<HTMLDivElement>(null);

  useClickOutside(projectRef, () => setShowProjectSwitcher(false));

  useEffect(() => {
    if (view === "project-mgmt") setActiveKey("project-mgmt");
    else if (view === "devices") setActiveKey("devices");
  }, [view]);

  function toggleGroup(key: string) {
    setExpanded(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key]);
  }

  function handleItemClick(key: string) {
    setActiveKey(key);
    if (key === "devices") onNavigate("devices");
    else if (key === "project-mgmt") onNavigate("project-mgmt");
  }

  function renderItem(item: { icon: React.ElementType; label: string; key: string }, indent = false) {
    const Icon = item.icon;
    const isActive = item.key === activeKey;
    return (
      <button key={item.key} onClick={() => handleItemClick(item.key)} title={collapsed ? item.label : undefined}
        className={`w-full flex items-center py-2.5 text-[13px] transition-colors text-left ${
          collapsed ? "justify-center px-0" : indent ? "pl-9 pr-4 gap-2.5" : "px-4 gap-2.5"
        } ${isActive ? "bg-[#e6f4ff] text-[#1677ff] font-medium border-r-[3px] border-[#1677ff]" : "text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"}`}>
        <Icon className="w-4 h-4 flex-shrink-0" />
        {!collapsed && item.label}
      </button>
    );
  }

  const activeNavItem = view === "system" ? "系统管理" : "物联网";
  // Sync activeKey for member-detail nav
  useEffect(() => { if (view === "member-detail") setActiveKey("project-mgmt"); }, [view]);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header with underline-style nav */}
      <header className="h-[52px] bg-white border-b border-[#f0f0f0] flex items-stretch flex-shrink-0 z-10 shadow-sm">
        <div className={`${collapsed ? "w-[64px]" : "w-[220px]"} flex items-center gap-2 px-4 flex-shrink-0 border-r border-[#f0f0f0] transition-all`}>
          <div className="w-7 h-7 bg-[#1677ff] rounded-lg flex items-center justify-center flex-shrink-0">
            <Radio className="w-4 h-4 text-white" />
          </div>
          {!collapsed && <span className="text-[15px] font-bold text-[#1677ff] truncate">星纵物联AIOT平台</span>}
        </div>
        {/* Underline nav tabs */}
        <nav className="flex items-stretch flex-1 px-1">
          {(["物联网", "系统管理", "人工智能"] as const).map(item => {
            const isActive = item === activeNavItem;
            return (
              <button key={item}
                onClick={() => { if (item === "系统管理") onNavigate("system"); else if (item === "物联网") onNavigate("devices"); }}
                className={`h-full px-4 text-[13px] font-medium border-b-2 transition-colors relative ${
                  isActive ? "text-[#1677ff] border-[#1677ff]" : "text-[#595959] border-transparent hover:text-[#1677ff]"
                }`}>
                {item}
              </button>
            );
          })}
        </nav>
        <HeaderRight onLogout={onLogout} />
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`${collapsed ? "w-[64px]" : "w-[220px]"} bg-white flex flex-col flex-shrink-0 border-r border-[#f0f0f0] overflow-visible transition-all duration-200`}>
          {/* Project switcher */}
          <div ref={projectRef} className="relative border-b border-[#f0f0f0]">
            <button onClick={() => !collapsed && setShowProjectSwitcher(v => !v)}
              title={collapsed ? project.name : undefined}
              className={`w-full py-3 flex items-center hover:bg-[#f5f5f5] transition-colors text-left ${collapsed ? "justify-center px-0" : "px-4 gap-2.5"}`}>
              <div className="w-8 h-8 rounded-lg bg-[#1677ff] flex items-center justify-center flex-shrink-0">
                <Folder className="w-4 h-4 text-white" />
              </div>
              {!collapsed && <>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-[#262626] truncate">{project.name}</div>
                  <div className="text-[10px] text-[#8c8c8c] font-mono truncate">{project.key}</div>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-[#8c8c8c] flex-shrink-0 transition-transform ${showProjectSwitcher ? "rotate-180" : ""}`} />
              </>}
            </button>

            {showProjectSwitcher && !collapsed && (
              <div className="absolute left-0 right-0 top-full bg-white border border-[#f0f0f0] shadow-lg z-50 rounded-b-lg overflow-hidden">
                <div className="px-3 py-2 border-b border-[#f5f5f5]">
                  <div className="text-[11px] text-[#8c8c8c] font-medium uppercase tracking-wide">切换项目</div>
                </div>
                <div className="max-h-[260px] overflow-y-auto py-1">
                  {allProjects.map(p => (
                    <button key={p.id} onClick={() => { onSwitchProject(p); setShowProjectSwitcher(false); }}
                      className={`w-full px-3 py-2.5 flex items-center gap-2.5 text-left transition-colors hover:bg-[#f5f5f5] ${p.id === project.id ? "bg-[#e6f4ff]" : ""}`}>
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${p.id === project.id ? "bg-[#1677ff]" : "bg-[#f0f0f0]"}`}>
                        <Folder className={`w-3.5 h-3.5 ${p.id === project.id ? "text-white" : "text-[#8c8c8c]"}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`text-[13px] truncate font-medium ${p.id === project.id ? "text-[#1677ff]" : "text-[#262626]"}`}>{p.name}</div>
                        <div className="text-[10px] text-[#8c8c8c] font-mono truncate">{p.key}</div>
                      </div>
                      {p.id === project.id && <Check className="w-3.5 h-3.5 text-[#1677ff] flex-shrink-0" />}
                    </button>
                  ))}
                </div>
                <div className="border-t border-[#f5f5f5] p-2">
                  <button onClick={() => { onNavigate("projects"); setShowProjectSwitcher(false); }}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 text-[12px] text-[#1677ff] hover:bg-[#e6f4ff] rounded transition-colors">
                    <ArrowUpRight className="w-3.5 h-3.5" /> 所有项目
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Nav items */}
          <nav className="flex-1 py-1 overflow-y-auto">
            {DEVICE_SIDEBAR.map(entry => {
              if (entry.type === "item") {
                return renderItem(entry as { icon: React.ElementType; label: string; key: string });
              }
              const g = entry as Extract<SidebarEntry, { type: "group" }>;
              const Icon = g.icon;
              const isExp = expanded.includes(g.key);
              const isGroupActive = g.children.some(c => c.key === activeKey);
              if (collapsed) {
                return (
                  <button key={g.key} title={g.label} onClick={() => { toggleGroup(g.key); }}
                    className={`w-full flex items-center justify-center py-2.5 transition-colors ${isGroupActive ? "text-[#1677ff]" : "text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"}`}>
                    <Icon className="w-4 h-4" />
                  </button>
                );
              }
              return (
                <div key={g.key}>
                  <button onClick={() => toggleGroup(g.key)}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] transition-colors ${isGroupActive ? "text-[#1677ff]" : "text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"}`}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1 text-left">{g.label}</span>
                    {isExp ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                  {isExp && g.children.map(c => renderItem(c, true))}
                </div>
              );
            })}
          </nav>

          {/* Collapse toggle — replaces user info */}
          <div className="border-t border-[#f0f0f0]">
            <button onClick={() => setCollapsed(v => !v)} title={collapsed ? "展开菜单" : "收起菜单"}
              className={`w-full flex items-center py-3 text-[#8c8c8c] hover:bg-[#f5f5f5] hover:text-[#595959] transition-colors ${collapsed ? "justify-center px-0" : "px-4 gap-2.5"}`}>
              {collapsed
                ? <PanelLeftOpen className="w-4 h-4" />
                : <><PanelLeftClose className="w-4 h-4 flex-shrink-0" /></>}
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto bg-[#f0f2f5]">{children}</main>
      </div>
    </div>
  );
}

// ─── Devices Page ─────────────────────────────────────────────────────────────

function DevicesPage({ project, onBack }: { project: Project; onBack: () => void }) {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const filtered = MOCK_DEVICES.filter(d => d.name.includes(search));

  return (
    <div className="p-5">
      <Breadcrumb items={[{ label: "物联网" }, { label: "我的项目", onClick: onBack }, { label: project.name }, { label: "设备列表" }]} />

      <div className="grid grid-cols-4 gap-3 mb-3">
        {[
          { label: "设备总数", value: MOCK_DEVICES.length, color: "#1677ff", bg: "#e6f4ff" },
          { label: "在线设备", value: MOCK_DEVICES.filter(d => d.status === "online").length, color: "#52c41a", bg: "#f6ffed" },
          { label: "离线设备", value: MOCK_DEVICES.filter(d => d.status === "offline").length, color: "#8c8c8c", bg: "#fafafa" },
          { label: "告警设备", value: MOCK_DEVICES.filter(d => d.status === "alert").length, color: "#ff4d4f", bg: "#fff2f0" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded border border-[#f0f0f0] px-4 py-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
              <span className="text-[20px] font-bold" style={{ color: s.color }}>{s.value}</span>
            </div>
            <span className="text-[13px] text-[#8c8c8c]">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-t border border-[#f0f0f0] px-4 py-3 flex items-center gap-2 flex-wrap">
        <div className="flex items-center border border-[#d9d9d9] rounded overflow-hidden text-[13px]">
          <select className="px-3 py-1.5 bg-[#fafafa] border-r border-[#d9d9d9] text-[#595959] focus:outline-none">
            <option>设备名称</option><option>设备类型</option><option>设备状态</option>
          </select>
          <select className="px-3 py-1.5 bg-white border-r border-[#d9d9d9] text-[#595959] focus:outline-none">
            <option>包含</option><option>等于</option>
          </select>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="请输入关键词"
            className="px-3 py-1.5 w-[160px] focus:outline-none bg-white text-[13px]" />
        </div>
        <button className="px-3 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-1.5 bg-white transition-colors">
          <RotateCcw className="w-3.5 h-3.5" /> 重置
        </button>
        <button className="px-3 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium flex items-center gap-1.5 transition-colors">
          <Search className="w-3.5 h-3.5" /> 搜索
        </button>
        <span className="text-[13px] text-[#1677ff] hover:text-[#4096ff] flex items-center gap-1 cursor-pointer ml-1">
          更多筛选 <ChevronDown className="w-3.5 h-3.5" />
        </span>
      </div>

      <div className="bg-white rounded-b border border-t-0 border-[#f0f0f0]">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#f0f0f0]">
          {[{ icon: Plus, label: "新增" }, { icon: Upload, label: "导入" }, { icon: Download, label: "导出" }].map(b => (
            <button key={b.label} className="px-3 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-1.5 bg-white transition-colors">
              <b.icon className="w-3.5 h-3.5" /> {b.label}
            </button>
          ))}
          <div className="flex-1" />
          <div className="flex border border-[#d9d9d9] rounded overflow-hidden">
            <button onClick={() => setViewMode("list")} className={`p-1.5 transition-colors ${viewMode === "list" ? "bg-[#e6f4ff] text-[#1677ff]" : "bg-white text-[#8c8c8c] hover:bg-[#f5f5f5]"}`}>
              <List className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode("grid")} className={`p-1.5 border-l border-[#d9d9d9] transition-colors ${viewMode === "grid" ? "bg-[#e6f4ff] text-[#1677ff]" : "bg-white text-[#8c8c8c] hover:bg-[#f5f5f5]"}`}>
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
                {["设备名称", "设备状态", "设备类型", "所属产品", "最后上线时间", "操作"].map(col => (
                  <th key={col} className="px-4 py-3 text-left text-[12px] font-medium text-[#8c8c8c] whitespace-nowrap">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((device, i) => (
                <tr key={device.id} className={`hover:bg-[#fafafa] transition-colors ${i < filtered.length - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                  <td className="px-4 py-3 text-[13px] font-medium text-[#262626]">{device.name}</td>
                  <td className="px-4 py-3"><StatusBadge status={device.status} /></td>
                  <td className="px-4 py-3 text-[13px] text-[#595959]">{device.type}</td>
                  <td className="px-4 py-3 text-[13px] text-[#595959]">{device.product}</td>
                  <td className="px-4 py-3 text-[13px] text-[#8c8c8c]">{device.lastOnline}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 text-[#bfbfbf]">
                      <button className="hover:text-[#1677ff] transition-colors" title="编辑"><Pencil className="w-3.5 h-3.5" /></button>
                      <button className="hover:text-[#1677ff] transition-colors" title="复制"><Copy className="w-3.5 h-3.5" /></button>
                      <button className="hover:text-[#1677ff] transition-colors" title="下发"><Download className="w-3.5 h-3.5" /></button>
                      <button className="hover:text-[#1677ff] transition-colors" title="配置"><Settings className="w-3.5 h-3.5" /></button>
                      <button className="hover:text-[#ff4d4f] transition-colors" title="删除"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#f0f0f0]">
          <span className="text-[13px] text-[#8c8c8c]">第 1 - {filtered.length} 条 / 共 {filtered.length} 条</span>
          <div className="flex items-center gap-2">
            <button className="w-7 h-7 border border-[#d9d9d9] rounded flex items-center justify-center text-[#8c8c8c] bg-white disabled:opacity-30" disabled>
              <ChevronRight className="w-3.5 h-3.5 rotate-180" />
            </button>
            <button className="w-7 h-7 border border-[#1677ff] bg-[#1677ff] text-white rounded flex items-center justify-center text-[13px] font-medium">1</button>
            <button className="w-7 h-7 border border-[#d9d9d9] rounded flex items-center justify-center text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <select className="border border-[#d9d9d9] rounded px-2 py-1 text-[13px] text-[#595959] focus:outline-none bg-white">
              <option>12 条/页</option><option>20 条/页</option><option>50 条/页</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Project Management Page ──────────────────────────────────────────────────

function ProjectMgmtPage({ project, onBack, onUpdate, onRemove, onMemberDetail }: {
  project: Project; onBack: () => void; onUpdate: (p: Partial<Project>) => void; onRemove?: () => void; onMemberDetail?: (m: Member) => void;
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [editName, setEditName] = useState(false);
  const [editDesc, setEditDesc] = useState(false);
  const [name, setName] = useState(project.name);
  const [desc, setDesc] = useState(project.description);
  const [copied, setCopied] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [licenseKey, setLicenseKey] = useState("");
  const [showRemove, setShowRemove] = useState(false);
  // Member detail
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [memberDetailTab, setMemberDetailTab] = useState<"devices" | "settings">("devices");
  // Transfer project
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferTarget, setTransferTarget] = useState("");

  function copyKey() {
    navigator.clipboard.writeText(project.key).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col h-full">
      {/* ── 顶部模块：面包屑 + 标题 + Tab 栏（白色背景，无卡片边框） ── */}
      <div className="bg-white border-b border-[#f0f0f0] px-6 pt-5 pb-0">
        {/* 面包屑 */}
        <div className="flex items-center gap-1.5 text-[13px] text-[#8c8c8c] mb-3">
          <span>物联网</span>
          <ChevronRight className="w-3 h-3 flex-shrink-0" />
          
          <ChevronRight className="w-3 h-3 flex-shrink-0" />
          
          <ChevronRight className="w-3 h-3 flex-shrink-0" />
          <span className="text-[#262626]">项目设置</span>
        </div>

        {/* 项目标题行 */}
        <div className="flex items-center gap-3 mb-4">
          <button onClick={onBack}
            className="border border-[#d9d9d9] rounded px-3 py-1 text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">
            返回
          </button>
          <h1 className="text-[18px] font-bold text-[#1a1a1a]">{project.name}</h1>
          <span className="text-[11px] font-mono text-[#8c8c8c] bg-[#f5f5f5] px-2 py-0.5 rounded">{project.key}</span>
        </div>

        {/* 元信息 */}
        <div className="text-[13px] text-[#8c8c8c] mb-3">
          设备数量：<span className="text-[#1677ff] font-medium">{project.deviceCount}</span>
          <span className="mx-3 text-[#f0f0f0]">|</span>
          成员数量：<span className="text-[#1677ff] font-medium">{project.memberCount}</span>
        </div>

        {/* Tab 栏 */}
        <div>
          <TabBar
            tabs={[{ value: "overview", label: "项目概览" }, { value: "members", label: "项目成员" }, { value: "auth", label: "授权" }]}
            active={activeTab}
            onChange={setActiveTab}
          />

        {/* ── 下方内容板块（灰色背景上的白色卡片，-mx-6 抵消父级 px-6） ── */}
        <div className="-mx-6 p-5 bg-[#f0f2f5]">
          <div className="bg-white rounded border border-[#f0f0f0]">

          {/* ── 项目概览 ── */}
          {activeTab === "overview" && <div className="p-6">
            <div className="max-w-[560px] divide-y divide-[#f5f5f5]">

              {/* 项目名称 */}
              <div className="flex items-center gap-4 py-3.5">
                <div className="w-[88px] text-[13px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">项目名称</div>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-[13px] text-[#595959]">{name}</span>
                  <button onClick={() => setEditName(true)} className="text-[#bfbfbf] hover:text-[#1677ff] transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 项目 Key */}
              <div className="flex items-center gap-4 py-3.5">
                <div className="w-[88px] text-[13px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">项目 Key</div>
                <div className="flex items-center gap-2 flex-1">
                  <span className="font-mono text-[13px] text-[#595959] bg-[#f5f5f5] px-2.5 py-1 rounded">{project.key}</span>
                  <button onClick={copyKey} className="text-[#bfbfbf] hover:text-[#1677ff] transition-colors">
                    {copied ? <Check className="w-3.5 h-3.5 text-[#52c41a]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  {copied && <span className="text-[11px] text-[#52c41a]">已复制</span>}
                </div>
              </div>

              {/* 项目描述 */}
              <div className="flex items-start gap-4 py-3.5">
                <div className="w-[88px] text-[13px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right pt-0.5">项目描述</div>
                <div className="flex items-start gap-2 flex-1">
                  <span className="text-[13px] text-[#595959] leading-relaxed flex-1">{desc || "暂无描述"}</span>
                  <button onClick={() => setEditDesc(true)} className="text-[#bfbfbf] hover:text-[#1677ff] transition-colors mt-0.5 flex-shrink-0">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 创建时间 */}
              <div className="flex items-center gap-4 py-3.5">
                <div className="w-[88px] text-[13px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">创建时间</div>
                <span className="text-[13px] text-[#595959]">{project.createdAt}</span>
              </div>

              {/* 修改时间 */}
              <div className="flex items-center gap-4 py-3.5">
                <div className="w-[88px] text-[13px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">修改时间</div>
                <span className="text-[13px] text-[#595959]">{project.updatedAt}</span>
              </div>
            </div>

            {/* 编辑项目名称 Dialog */}
            <Modal open={editName} onClose={() => { setName(project.name); setEditName(false); }} title="编辑项目名称" maxWidth={420}>
              <div className="px-6 py-5">
                <label className="block text-[13px] font-medium text-[#595959] mb-1.5">项目名称 <span className="text-[#ff4d4f]">*</span></label>
                <input autoFocus value={name} onChange={e => setName(e.target.value)}
                  className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white" />
              </div>
              <div className="px-6 py-4 border-t border-[#f0f0f0] flex justify-end gap-2">
                <button onClick={() => { setName(project.name); setEditName(false); }}
                  className="px-4 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
                <button onClick={() => { onUpdate({ name }); setEditName(false); }} disabled={!name.trim()}
                  className="px-4 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] disabled:bg-[#bae0ff] text-white rounded text-[13px] font-medium transition-colors">保存</button>
              </div>
            </Modal>

            <Modal open={editDesc} onClose={() => { setDesc(project.description); setEditDesc(false); }} title="编辑项目描述" maxWidth={460}>
              <div className="px-6 py-5">
                <label className="block text-[13px] font-medium text-[#595959] mb-1.5">项目描述</label>
                <textarea autoFocus value={desc} onChange={e => setDesc(e.target.value)} rows={4}
                  className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white resize-none" />
              </div>
              <div className="px-6 py-4 border-t border-[#f0f0f0] flex justify-end gap-2">
                <button onClick={() => { setDesc(project.description); setEditDesc(false); }}
                  className="px-4 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
                <button onClick={() => { onUpdate({ description: desc }); setEditDesc(false); }}
                  className="px-4 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium transition-colors">保存</button>
              </div>
            </Modal>

            {/* 移除项目 — 按钮在前，提示文字在后 */}
            <div className="max-w-[560px] mt-8 pt-6 border-t border-[#f5f5f5]">
              <div className="flex items-center gap-4">
                <button onClick={() => setShowRemove(true)}
                  className="px-4 py-1.5 border border-[#ff4d4f] text-[#ff4d4f] hover:bg-[#fff2f0] rounded text-[13px] font-medium transition-colors flex-shrink-0">
                  移除项目
                </button>
                <span className="text-[12px] text-[#8c8c8c]">移除后将无法访问该项目，此操作不可恢复</span>
              </div>
            </div>

            <Modal open={showRemove} onClose={() => setShowRemove(false)} title="确认移除项目" maxWidth={420}>
              <div className="px-6 py-5">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#fff2f0] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Trash2 className="w-4 h-4 text-[#ff4d4f]" />
                  </div>
                  <div>
                    <p className="text-[13px] text-[#262626] leading-relaxed mb-1">
                      您确定要移除项目 <span className="font-semibold">「{project.name}」</span> 吗？
                    </p>
                    <p className="text-[12px] text-[#8c8c8c] leading-relaxed">
                      移除后该项目将从列表中消失，所有相关配置将被清除。此操作不可撤销。
                    </p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-[#f0f0f0] flex justify-end gap-2">
                <button onClick={() => setShowRemove(false)} className="px-4 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] bg-white transition-colors">取消</button>
                <button onClick={() => { setShowRemove(false); onRemove?.(); }} className="px-4 py-1.5 bg-[#ff4d4f] hover:bg-[#ff7875] text-white rounded text-[13px] font-medium transition-colors">确认移除</button>
              </div>
            </Modal>
          </div>}

          {/* ── 项目成员 ── */}
          {activeTab === "members" && <div className="m-0">
            {selectedMember ? (
              /* ── 用户详情页 ── */
              <div>
                {/* 顶部：返回 + 标题 */}
                <div className="px-6 pt-5 pb-0 border-b border-[#f0f0f0]">
                  <div className="flex items-center gap-3 text-[13px] text-[#8c8c8c] mb-2">
                    <button onClick={() => { setSelectedMember(null); setMemberDetailTab("devices"); }}
                      className="flex items-center gap-1 hover:text-[#1677ff] transition-colors">
                      <ChevronRight className="w-3.5 h-3.5 rotate-180" /> 返回
                    </button>
                    <span className="text-[#d9d9d9]">|</span>
                    <span>用户详情</span>
                  </div>
                  <h2 className="text-[22px] font-bold text-[#1a1a1a] mb-1">{selectedMember.nickname}</h2>
                  <p className="text-[13px] text-[#8c8c8c] mb-3">用户ID: {Math.floor(Math.random() * 900) + 100}</p>
                  {/* 用户详情 tab 栏 */}
                  <div className="flex gap-0">
                    {(["devices", "settings"] as const).map(t => (
                      <button key={t} onClick={() => setMemberDetailTab(t)}
                        className={`px-4 py-2.5 text-[13px] font-medium transition-colors ${
                          memberDetailTab === t
                            ? "text-[#1677ff] shadow-[inset_0_-3px_0_0_#1677ff]"
                            : "text-[#595959] hover:text-[#1677ff]"
                        }`}>
                        {t === "devices" ? "关联设备" : "设置"}
                      </button>
                    ))}
                  </div>
                </div>

                {memberDetailTab === "devices" ? (
                  <div className="p-4">
                    {/* 操作按钮 */}
                    <div className="flex justify-end gap-2 mb-3">
                      <button className="px-3 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium flex items-center gap-1.5 transition-colors">
                        <Plus className="w-3.5 h-3.5" /> 添加关联设备
                      </button>
                      <button className="px-3 py-1.5 border border-[#ffccc7] text-[#ff4d4f] hover:bg-[#fff2f0] rounded text-[13px] flex items-center gap-1.5 transition-colors bg-white">
                        <Trash2 className="w-3.5 h-3.5" /> 移除关联设备
                      </button>
                      <button className="px-3 py-1.5 border border-[#d9d9d9] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] rounded text-[13px] flex items-center gap-1.5 transition-colors bg-white">
                        <RotateCcw className="w-3.5 h-3.5" /> 刷新
                      </button>
                    </div>
                    <div className="border border-[#f0f0f0] rounded overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
                            <th className="w-10 px-4 py-3"><input type="checkbox" className="w-3.5 h-3.5 accent-[#1677ff]" /></th>
                            {["设备名称", "设备类型", "设备活跃时间", "关联时间"].map(col => (
                              <th key={col} className="px-4 py-3 text-left text-[12px] font-medium text-[#8c8c8c] whitespace-nowrap">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {MOCK_DEVICES.slice(0, selectedMember.deviceCount || 6).map((d, i) => (
                            <tr key={d.id} className={`hover:bg-[#fafafa] ${i < Math.min(selectedMember.deviceCount, 6) - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                              <td className="px-4 py-3"><input type="checkbox" className="w-3.5 h-3.5 accent-[#1677ff]" /></td>
                              <td className="px-4 py-3">
                                <button className="text-[13px] text-[#1677ff] hover:text-[#4096ff] text-left">{d.name}</button>
                              </td>
                              <td className="px-4 py-3 text-[13px] text-[#595959]">{d.product}</td>
                              <td className="px-4 py-3 text-[13px] text-[#8c8c8c]">{d.lastOnline}</td>
                              <td className="px-4 py-3 text-[13px] text-[#8c8c8c]">{d.lastOnline}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* 分页 */}
                    <div className="flex items-center justify-center gap-3 mt-4 text-[13px] text-[#8c8c8c]">
                      <span>共 {selectedMember.deviceCount} 条</span>
                      <div className="flex items-center gap-1">
                        <select className="border border-[#d9d9d9] rounded px-2 py-1 text-[12px] text-[#595959] bg-white">
                          <option>10条/页</option>
                        </select>
                      </div>
                      <button className="w-7 h-7 border border-[#d9d9d9] rounded flex items-center justify-center bg-white disabled:opacity-30" disabled>
                        <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                      </button>
                      <button className="w-7 h-7 border border-[#1677ff] bg-[#1677ff] text-white rounded flex items-center justify-center text-[12px] font-medium">1</button>
                      <button className="w-7 h-7 border border-[#d9d9d9] rounded flex items-center justify-center bg-white disabled:opacity-30" disabled>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <span>前往</span>
                      <input type="number" defaultValue={1} className="w-10 border border-[#d9d9d9] rounded px-2 py-1 text-[12px] text-center bg-white" />
                      <span>页</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-6">
                    <div className="max-w-[400px] space-y-4">
                      <div>
                        <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">昵称</label>
                        <input defaultValue={selectedMember.nickname} className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white" />
                      </div>
                      <div>
                        <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">邮箱</label>
                        <input defaultValue={selectedMember.email} className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white" />
                      </div>
                      <div>
                        <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">手机号</label>
                        <input defaultValue={selectedMember.phone} className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white" />
                      </div>
                      <button className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium transition-colors">保存</button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ── 成员列表 ── */
              <>
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#f0f0f0]">
                  <span className="text-[13px] text-[#8c8c8c]">共 {MOCK_MEMBERS.length} 名成员</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setShowTransfer(true)}
                      className="px-3 py-1.5 border border-[#d9d9d9] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] rounded text-[13px] bg-white transition-colors">
                      移交项目
                    </button>
                    <button className="px-3 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium flex items-center gap-1.5 transition-colors">
                      <Plus className="w-3.5 h-3.5" /> 邀请成员
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
                        {["昵称", "账号", "邮箱", "手机号", "关联设备数", "最后访问时间", "操作"].map(col => (
                          <th key={col} className="px-4 py-3 text-left text-[12px] font-medium text-[#8c8c8c] whitespace-nowrap">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {MOCK_MEMBERS.map((m, i) => (
                        <tr key={m.id} className={`hover:bg-[#fafafa] ${i < MOCK_MEMBERS.length - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                          <td className="px-4 py-3 text-[13px] font-semibold text-[#1a1a1a]">{m.nickname}</td>
                          <td className="px-4 py-3 text-[13px] text-[#595959]">{m.account}</td>
                          <td className="px-4 py-3 text-[13px] text-[#595959]">{m.email}</td>
                          <td className="px-4 py-3 text-[13px] text-[#8c8c8c]">{m.phone}</td>
                          <td className="px-4 py-3">
                            <button onClick={() => onMemberDetail?.(m)}
                              className="text-[13px] text-[#1677ff] hover:text-[#4096ff] font-medium underline-offset-2 hover:underline transition-colors">
                              {m.deviceCount}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-[13px] text-[#8c8c8c]">{m.lastAccess}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {m.editable ? (
                                <button title="编辑" onClick={() => { setSelectedMember(m); setMemberDetailTab("settings"); }}
                                  className="text-[#1677ff] hover:text-[#4096ff] transition-colors">
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button title="暂无权限" className="text-[#d9d9d9] cursor-not-allowed">
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button title="移除" className="text-[#bfbfbf] hover:text-[#ff4d4f] transition-colors">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Modal open={showTransfer} onClose={() => { setShowTransfer(false); setTransferTarget(""); }} title="移交项目" maxWidth={460}>
                    <div className="px-6 py-5 space-y-4">
                      {/* 蓝色提示框 */}
                      <div className="bg-[#e6f4ff] border border-[#91caff] rounded px-4 py-3 flex items-start gap-2">
                        <span className="text-[#1677ff] text-[14px] flex-shrink-0 mt-0.5">ℹ</span>
                        <div>
                          <span className="text-[13px] font-semibold text-[#1677ff]">提示：</span>
                          <span className="text-[13px] text-[#1677ff]">转交后，您将成为管理员。</span>
                        </div>
                      </div>
                      {/* 被移交用户 */}
                      <div>
                        <label className="block text-[13px] text-[#595959] mb-1.5">被移交用户</label>
                        <div className="relative">
                          <select value={transferTarget} onChange={e => setTransferTarget(e.target.value)}
                            className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white appearance-none pr-8 text-[#bfbfbf]">
                            <option value="">请选择被移交成员</option>
                            {MOCK_MEMBERS.map(m => (
                              <option key={m.id} value={m.id}>{m.nickname}（{m.account}）</option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-[#8c8c8c] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </div>
                    <div className="px-6 py-4 border-t border-[#f0f0f0] flex justify-end gap-2">
                      <button onClick={() => { setShowTransfer(false); setTransferTarget(""); }}
                        className="px-4 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">
                        取消
                      </button>
                      <button onClick={() => { setShowTransfer(false); setTransferTarget(""); }} disabled={!transferTarget}
                        className="px-4 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] disabled:bg-[#bae0ff] text-white rounded text-[13px] font-medium transition-colors">
                        确定
                      </button>
                    </div>
                </Modal>
              </>
            )}
          </div>}

          {/* ── 授权 ── */}
          {activeTab === "auth" && <div className="p-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { icon: Database, label: "设备数量", value: `${project.deviceCount} 台`, iconColor: "#1677ff", iconBg: "#e6f4ff" },
                { icon: Settings, label: "有效期", value: "2026-12-31", iconColor: "#52c41a", iconBg: "#f6ffed" },
                { icon: Key, label: "项目 Key", value: project.key, iconColor: "#fa8c16", iconBg: "#fff7e6", mono: true },
                { icon: Shield, label: "服务器 ID", value: "SRV-CN-BJ-001", iconColor: "#722ed1", iconBg: "#f9f0ff", mono: true },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div key={i} className="border border-[#f0f0f0] rounded-lg p-4 bg-white">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: card.iconBg }}>
                        <Icon className="w-4 h-4" style={{ color: card.iconColor }} />
                      </div>
                      <span className="text-[12px] text-[#8c8c8c]">{card.label}</span>
                    </div>
                    <div className={`text-[14px] font-semibold text-[#1a1a1a] truncate ${(card as any).mono ? "font-mono text-[12px]" : ""}`}>{card.value}</div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowAuth(true)} className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium flex items-center gap-2 transition-colors">
              <Shield className="w-4 h-4" /> 更新授权
            </button>
            <Modal open={showAuth} onClose={() => setShowAuth(false)} title="更新授权" maxWidth={460}>
              <div className="px-6 py-5">
                <label className="block text-[13px] text-[#595959] mb-1.5 font-medium">授权码</label>
                <textarea value={licenseKey} onChange={e => setLicenseKey(e.target.value)} placeholder="请粘贴授权码" rows={5}
                  className="w-full border border-[#d9d9d9] rounded px-3 py-2 text-[13px] font-mono focus:outline-none focus:border-[#1677ff] bg-white resize-none" />
              </div>
              <div className="px-6 py-4 border-t border-[#f0f0f0] flex justify-end gap-2">
                <button onClick={() => setShowAuth(false)} className="px-4 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
                <button onClick={() => setShowAuth(false)} className="px-4 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium transition-colors">确认更新</button>
              </div>
            </Modal>
          </div>}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

// ─── System Management Shell + Page ──────────────────────────────────────────

const SYSTEM_SIDEBAR = [
  { icon: Settings, label: "基本配置", key: "basic" },
  { icon: Users, label: "用户管理", key: "users" },
  { icon: Lock, label: "角色管理", key: "roles" },
  { icon: Shield, label: "权限管理", key: "perms" },
  { icon: Layout, label: "布局管理", key: "layout" },
  { icon: HardDrive, label: "数据管理", key: "data" },
  { icon: MessageSquare, label: "消息管理", key: "message" },
  { icon: ScrollText, label: "日志管理", key: "logs" },
  { icon: Image, label: "文件管理", key: "files" },
];

function SystemPage({ onNavigate, onLogout }: { onNavigate: (v: View) => void; onLogout: () => void }) {
  const [activeKey, setActiveKey] = useState("basic");

  // Basic config form state
  const [sysName, setSysName] = useState("星纵物联平台");
  const [theme, setTheme] = useState("白色");
  const [mapWebKey, setMapWebKey] = useState("");
  const [mapLogo, setMapLogo] = useState("");
  const [mapSecret, setMapSecret] = useState("");
  const [basePath, setBasePath] = useState("http://192.168.211.30:8848");
  const [sideMenu, setSideMenu] = useState(true);
  const [icp, setIcp] = useState("鄂ICP备20010178号");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header with underline-style nav */}
      <header className="h-[52px] bg-white border-b border-[#f0f0f0] flex items-stretch flex-shrink-0 z-10 shadow-sm">
        <div className="w-[220px] flex items-center gap-2 px-4 flex-shrink-0 border-r border-[#f0f0f0]">
          <div className="w-7 h-7 bg-[#1677ff] rounded-lg flex items-center justify-center">
            <Radio className="w-4 h-4 text-white" />
          </div>
          <span className="text-[15px] font-bold text-[#1677ff]">星纵物联AIOT平台</span>
        </div>
        <nav className="flex items-stretch flex-1 px-1">
          {(["物联网", "系统管理", "人工智能"] as const).map(item => (
            <button key={item}
              onClick={() => { if (item === "物联网") onNavigate("projects"); }}
              className={`h-full px-4 text-[13px] font-medium border-b-2 transition-colors ${
                item === "系统管理" ? "text-[#1677ff] border-[#1677ff]" : "text-[#595959] border-transparent hover:text-[#1677ff]"
              }`}>{item}</button>
          ))}
        </nav>
        <HeaderRight onLogout={onLogout} />
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* System sidebar */}
        <aside className="w-[220px] bg-white flex flex-col flex-shrink-0 border-r border-[#f0f0f0]">
          <nav className="flex-1 py-1 overflow-y-auto">
            {SYSTEM_SIDEBAR.map(item => {
              const Icon = item.icon;
              const isActive = item.key === activeKey;
              return (
                <button key={item.key} onClick={() => setActiveKey(item.key)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] transition-colors text-left ${
                    isActive ? "bg-[#e6f4ff] text-[#1677ff] font-medium border-r-[3px] border-[#1677ff]" : "text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"
                  }`}>
                  <Icon className="w-4 h-4 flex-shrink-0" />{item.label}
                </button>
              );
            })}
          </nav>
          {/* Collapse toggle — no user info */}
          <div className="border-t border-[#f0f0f0]">
            <button title="收起菜单"
              className="w-full flex items-center gap-2.5 px-4 py-3 text-[#8c8c8c] hover:bg-[#f5f5f5] hover:text-[#595959] transition-colors">
              <PanelLeftClose className="w-4 h-4 flex-shrink-0" />
              <span className="text-[13px]">收起菜单</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto bg-[#f0f2f5]">
          {activeKey === "basic" ? (
            <div className="p-5">
              {/* Breadcrumb */}
              <div className="flex items-center gap-1.5 text-[13px] text-[#8c8c8c] mb-4">
                <span>系统管理</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#262626]">基本配置</span>
              </div>

              <div className="bg-white rounded border border-[#f0f0f0] p-6">
                <div className="flex gap-10">
                  {/* Left form */}
                  <div className="flex-1 max-w-[520px] space-y-5">

                    {/* 系统名称 */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0 font-medium">
                        * 系统名称
                      </label>
                      <input value={sysName} onChange={e => setSysName(e.target.value)}
                        className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white" />
                    </div>

                    {/* 主题色 */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0">主题色</label>
                      <select value={theme} onChange={e => setTheme(e.target.value)}
                        className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white">
                        <option>白色</option>
                        <option>深色</option>
                        <option>蓝色</option>
                      </select>
                    </div>

                    {/* 高德地图 web服务key */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0 flex items-center justify-end gap-1">
                        高德地图 web服务key
                        <span className="w-3.5 h-3.5 rounded-full bg-[#d9d9d9] text-[9px] text-white flex items-center justify-center flex-shrink-0 cursor-help" title="高德地图web服务API密钥">?</span>
                      </label>
                      <input value={mapWebKey} onChange={e => setMapWebKey(e.target.value)}
                        placeholder="请输入高德地图 web 服务 key"
                        className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white placeholder:text-[#bfbfbf]" />
                    </div>

                    {/* 高德地图 logo */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0 flex items-center justify-end gap-1">
                        高德地图 logo
                        <span className="w-3.5 h-3.5 rounded-full bg-[#d9d9d9] text-[9px] text-white flex items-center justify-center flex-shrink-0 cursor-help" title="是否显示高德地图logo">?</span>
                      </label>
                      <input value={mapLogo} onChange={e => setMapLogo(e.target.value)}
                        placeholder="请输入地图 logo 地址（选填）"
                        className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white placeholder:text-[#bfbfbf]" />
                    </div>

                    {/* 高德地图 密钥 */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0 flex items-center justify-end gap-1">
                        高德地图 密钥
                        <span className="w-3.5 h-3.5 rounded-full bg-[#d9d9d9] text-[9px] text-white flex items-center justify-center flex-shrink-0 cursor-help" title="高德地图安全密钥">?</span>
                      </label>
                      <input value={mapSecret} onChange={e => setMapSecret(e.target.value)}
                        placeholder="请输入高德地图密钥"
                        className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white placeholder:text-[#bfbfbf]" />
                    </div>

                    {/* base-path */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0">base-path</label>
                      <input value={basePath} onChange={e => setBasePath(e.target.value)}
                        className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white font-mono" />
                    </div>

                    {/* 端子菜单 toggle */}
                    <div className="flex items-center gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right flex-shrink-0">端子菜单</label>
                      <button onClick={() => setSideMenu(v => !v)}
                        className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${sideMenu ? "bg-[#1677ff]" : "bg-[#d9d9d9]"}`}>
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${sideMenu ? "left-5" : "left-0.5"}`} />
                      </button>
                      <span className="text-[12px] text-[#8c8c8c]">{sideMenu ? "已启用" : "已关闭"}</span>
                    </div>

                    {/* 备案号码 */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0">备案号码</label>
                      <input value={icp} onChange={e => setIcp(e.target.value)}
                        className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white" />
                    </div>

                    {/* 登录 Logo upload */}
                    <div className="flex items-start gap-3">
                      <label className="w-[140px] text-[13px] text-[#595959] text-right pt-2 flex-shrink-0">登录 logo</label>
                      <div className="flex gap-4">
                        {[{ label: "来源logo", desc: "建议尺寸172px*46px\n支持png/jpg格式" }, { label: "深色模式页", desc: "来源\n建议尺寸174px*44px\n支持png/jpg格式" }].map(u => (
                          <div key={u.label} className="flex flex-col items-center gap-1.5">
                            <div className="w-[120px] h-[80px] border border-[#d9d9d9] rounded-lg bg-[#fafafa] flex flex-col items-center justify-center cursor-pointer hover:border-[#1677ff] hover:bg-[#fafeff] transition-colors group">
                              {/* Cube icon placeholder matching reference */}
                              <div className="w-10 h-10 mb-1 flex items-center justify-center">
                                <svg viewBox="0 0 40 40" className="w-full h-full">
                                  <polygon points="20,4 36,13 36,27 20,36 4,27 4,13" fill="none" stroke="#91caff" strokeWidth="1.5" />
                                  <polygon points="20,4 36,13 20,22 4,13" fill="#bae0ff" opacity="0.6" />
                                  <polygon points="4,13 20,22 20,36 4,27" fill="#69b1ff" opacity="0.6" />
                                  <polygon points="36,13 20,22 20,36 36,27" fill="#4096ff" opacity="0.8" />
                                  <line x1="20" y1="4" x2="20" y2="22" stroke="#1677ff" strokeWidth="1" />
                                  <line x1="20" y1="22" x2="36" y2="13" stroke="#1677ff" strokeWidth="1" />
                                  <line x1="20" y1="22" x2="4" y2="13" stroke="#1677ff" strokeWidth="1" />
                                </svg>
                              </div>
                              <span className="text-[10px] text-[#8c8c8c] group-hover:text-[#1677ff]">点击上传</span>
                            </div>
                            <div className="text-[10px] text-[#8c8c8c] text-center leading-relaxed whitespace-pre-line max-w-[120px]">{u.desc}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Save button */}
                    <div className="flex items-center gap-3 pt-2">
                      <div className="w-[140px]" />
                      <button onClick={handleSave}
                        className={`flex items-center gap-2 px-6 py-2 rounded text-[13px] font-medium transition-colors ${
                          saved ? "bg-[#52c41a] text-white" : "bg-[#1677ff] hover:bg-[#4096ff] text-white"
                        }`}>
                        {saved ? <><Check className="w-3.5 h-3.5" /> 已保存</> : <><Save className="w-3.5 h-3.5" /> 保存</>}
                      </button>
                    </div>
                  </div>

                  {/* Right: login preview */}
                  <div className="w-[260px] flex-shrink-0">
                    <div className="text-[13px] text-[#595959] font-medium mb-3">登录预览图标</div>
                    <div className="border border-[#f0f0f0] rounded-lg bg-[#f7f9fc] overflow-hidden aspect-[4/3] flex items-center justify-center">
                      {/* Isometric city illustration */}
                      <svg viewBox="0 0 220 160" className="w-full h-full p-4">
                        {/* Ground */}
                        <ellipse cx="110" cy="130" rx="90" ry="18" fill="#e6f0ff" opacity="0.5" />
                        {/* Building 1 */}
                        <rect x="55" y="70" width="28" height="50" fill="#4096ff" rx="2" />
                        <rect x="55" y="65" width="28" height="8" fill="#1677ff" rx="1" />
                        <rect x="60" y="75" width="6" height="8" fill="#bae0ff" rx="1" />
                        <rect x="70" y="75" width="6" height="8" fill="#bae0ff" rx="1" />
                        <rect x="60" y="88" width="6" height="8" fill="#bae0ff" rx="1" />
                        <rect x="70" y="88" width="6" height="8" fill="#bae0ff" rx="1" />
                        <rect x="60" y="101" width="6" height="8" fill="#bae0ff" rx="1" />
                        <rect x="70" y="101" width="6" height="8" fill="#bae0ff" rx="1" />
                        {/* Building 2 (tall) */}
                        <rect x="90" y="45" width="22" height="75" fill="#69b1ff" rx="2" />
                        <rect x="90" y="40" width="22" height="8" fill="#1677ff" rx="1" />
                        <rect x="94" y="50" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="103" y="50" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="94" y="62" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="103" y="62" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="94" y="74" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="103" y="74" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="94" y="86" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="103" y="86" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="94" y="98" width="5" height="7" fill="#bae0ff" rx="1" />
                        <rect x="103" y="98" width="5" height="7" fill="#bae0ff" rx="1" />
                        {/* Building 3 */}
                        <rect x="120" y="60" width="30" height="60" fill="#91caff" rx="2" />
                        <rect x="120" y="55" width="30" height="8" fill="#4096ff" rx="1" />
                        <rect x="125" y="65" width="7" height="9" fill="#cce4ff" rx="1" />
                        <rect x="136" y="65" width="7" height="9" fill="#cce4ff" rx="1" />
                        <rect x="125" y="79" width="7" height="9" fill="#cce4ff" rx="1" />
                        <rect x="136" y="79" width="7" height="9" fill="#cce4ff" rx="1" />
                        <rect x="125" y="93" width="7" height="9" fill="#cce4ff" rx="1" />
                        <rect x="136" y="93" width="7" height="9" fill="#cce4ff" rx="1" />
                        {/* Road */}
                        <rect x="40" y="120" width="140" height="8" fill="#d1e8ff" rx="2" />
                        <rect x="107" y="122" width="6" height="4" fill="white" rx="1" />
                        {/* Trees */}
                        <circle cx="42" cy="110" r="8" fill="#95de64" />
                        <rect x="40" y="115" width="4" height="8" fill="#7cb305" />
                        <circle cx="175" cy="108" r="7" fill="#b7eb8f" />
                        <rect x="173" y="113" width="4" height="7" fill="#7cb305" />
                        {/* Wifi signal */}
                        <path d="M155 35 Q165 28 175 35" stroke="#1677ff" strokeWidth="1.5" fill="none" opacity="0.8" />
                        <path d="M158 30 Q165 22 172 30" stroke="#1677ff" strokeWidth="1.5" fill="none" opacity="0.6" />
                        <circle cx="165" cy="38" r="2" fill="#1677ff" />
                      </svg>
                    </div>
                    <p className="text-[11px] text-[#8c8c8c] mt-2 leading-relaxed">
                      也可以自定义登录页背景图，支持jpg/png格式，<br />
                      建议尺寸 1920×1080px
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Placeholder for other system pages */
            <div className="p-5">
              <div className="flex items-center gap-1.5 text-[13px] text-[#8c8c8c] mb-4">
                <span>系统管理</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#262626]">{SYSTEM_SIDEBAR.find(s => s.key === activeKey)?.label}</span>
              </div>
              <div className="bg-white rounded border border-[#f0f0f0] py-24 flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#f5f5f5] flex items-center justify-center">
                  <Settings className="w-6 h-6 text-[#d9d9d9]" />
                </div>
                <p className="text-[13px] text-[#8c8c8c]">
                  {SYSTEM_SIDEBAR.find(s => s.key === activeKey)?.label} 功能开发中
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// ─── Member Detail Page ──────────────────────────────────────────────────────

function MemberDetailPage({ member, project, onBack }: {
  member: Member; project: Project; onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"devices" | "settings">("devices");
  const [search, setSearch] = useState("");
  const filtered = MOCK_DEVICES.filter(d => d.name.includes(search)).slice(0, Math.max(member.deviceCount, 3));

  return (
    <div className="flex flex-col h-full">
      {/* 顶部白色模块 — 与 DevicesPage 一致的面包屑+标题结构 */}
      <div className="bg-white border-b border-[#f0f0f0] px-6 pt-5 pb-0">
        <div className="flex items-center gap-1.5 text-[13px] text-[#8c8c8c] mb-3">
          <span>物联网</span>
          <ChevronRight className="w-3 h-3" />
          <button onClick={onBack} className="hover:text-[#1677ff] transition-colors">我的项目</button>
          <ChevronRight className="w-3 h-3" />
          <button onClick={onBack} className="hover:text-[#1677ff] transition-colors">{project.name}</button>
          <ChevronRight className="w-3 h-3" />
          <button onClick={onBack} className="hover:text-[#1677ff] transition-colors">项目设置</button>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#262626]">用户详情</span>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack}
            className="border border-[#d9d9d9] rounded px-3 py-1 text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">
            返回
          </button>
          <h1 className="text-[18px] font-bold text-[#1a1a1a]">{member.nickname}</h1>
        </div>
        <p className="text-[13px] text-[#8c8c8c] mb-3">用户ID: {member.id.replace("m", "18")}</p>
        <div className="flex gap-0">
          {(["devices", "settings"] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-4 py-2.5 text-[13px] font-medium transition-colors ${
                activeTab === t ? "text-[#1677ff] shadow-[inset_0_-3px_0_0_#1677ff]" : "text-[#595959] hover:text-[#1677ff]"
              }`}>
              {t === "devices" ? "关联设备" : "设置"}
            </button>
          ))}
        </div>
      </div>

      {/* 内容区 — 与设备页面完全相同的 bg-[#f0f2f5] + white card 结构 */}
      <div className="flex-1 overflow-y-auto bg-[#f0f2f5]">
        {activeTab === "devices" ? (
          <div className="p-5">
            {/* 统计卡片 */}
            <div className="grid grid-cols-4 gap-3 mb-3">
              {[
                { label: "关联设备", value: member.deviceCount, color: "#1677ff", bg: "#e6f4ff" },
                { label: "在线设备", value: Math.floor(member.deviceCount * 0.8), color: "#52c41a", bg: "#f6ffed" },
                { label: "离线设备", value: Math.floor(member.deviceCount * 0.15), color: "#8c8c8c", bg: "#fafafa" },
                { label: "告警设备", value: Math.floor(member.deviceCount * 0.05), color: "#ff4d4f", bg: "#fff2f0" },
              ].map(s => (
                <div key={s.label} className="bg-white rounded border border-[#f0f0f0] px-4 py-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
                    <span className="text-[20px] font-bold" style={{ color: s.color }}>{s.value}</span>
                  </div>
                  <span className="text-[13px] text-[#8c8c8c]">{s.label}</span>
                </div>
              ))}
            </div>

            {/* 筛选栏 */}
            <div className="bg-white rounded-t border border-[#f0f0f0] px-4 py-3 flex items-center gap-2 flex-wrap">
              <div className="flex items-center border border-[#d9d9d9] rounded overflow-hidden text-[13px]">
                <select className="px-3 py-1.5 bg-[#fafafa] border-r border-[#d9d9d9] text-[#595959] focus:outline-none">
                  <option>设备名称</option><option>设备类型</option>
                </select>
                <select className="px-3 py-1.5 bg-white border-r border-[#d9d9d9] text-[#595959] focus:outline-none">
                  <option>包含</option><option>等于</option>
                </select>
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="请输入关键词"
                  className="px-3 py-1.5 w-[140px] focus:outline-none bg-white text-[13px]" />
              </div>
              <button className="px-3 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-1.5 bg-white transition-colors">
                <RotateCcw className="w-3.5 h-3.5" /> 重置
              </button>
              <button className="px-3 py-1.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium flex items-center gap-1.5 transition-colors">
                <Search className="w-3.5 h-3.5" /> 搜索
              </button>
            </div>

            {/* 表格 */}
            <div className="bg-white rounded-b border border-t-0 border-[#f0f0f0]">
              <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#f0f0f0]">
                <button className="px-3 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-1.5 bg-white transition-colors">
                  <Plus className="w-3.5 h-3.5" /> 添加关联设备
                </button>
                <button className="px-3 py-1.5 border border-[#ffccc7] text-[#ff4d4f] hover:bg-[#fff2f0] rounded text-[13px] flex items-center gap-1.5 bg-white transition-colors">
                  <Trash2 className="w-3.5 h-3.5" /> 移除关联设备
                </button>
                <div className="flex-1" />
                <button className="px-3 py-1.5 border border-[#d9d9d9] rounded text-[13px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-1.5 bg-white transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" /> 刷新
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
                      <th className="w-10 px-4 py-3"><input type="checkbox" className="w-3.5 h-3.5 accent-[#1677ff]" /></th>
                      {["设备名称", "设备类型", "设备活跃时间", "关联时间"].map(col => (
                        <th key={col} className="px-4 py-3 text-left text-[12px] font-medium text-[#8c8c8c] whitespace-nowrap">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((d, i) => (
                      <tr key={d.id} className={`hover:bg-[#fafafa] transition-colors ${i < filtered.length - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                        <td className="px-4 py-3"><input type="checkbox" className="w-3.5 h-3.5 accent-[#1677ff]" /></td>
                        <td className="px-4 py-3">
                          <button className="text-[13px] text-[#1677ff] hover:text-[#4096ff] text-left font-medium">{d.name}</button>
                        </td>
                        <td className="px-4 py-3 text-[13px] text-[#595959]">{d.product}</td>
                        <td className="px-4 py-3 text-[13px] text-[#8c8c8c]">{d.lastOnline}</td>
                        <td className="px-4 py-3 text-[13px] text-[#8c8c8c]">{d.lastOnline}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between px-4 py-3 border-t border-[#f0f0f0]">
                <span className="text-[13px] text-[#8c8c8c]">共 {member.deviceCount} 条</span>
                <div className="flex items-center gap-2">
                  <button className="w-7 h-7 border border-[#d9d9d9] rounded flex items-center justify-center text-[#8c8c8c] bg-white disabled:opacity-30" disabled>
                    <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                  </button>
                  <button className="w-7 h-7 border border-[#1677ff] bg-[#1677ff] text-white rounded flex items-center justify-center text-[13px] font-medium">1</button>
                  <button className="w-7 h-7 border border-[#d9d9d9] rounded flex items-center justify-center text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <select className="border border-[#d9d9d9] rounded px-2 py-1 text-[13px] text-[#595959] focus:outline-none bg-white">
                    <option>10 条/页</option><option>20 条/页</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <div className="bg-white rounded border border-[#f0f0f0] p-6 max-w-[480px]">
              <div className="space-y-4">
                {[
                  { label: "昵称", value: member.nickname },
                  { label: "账号", value: member.account },
                  { label: "邮箱", value: member.email },
                  { label: "手机号", value: member.phone },
                ].map(row => (
                  <div key={row.label} className="flex items-center gap-4">
                    <div className="w-[72px] text-[13px] font-medium text-[#1a1a1a] text-right flex-shrink-0">{row.label}</div>
                    <input defaultValue={row.value}
                      className="flex-1 border border-[#d9d9d9] rounded px-3 py-2 text-[13px] focus:outline-none focus:border-[#1677ff] bg-white" />
                  </div>
                ))}
                <div className="flex items-center gap-4 pt-2">
                  <div className="w-[72px]" />
                  <button className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[13px] font-medium transition-colors">保存</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<View>("login");
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [currentMember, setCurrentMember] = useState<Member | null>(null);

  function enter(p: Project) { setCurrentProject(p); setView("devices"); }
  function manage(p: Project) { setCurrentProject(p); setView("project-mgmt"); }

  function create(name: string, description: string) {
    const now = new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-");
    setProjects(prev => [{
      id: String(Date.now()), name, description, key: genKey(),
      deviceCount: 0, memberCount: 1, onlineCount: 0,
      createdAt: now, updatedAt: now, owned: true,
    }, ...prev]);
  }

  function updateProject(updates: Partial<Project>) {
    if (!currentProject) return;
    const updated = { ...currentProject, ...updates, updatedAt: new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-") };
    setCurrentProject(updated);
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
  }

  function logout() { setView("login"); setCurrentProject(null); setCurrentMember(null); }

  if (view === "login") return <LoginPage onLogin={() => setView("projects")} />;
  if (view === "system") return <SystemPage onNavigate={setView} onLogout={logout} />;
  if (view === "projects" || !currentProject) {
    return <ProjectsPage projects={projects} onEnter={enter} onManage={manage} onCreate={create} onLogout={logout} />;
  }

  return (
    <ProjectShell
      view={view}
      project={currentProject}
      allProjects={projects}
      onNavigate={setView}
      onSwitchProject={p => { setCurrentProject(p); setView("devices"); }}
      onLogout={logout}
    >
      {view === "devices" && <DevicesPage project={currentProject} onBack={() => setView("projects")} />}
      {view === "project-mgmt" && <ProjectMgmtPage project={currentProject} onBack={() => setView("projects")} onUpdate={updateProject}
        onRemove={() => { setProjects(prev => prev.filter(p => p.id !== currentProject.id)); setView("projects"); }}
        onMemberDetail={m => { setCurrentMember(m); setView("member-detail"); }} />}
      {view === "member-detail" && currentMember && <MemberDetailPage member={currentMember} project={currentProject} onBack={() => { setCurrentMember(null); setView("project-mgmt"); }} />}
    </ProjectShell>
  );
}

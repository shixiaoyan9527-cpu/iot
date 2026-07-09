import { useState } from "react";
import { Radio, ChevronRight, Search, RotateCcw, Plus, Pencil, Trash2, Database, Shield, Clock, PanelLeftClose, Settings, Save, Check } from "lucide-react";
import AuthEditModal from "../components/system/AuthEditModal";
import HeaderRight from "../components/shared/HeaderRight";
import { SYSTEM_SIDEBAR } from "../constants";
import { MOCK_AUTH_PROJECTS } from "../data";
import { generateLicenseKey, isExpiringSoon, isExpired } from "../utils";
import type { View, AuthProject, DeployType } from "../types";

export default function SystemPage({ onNavigate, onLogout }: { onNavigate: (v: View) => void; onLogout: () => void }) {
  const [activeKey, setActiveKey] = useState("basic");
  const [sysName, setSysName] = useState("星纵物联平台");
  const [theme, setTheme] = useState("白色");
  const [mapWebKey, setMapWebKey] = useState("");
  const [mapLogo, setMapLogo] = useState("");
  const [mapSecret, setMapSecret] = useState("");
  const [basePath, setBasePath] = useState("http://192.168.211.30:8848");
  const [sideMenu, setSideMenu] = useState(true);
  const [icp, setIcp] = useState("鄂ICP备20010178号");
  const [saved, setSaved] = useState(false);
  const [authProjects, setAuthProjects] = useState<AuthProject[]>(MOCK_AUTH_PROJECTS);
  const [authSearchName, setAuthSearchName] = useState("");
  const [authSearchKey, setAuthSearchKey] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [editingAuthId, setEditingAuthId] = useState<string | null>(null);
  const init: AuthEditInitial = { projectName:"",projectKey:"",deployType:"local",serverId:"",deviceLimit:"",authDate:"",endDate:"",licenseKey:"" };
  const [newAuth, setNewAuth] = useState<AuthEditInitial>(init);

  const totalServers = [...new Set(authProjects.map(p => p.serverId))].length;
  const expiringCount = authProjects.filter(p => isExpiringSoon(p.endDate)).length;
  const filtered = authProjects.filter(p => (!authSearchName||p.projectName.toLowerCase().includes(authSearchName.toLowerCase())) && (!authSearchKey||p.projectKey.toLowerCase().includes(authSearchKey.toLowerCase())));

  function handleAuthSubmit(data: AuthEditInitial) {
    const now = new Date().toISOString().slice(0,10);
    const license = data.licenseKey || generateLicenseKey(data.serverId.trim());
    if (editingAuthId) { setAuthProjects(p => p.map(x => x.id===editingAuthId?{...x,projectName:data.projectName.trim(),projectKey:data.projectKey.trim(),deployType:data.deployType,serverId:data.serverId.trim(),deviceLimit:Number(data.deviceLimit),authDate:data.authDate||now,endDate:data.endDate||now,licenseKey:license}:x)); setEditingAuthId(null); }
    else { setAuthProjects(p => [...p, { id:String(Date.now()),projectName:data.projectName.trim(),projectKey:data.projectKey.trim(),deployType:data.deployType,serverId:data.serverId.trim(),deviceUsed:0,deviceLimit:Number(data.deviceLimit),authDate:data.authDate||now,endDate:data.endDate||now,licenseKey:license }]); }
    setShowAuthModal(false); setNewAuth(init);
  }
  function handleEdit(p: AuthProject) { setEditingAuthId(p.id); setNewAuth({projectName:p.projectName,projectKey:p.projectKey,deployType:p.deployType,serverId:p.serverId,deviceLimit:String(p.deviceLimit),authDate:p.authDate,endDate:p.endDate,licenseKey:p.licenseKey}); setShowAuthModal(true); }
  function handleOpenAdd() { setEditingAuthId(null); setNewAuth(init); setShowAuthModal(true); }

  return <div className="h-screen flex flex-col overflow-hidden">
    <header className="h-14 bg-white border-b border-[#f0f0f0] flex items-stretch flex-shrink-0 z-10 shadow-sm">
      <div className="w-[240px] flex items-center gap-3 px-5 flex-shrink-0 border-r border-[#f0f0f0]">
        <div className="w-8 h-8 bg-[#1677ff] rounded-lg flex items-center justify-center"><Radio className="w-4.5 h-4.5 text-white" /></div>
        <span className="text-[18px] font-bold text-[#1677ff]">星纵物联AIOT平台</span>
      </div>
      <nav className="flex items-stretch flex-1 px-2">
        {(["物联网","系统管理","人工智能"] as const).map(item => <button key={item} onClick={() => { if(item==="物联网") onNavigate("projects"); }}
          className={`h-full px-5 text-[16px] font-medium border-b-2 transition-colors ${item==="系统管理"?"text-[#1677ff] border-[#1677ff]":"text-[#595959] border-transparent hover:text-[#1677ff]"}`}>{item}</button>)}
      </nav>
      <HeaderRight onLogout={onLogout} />
    </header>
    <div className="flex flex-1 overflow-hidden">
      <aside className="w-[240px] bg-white flex flex-col flex-shrink-0 border-r border-[#f0f0f0]">
        <nav className="flex-1 py-2 overflow-y-auto">
          {SYSTEM_SIDEBAR.map(item => { const Icon = item.icon; const isActive = item.key===activeKey;
            return <button key={item.key} onClick={() => setActiveKey(item.key)}
              className={`w-full flex items-center gap-3 px-5 py-3 text-[16px] transition-colors text-left ${isActive?"bg-[#e6f4ff] text-[#1677ff] font-medium border-r-[3px] border-[#1677ff]":"text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626]"}`}><Icon className="w-5 h-5 flex-shrink-0" />{item.label}</button>;
          })}
        </nav>
        <div className="border-t border-[#f0f0f0]">
          <button title="收起菜单" className="w-full flex items-center gap-3 px-5 py-3.5 text-[#8c8c8c] hover:bg-[#f5f5f5] hover:text-[#595959] transition-colors"><PanelLeftClose className="w-5 h-5 flex-shrink-0" /><span className="text-[16px]">收起菜单</span></button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-[#f0f2f5]">
        {activeKey === "basic" ? (
          <div className="pt-4 pr-6 pb-6 pl-6">
            <div className="flex items-center gap-2 text-[16px] text-[#8c8c8c] mb-5"><span>系统管理</span><ChevronRight className="w-4 h-4" /><span className="text-[#262626]">基本配置</span></div>
            <div className="bg-white rounded border border-[#f0f0f0] p-8">
              <div className="flex gap-12">
                <div className="flex-1 max-w-[560px] space-y-6">
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0 font-medium">* 系统名称</label><input value={sysName} onChange={e => setSysName(e.target.value)} className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" /></div>
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0">主题色</label><select value={theme} onChange={e => setTheme(e.target.value)} className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white"><option>白色</option><option>深色</option><option>蓝色</option></select></div>
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0 flex items-center justify-end gap-1.5">高德地图 web服务key<span className="w-4 h-4 rounded-full bg-[#d9d9d9] text-[10px] text-white flex items-center justify-center flex-shrink-0 cursor-help" title="高德地图web服务API密钥">?</span></label><input value={mapWebKey} onChange={e => setMapWebKey(e.target.value)} placeholder="请输入高德地图 web 服务 key" className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white placeholder:text-[#bfbfbf]" /></div>
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0 flex items-center justify-end gap-1.5">高德地图 logo<span className="w-4 h-4 rounded-full bg-[#d9d9d9] text-[10px] text-white flex items-center justify-center flex-shrink-0 cursor-help" title="是否显示高德地图logo">?</span></label><input value={mapLogo} onChange={e => setMapLogo(e.target.value)} placeholder="请输入地图 logo 地址（选填）" className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white placeholder:text-[#bfbfbf]" /></div>
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0 flex items-center justify-end gap-1.5">高德地图 密钥<span className="w-4 h-4 rounded-full bg-[#d9d9d9] text-[10px] text-white flex items-center justify-center flex-shrink-0 cursor-help" title="高德地图安全密钥">?</span></label><input value={mapSecret} onChange={e => setMapSecret(e.target.value)} placeholder="请输入高德地图密钥" className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white placeholder:text-[#bfbfbf]" /></div>
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0">base-path</label><input value={basePath} onChange={e => setBasePath(e.target.value)} className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white font-mono" /></div>
                  <div className="flex items-center gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right flex-shrink-0">端子菜单</label><button onClick={() => setSideMenu(v => !v)} className={`w-11 h-5.5 rounded-full transition-colors relative flex-shrink-0 ${sideMenu?"bg-[#1677ff]":"bg-[#d9d9d9]"}`}><span className={`absolute top-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-all ${sideMenu?"left-5.5":"left-0.5"}`} /></button><span className="text-[14px] text-[#8c8c8c]">{sideMenu?"已启用":"已关闭"}</span></div>
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0">备案号码</label><input value={icp} onChange={e => setIcp(e.target.value)} className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" /></div>
                  <div className="flex items-start gap-4"><label className="w-[160px] text-[16px] text-[#595959] text-right pt-2.5 flex-shrink-0">登录 logo</label>
                    <div className="flex gap-5">
                      {[{ label:"来源logo",desc:"建议尺寸172px*46px\n支持png/jpg格式" },{ label:"深色模式页",desc:"来源\n建议尺寸174px*44px\n支持png/jpg格式" }].map(u => <div key={u.label} className="flex flex-col items-center gap-2">
                        <div className="w-[140px] h-[90px] border border-[#d9d9d9] rounded-lg bg-[#fafafa] flex flex-col items-center justify-center cursor-pointer hover:border-[#1677ff] hover:bg-[#fafeff] transition-colors group">
                          <div className="w-12 h-12 mb-1.5 flex items-center justify-center">
                            <svg viewBox="0 0 40 40" className="w-full h-full"><polygon points="20,4 36,13 36,27 20,36 4,27 4,13" fill="none" stroke="#91caff" strokeWidth="1.5"/><polygon points="20,4 36,13 20,22 4,13" fill="#bae0ff" opacity="0.6"/><polygon points="4,13 20,22 20,36 4,27" fill="#69b1ff" opacity="0.6"/><polygon points="36,13 20,22 20,36 36,27" fill="#4096ff" opacity="0.8"/></svg>
                          </div>
                          <span className="text-[12px] text-[#8c8c8c] group-hover:text-[#1677ff]">点击上传</span>
                        </div>
                        <div className="text-[12px] text-[#8c8c8c] text-center leading-relaxed whitespace-pre-line max-w-[140px]">{u.desc}</div>
                      </div>)}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pt-3"><div className="w-[160px]" />
                    <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}
                      className={`flex items-center gap-2.5 px-8 py-3 rounded text-[16px] font-medium transition-colors ${saved?"bg-[#52c41a] text-white":"bg-[#1677ff] hover:bg-[#4096ff] text-white"}`}>{saved?<><Check className="w-4 h-4" />已保存</>:<><Save className="w-4 h-4" />保存</>}</button>
                  </div>
                </div>
                <div className="w-[280px] flex-shrink-0">
                  <div className="text-[16px] text-[#595959] font-medium mb-4">登录预览图标</div>
                  <div className="border border-[#f0f0f0] rounded-lg bg-[#f7f9fc] overflow-hidden aspect-[4/3] flex items-center justify-center">
                    <svg viewBox="0 0 220 160" className="w-full h-full p-5">
                      <ellipse cx="110" cy="130" rx="90" ry="18" fill="#e6f0ff" opacity="0.5" />
                      <rect x="55" y="70" width="28" height="50" fill="#4096ff" rx="2"/><rect x="55" y="65" width="28" height="8" fill="#1677ff" rx="1"/>
                      <rect x="60" y="75" width="6" height="8" fill="#bae0ff" rx="1"/><rect x="70" y="75" width="6" height="8" fill="#bae0ff" rx="1"/>
                      <rect x="60" y="88" width="6" height="8" fill="#bae0ff" rx="1"/><rect x="70" y="88" width="6" height="8" fill="#bae0ff" rx="1"/>
                      <rect x="60" y="101" width="6" height="8" fill="#bae0ff" rx="1"/><rect x="70" y="101" width="6" height="8" fill="#bae0ff" rx="1"/>
                      <rect x="90" y="45" width="22" height="75" fill="#69b1ff" rx="2"/><rect x="90" y="40" width="22" height="8" fill="#1677ff" rx="1"/>
                      <rect x="94" y="50" width="5" height="7" fill="#bae0ff" rx="1"/><rect x="103" y="50" width="5" height="7" fill="#bae0ff" rx="1"/>
                      <rect x="94" y="62" width="5" height="7" fill="#bae0ff" rx="1"/><rect x="103" y="62" width="5" height="7" fill="#bae0ff" rx="1"/>
                      <rect x="94" y="74" width="5" height="7" fill="#bae0ff" rx="1"/><rect x="103" y="74" width="5" height="7" fill="#bae0ff" rx="1"/>
                      <rect x="94" y="86" width="5" height="7" fill="#bae0ff" rx="1"/><rect x="103" y="86" width="5" height="7" fill="#bae0ff" rx="1"/>
                      <rect x="94" y="98" width="5" height="7" fill="#bae0ff" rx="1"/><rect x="103" y="98" width="5" height="7" fill="#bae0ff" rx="1"/>
                      <rect x="120" y="60" width="30" height="60" fill="#91caff" rx="2"/><rect x="120" y="55" width="30" height="8" fill="#4096ff" rx="1"/>
                      <rect x="125" y="65" width="7" height="9" fill="#cce4ff" rx="1"/><rect x="136" y="65" width="7" height="9" fill="#cce4ff" rx="1"/>
                      <rect x="125" y="79" width="7" height="9" fill="#cce4ff" rx="1"/><rect x="136" y="79" width="7" height="9" fill="#cce4ff" rx="1"/>
                      <rect x="125" y="93" width="7" height="9" fill="#cce4ff" rx="1"/><rect x="136" y="93" width="7" height="9" fill="#cce4ff" rx="1"/>
                      <rect x="40" y="120" width="140" height="8" fill="#d1e8ff" rx="2"/><rect x="107" y="122" width="6" height="4" fill="white" rx="1"/>
                      <circle cx="42" cy="110" r="8" fill="#95de64"/><rect x="40" y="115" width="4" height="8" fill="#7cb305"/>
                      <circle cx="175" cy="108" r="7" fill="#b7eb8f"/><rect x="173" y="113" width="4" height="7" fill="#7cb305"/>
                      <path d="M155 35 Q165 28 175 35" stroke="#1677ff" strokeWidth="1.5" fill="none" opacity="0.8"/>
                      <path d="M158 30 Q165 22 172 30" stroke="#1677ff" strokeWidth="1.5" fill="none" opacity="0.6"/>
                      <circle cx="165" cy="38" r="2" fill="#1677ff"/>
                    </svg>
                  </div>
                  <p className="text-[13px] text-[#8c8c8c] mt-2.5 leading-relaxed">也可以自定义登录页背景图，支持jpg/png格式，<br />建议尺寸 1920×1080px</p>
                </div>
              </div>
            </div>
          </div>
        ) : activeKey === "auth-mgmt" ? (
          <div className="pt-4 pr-6 pb-6 pl-6">
            <div className="flex items-center gap-2 text-[16px] text-[#8c8c8c] mb-5"><span>系统管理</span><ChevronRight className="w-4 h-4" /><span className="text-[#262626]">授权管理</span></div>
            <div className="grid grid-cols-3 gap-5 mb-5">
              {[
                { icon: Database, label: "总项目数 / 服务器数", value: `${authProjects.length} / ${totalServers}`, iconColor: "#1677ff", iconBg: "#e6f4ff" },
                { icon: Shield, label: "授权项目数", value: `${authProjects.length} 个`, iconColor: "#52c41a", iconBg: "#f6ffed" },
                { icon: Clock, label: "授权即将到期", value: `${expiringCount} 个`, iconColor: expiringCount>0?"#ff4d4f":"#fa8c16", iconBg: expiringCount>0?"#fff2f0":"#fff7e6" },
              ].map((card,i) => { const Icon = card.icon; return (
                <div key={i} className="border border-[#f0f0f0] rounded-lg p-5 bg-white hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{background:card.iconBg}}><Icon className="w-5 h-5" style={{color:card.iconColor}}/></div><span className="text-[14px] text-[#8c8c8c]">{card.label}</span></div>
                  <div className="text-[18px] font-semibold text-[#1a1a1a]">{card.value}</div>
                </div>);
              })}
            </div>
            <div className="bg-white rounded-t border border-[#f0f0f0] px-5 py-4 flex items-center gap-3 flex-wrap">
              <div className="flex items-center border border-[#d9d9d9] rounded overflow-hidden text-[16px]"><span className="px-4 py-2 bg-[#fafafa] border-r border-[#d9d9d9] text-[#595959] whitespace-nowrap">项目名称</span><input value={authSearchName} onChange={e => setAuthSearchName(e.target.value)} placeholder="请输入项目名称" className="px-4 py-2 w-[180px] focus:outline-none bg-white text-[16px]"/></div>
              <div className="flex items-center border border-[#d9d9d9] rounded overflow-hidden text-[16px]"><span className="px-4 py-2 bg-[#fafafa] border-r border-[#d9d9d9] text-[#595959] whitespace-nowrap">项目 Key</span><input value={authSearchKey} onChange={e => setAuthSearchKey(e.target.value)} placeholder="请输入项目 Key" className="px-4 py-2 w-[180px] focus:outline-none bg-white text-[16px]"/></div>
              <button className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium flex items-center gap-2 transition-colors"><Search className="w-4 h-4" />搜索</button>
              <button onClick={() => { setAuthSearchName(""); setAuthSearchKey(""); }} className="px-4 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-2 bg-white transition-colors"><RotateCcw className="w-4 h-4" />重置</button>
              <div className="flex-1" />
              <button onClick={handleOpenAdd} className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium flex items-center gap-2 transition-colors"><Plus className="w-4 h-4" />新增</button>
            </div>
            <div className="bg-white rounded-b border border-t-0 border-[#f0f0f0]"><div className="overflow-x-auto"><table className="w-full">
              <thead><tr className="bg-[#fafafa] border-b border-[#f0f0f0]">{["项目名称","项目 Key","服务器 ID","部署方式","授权数量","授权日期","到期时间","操作"].map(c => <th key={c} className="px-5 py-4 text-left text-[14px] font-medium text-[#8c8c8c] whitespace-nowrap">{c}</th>)}</tr></thead>
              <tbody>
                {filtered.length===0 ? <tr><td colSpan={8} className="px-5 py-20 text-center text-[16px] text-[#bfbfbf]">暂无授权项目</td></tr> :
                  filtered.map((p,i) => { const expiring=isExpiringSoon(p.endDate); const expired=isExpired(p.endDate); return <tr key={p.id} className={`hover:bg-[#fafafa] transition-colors ${i<filtered.length-1?"border-b border-[#f0f0f0]":""}`}>
                    <td className="px-5 py-4 text-[16px] font-medium text-[#262626]">{p.projectName}</td>
                    <td className="px-5 py-4 text-[13px] text-[#8c8c8c] font-mono">{p.projectKey}</td>
                    <td className="px-5 py-4 text-[16px] text-[#595959] font-mono">{p.serverId}</td>
                    <td className="px-5 py-4 text-[16px] text-[#595959]">{p.deployType==="cloud"?<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium bg-[#e6f4ff] text-[#1677ff] border border-[#91caff]">云平台</span>:<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium bg-[#fafafa] text-[#595959] border border-[#d9d9d9]">本地部署</span>}</td>
                    <td className="px-5 py-4 text-[16px] text-[#595959]"><span className="font-medium text-[#1677ff]">{p.deviceUsed}</span><span className="text-[#8c8c8c]"> / {p.deviceLimit}</span></td>
                    <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{p.authDate}</td>
                    <td className="px-5 py-4 text-[16px]">{expired?<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium bg-[#fff2f0] text-[#ff4d4f] border border-[#ffccc7]">已过期</span>:expiring?<span className="text-[#ff4d4f] font-medium">{p.endDate}</span>:<span className="text-[#595959]">{p.endDate}</span>}</td>
                    <td className="px-5 py-4"><div className="flex items-center gap-4 text-[#bfbfbf]"><button onClick={()=>handleEdit(p)} className="hover:text-[#1677ff] transition-colors" title="编辑"><Pencil className="w-4 h-4"/></button><button onClick={()=>setAuthProjects(p=>p.filter(x=>x.id!==p.id))} className="hover:text-[#ff4d4f] transition-colors" title="删除"><Trash2 className="w-4 h-4"/></button></div></td>
                  </tr>;})}
              </tbody>
            </table></div>
              <div className="flex items-center justify-between px-5 py-4 border-t border-[#f0f0f0]">
                <span className="text-[16px] text-[#8c8c8c]">第 1 - {filtered.length} 条 / 共 {filtered.length} 条</span>
                <div className="flex items-center gap-3">
                  <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center text-[#8c8c8c] bg-white disabled:opacity-30" disabled><ChevronRight className="w-4 h-4 rotate-180"/></button>
                  <button className="w-8 h-8 border border-[#1677ff] bg-[#1677ff] text-white rounded flex items-center justify-center text-[16px] font-medium">1</button>
                  <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white"><ChevronRight className="w-4 h-4"/></button>
                  <select className="border border-[#d9d9d9] rounded px-3 py-2 text-[16px] text-[#595959] focus:outline-none bg-white"><option>10 条/页</option><option>20 条/页</option><option>50 条/页</option></select>
                </div>
              </div>
            </div>
            <AuthEditModal key={editingAuthId||"new"} open={showAuthModal} editingId={editingAuthId} initial={newAuth}
              onClose={() => { setShowAuthModal(false); setEditingAuthId(null); }} onSubmit={handleAuthSubmit} />
          </div>
        ) : (
          <div className="pt-4 pr-6 pb-6 pl-6">
            <div className="flex items-center gap-2 text-[16px] text-[#8c8c8c] mb-5"><span>系统管理</span><ChevronRight className="w-4 h-4" /><span className="text-[#262626]">{SYSTEM_SIDEBAR.find(s => s.key===activeKey)?.label}</span></div>
            <div className="bg-white rounded border border-[#f0f0f0] py-32 flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#f5f5f5] flex items-center justify-center"><Settings className="w-7 h-7 text-[#d9d9d9]"/></div>
              <p className="text-[16px] text-[#8c8c8c]">{SYSTEM_SIDEBAR.find(s => s.key===activeKey)?.label} 功能开发中</p>
            </div>
          </div>
        )}
      </main>
    </div>
  </div>;
}

type AuthEditInitial = { projectName: string; projectKey: string; deployType: DeployType; serverId: string; deviceLimit: string; authDate: string; endDate: string; licenseKey: string };

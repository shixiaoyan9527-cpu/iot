import { useState } from "react";
import {
  ChevronRight, ChevronDown, Check, Copy, Pencil, Plus, Trash2, Shield, RotateCcw,
  Database, Settings, Key,
} from "lucide-react";
import Modal from "../components/shared/Modal";
import TabBar from "../components/shared/TabBar";
import { MOCK_MEMBERS, MOCK_DEVICES } from "../data";
import type { Project, Member } from "../types";

export default function ProjectMgmtPage({ project, onBack, onUpdate, onRemove, onMemberDetail }: {
  project: Project; onBack: () => void; onUpdate: (p: Partial<Project>) => void;
  onRemove: () => void; onMemberDetail: (m: Member) => void;
}) {
  const [tab, setTab] = useState("overview");
  const [editName, setEditName] = useState(false);
  const [editDesc, setEditDesc] = useState(false);
  const [name, setName] = useState(project.name);
  const [desc, setDesc] = useState(project.description);
  const [copied, setCopied] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [licenseKey, setLicenseKey] = useState("");
  const [showRemove, setShowRemove] = useState(false);
  const [sel, setSel] = useState<Member | null>(null);
  const [dTab, setDTab] = useState<"devices"|"settings">("devices");
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferTarget, setTransferTarget] = useState("");

  function copyKey() { navigator.clipboard.writeText(project.key).catch(()=>{}); setCopied(true); setTimeout(()=>setCopied(false),2000); }

  return <div className="flex flex-col h-full">
    <div className="bg-white border-b border-[#f0f0f0] px-8 pt-6 pb-0">
      <div className="flex items-center gap-2 text-[16px] text-[#8c8c8c] mb-4">
        <span>物联网</span><ChevronRight className="w-4 h-4 flex-shrink-0" />
        <ChevronRight className="w-4 h-4 flex-shrink-0" /><ChevronRight className="w-4 h-4 flex-shrink-0" />
        <span className="text-[#262626]">项目设置</span>
      </div>
      <div className="flex items-center gap-4 mb-5">
        <button onClick={onBack} className="border border-[#d9d9d9] rounded px-4 py-2 text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">返回</button>
        <h1 className="text-[22px] font-bold text-[#1a1a1a]">{project.name}</h1>
        <span className="text-[13px] font-mono text-[#8c8c8c] bg-[#f5f5f5] px-3 py-1 rounded">{project.key}</span>
      </div>
      <div className="text-[16px] text-[#8c8c8c] mb-4">
        设备数量：<span className="text-[#1677ff] font-medium">{project.deviceCount}</span>
        <span className="mx-4 text-[#f0f0f0]">|</span>
        成员数量：<span className="text-[#1677ff] font-medium">{project.memberCount}</span>
      </div>
      <TabBar tabs={[{ value: "overview", label: "项目概览" }, { value: "members", label: "项目成员" }, { value: "auth", label: "授权" }]} active={tab} onChange={setTab} />

      <div className="-mx-8 p-6 bg-[#f0f2f5]">
        <div className="bg-white rounded border border-[#f0f0f0]">

          {tab === "overview" && <div className="pt-4 pr-6 pb-6 pl-6">
            <div className="max-w-[600px] divide-y divide-[#f5f5f5]">
              <div className="flex items-center gap-5 py-4">
                <div className="w-[100px] text-[16px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">项目名称</div>
                <div className="flex items-center gap-3 flex-1"><span className="text-[16px] text-[#595959]">{name}</span>
                  <button onClick={() => setEditName(true)} className="text-[#bfbfbf] hover:text-[#1677ff] transition-colors"><Pencil className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex items-center gap-5 py-4">
                <div className="w-[100px] text-[16px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">项目 Key</div>
                <div className="flex items-center gap-3 flex-1">
                  <span className="font-mono text-[16px] text-[#595959] bg-[#f5f5f5] px-3 py-1 rounded">{project.key}</span>
                  <button onClick={copyKey} className="text-[#bfbfbf] hover:text-[#1677ff] transition-colors">{copied ? <Check className="w-4 h-4 text-[#52c41a]" /> : <Copy className="w-4 h-4" />}</button>
                  {copied && <span className="text-[13px] text-[#52c41a]">已复制</span>}
                </div>
              </div>
              <div className="flex items-start gap-5 py-4">
                <div className="w-[100px] text-[16px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right pt-1">项目描述</div>
                <div className="flex items-start gap-3 flex-1"><span className="text-[16px] text-[#595959] leading-relaxed flex-1">{desc || "暂无描述"}</span>
                  <button onClick={() => setEditDesc(true)} className="text-[#bfbfbf] hover:text-[#1677ff] transition-colors mt-1 flex-shrink-0"><Pencil className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex items-center gap-5 py-4"><div className="w-[100px] text-[16px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">创建时间</div><span className="text-[16px] text-[#595959]">{project.createdAt}</span></div>
              <div className="flex items-center gap-5 py-4"><div className="w-[100px] text-[16px] font-semibold text-[#1a1a1a] flex-shrink-0 text-right">修改时间</div><span className="text-[16px] text-[#595959]">{project.updatedAt}</span></div>
            </div>
            <div className="max-w-[600px] mt-10 pt-7 border-t border-[#f5f5f5]">
              <div className="flex items-center gap-5">
                <button onClick={() => setShowRemove(true)} className="px-5 py-2 border border-[#ff4d4f] text-[#ff4d4f] hover:bg-[#fff2f0] rounded text-[16px] font-medium transition-colors flex-shrink-0">移除项目</button>
                <span className="text-[14px] text-[#8c8c8c]">移除后将无法访问该项目，此操作不可恢复</span>
              </div>
            </div>
            {/* 弹窗 */}
            <Modal open={editName} onClose={() => { setName(project.name); setEditName(false); }} title="编辑项目名称" maxWidth={460}>
              <div className="px-7 py-6"><label className="block text-[16px] font-medium text-[#595959] mb-2">项目名称 <span className="text-[#ff4d4f]">*</span></label>
              <input autoFocus value={name} onChange={e => setName(e.target.value)} className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" /></div>
              <div className="px-7 py-5 border-t border-[#f0f0f0] flex justify-end gap-3">
                <button onClick={() => { setName(project.name); setEditName(false); }} className="px-5 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
                <button onClick={() => { onUpdate({ name }); setEditName(false); }} disabled={!name.trim()} className="px-5 py-2 bg-[#1677ff] hover:bg-[#4096ff] disabled:bg-[#bae0ff] text-white rounded text-[16px] font-medium transition-colors">保存</button>
              </div>
            </Modal>
            <Modal open={editDesc} onClose={() => { setDesc(project.description); setEditDesc(false); }} title="编辑项目描述" maxWidth={500}>
              <div className="px-7 py-6"><label className="block text-[16px] font-medium text-[#595959] mb-2">项目描述</label>
              <textarea autoFocus value={desc} onChange={e => setDesc(e.target.value)} rows={4} className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white resize-none" /></div>
              <div className="px-7 py-5 border-t border-[#f0f0f0] flex justify-end gap-3">
                <button onClick={() => { setDesc(project.description); setEditDesc(false); }} className="px-5 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
                <button onClick={() => { onUpdate({ description: desc }); setEditDesc(false); }} className="px-5 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium transition-colors">保存</button>
              </div>
            </Modal>
            <Modal open={showRemove} onClose={() => setShowRemove(false)} title="确认移除项目" maxWidth={460}>
              <div className="px-7 py-6"><div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#fff2f0] flex items-center justify-center flex-shrink-0 mt-1"><Trash2 className="w-5 h-5 text-[#ff4d4f]" /></div>
                <div><p className="text-[16px] text-[#262626] leading-relaxed mb-1.5">您确定要移除项目 <span className="font-semibold">「{project.name}」</span> 吗？</p>
                <p className="text-[14px] text-[#8c8c8c] leading-relaxed">移除后该项目将从列表中消失，所有相关配置将被清除。此操作不可撤销。</p></div>
              </div></div>
              <div className="px-7 py-5 border-t border-[#f0f0f0] flex justify-end gap-3">
                <button onClick={() => setShowRemove(false)} className="px-5 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] bg-white transition-colors">取消</button>
                <button onClick={() => { setShowRemove(false); onRemove(); }} className="px-5 py-2 bg-[#ff4d4f] hover:bg-[#ff7875] text-white rounded text-[16px] font-medium transition-colors">确认移除</button>
              </div>
            </Modal>
          </div>}

          {tab === "members" && <div className="m-0">
            {sel ? <div>
              <div className="px-6 pt-6 pb-0 border-b border-[#f0f0f0]">
                <div className="flex items-center gap-3 text-[16px] text-[#8c8c8c] mb-3">
                  <button onClick={() => { setSel(null); setDTab("devices"); }} className="flex items-center gap-1.5 hover:text-[#1677ff]"><ChevronRight className="w-4 h-4 rotate-180" />返回</button>
                  <span className="text-[#d9d9d9]">|</span><span>用户详情</span>
                </div>
                <h2 className="text-[26px] font-bold text-[#1a1a1a] mb-1.5">{sel.nickname}</h2>
                <p className="text-[16px] text-[#8c8c8c] mb-4">用户ID: {Math.floor(Math.random()*900)+100}</p>
                <div className="flex gap-0">
                  {(["devices","settings"] as const).map(t => <button key={t} onClick={() => setDTab(t)}
                    className={`px-5 py-3 text-[16px] font-medium transition-colors ${dTab===t ? "text-[#1677ff] shadow-[inset_0_-3px_0_0_#1677ff]" : "text-[#595959] hover:text-[#1677ff]"}`}>{t==="devices"?"关联设备":"设置"}</button>)}
                </div>
              </div>
              {dTab === "devices" ? <div className="pt-4 pr-6 pb-6 pl-6">
                <div className="flex justify-end gap-3 mb-4">
                  <button className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium flex items-center gap-2 transition-colors"><Plus className="w-4 h-4" />添加关联设备</button>
                  <button className="px-4 py-2 border border-[#ffccc7] text-[#ff4d4f] hover:bg-[#fff2f0] rounded text-[16px] flex items-center gap-2 transition-colors bg-white"><Trash2 className="w-4 h-4" />移除关联设备</button>
                  <button className="px-4 py-2 border border-[#d9d9d9] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] rounded text-[16px] flex items-center gap-2 transition-colors bg-white"><RotateCcw className="w-4 h-4" />刷新</button>
                </div>
                <div className="border border-[#f0f0f0] rounded overflow-hidden"><table className="w-full">
                  <thead><tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
                    <th className="w-12 px-5 py-4"><input type="checkbox" className="w-4 h-4 accent-[#1677ff]" /></th>
                    {["设备名称","设备类型","设备活跃时间","关联时间"].map(c => <th key={c} className="px-5 py-4 text-left text-[14px] font-medium text-[#8c8c8c] whitespace-nowrap">{c}</th>)}
                  </tr></thead>
                  <tbody>{MOCK_DEVICES.slice(0,sel.deviceCount).map((d,i) => <tr key={d.id} className={`hover:bg-[#fafafa] ${i<Math.min(sel.deviceCount,6)-1?"border-b border-[#f0f0f0]":""}`}>
                    <td className="px-5 py-4"><input type="checkbox" className="w-4 h-4 accent-[#1677ff]" /></td>
                    <td className="px-5 py-4"><button className="text-[16px] text-[#1677ff] hover:text-[#4096ff] text-left">{d.name}</button></td>
                    <td className="px-5 py-4 text-[16px] text-[#595959]">{d.product}</td>
                    <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{d.lastOnline}</td>
                    <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{d.lastOnline}</td>
                  </tr>)}</tbody>
                </table></div>
                <div className="flex items-center justify-center gap-4 mt-5 text-[16px] text-[#8c8c8c]">
                  <span>共 {sel.deviceCount} 条</span>
                  <select className="border border-[#d9d9d9] rounded px-3 py-2 text-[14px] text-[#595959] bg-white"><option>10条/页</option></select>
                  <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center bg-white disabled:opacity-30" disabled><ChevronRight className="w-4 h-4 rotate-180" /></button>
                  <button className="w-8 h-8 border border-[#1677ff] bg-[#1677ff] text-white rounded flex items-center justify-center text-[14px] font-medium">1</button>
                  <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center bg-white disabled:opacity-30" disabled><ChevronRight className="w-4 h-4" /></button>
                  <span>前往</span><input type="number" defaultValue={1} className="w-12 border border-[#d9d9d9] rounded px-3 py-2 text-[14px] text-center bg-white" /><span>页</span>
                </div>
              </div> : <div className="pt-4 pr-6 pb-6 pl-6">
                <div className="max-w-[480px] space-y-5">
                  {[{ label: "昵称", value: sel.nickname }, { label: "邮箱", value: sel.email }, { label: "手机号", value: sel.phone }].map(r => <div key={r.label}>
                    <label className="block text-[16px] font-medium text-[#1a1a1a] mb-2">{r.label}</label>
                    <input defaultValue={r.value} className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" />
                  </div>)}
                  <button className="px-5 py-2.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium transition-colors">保存</button>
                </div>
              </div>}
            </div> : <>
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#f0f0f0]">
                <span className="text-[16px] text-[#8c8c8c]">共 {MOCK_MEMBERS.length} 名成员</span>
                <div className="flex items-center gap-3">
                  <button onClick={() => setShowTransfer(true)} className="px-4 py-2 border border-[#d9d9d9] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] rounded text-[16px] bg-white transition-colors">移交项目</button>
                  <button className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium flex items-center gap-2 transition-colors"><Plus className="w-4 h-4" />邀请成员</button>
                </div>
              </div>
              <div className="overflow-x-auto"><table className="w-full">
                <thead><tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
                  {["昵称","账号","邮箱","手机号","关联设备数","最后访问时间","操作"].map(c => <th key={c} className="px-5 py-4 text-left text-[14px] font-medium text-[#8c8c8c] whitespace-nowrap">{c}</th>)}
                </tr></thead>
                <tbody>{MOCK_MEMBERS.map((m,i) => <tr key={m.id} className={`hover:bg-[#fafafa] ${i<MOCK_MEMBERS.length-1?"border-b border-[#f0f0f0]":""}`}>
                  <td className="px-5 py-4 text-[16px] font-semibold text-[#1a1a1a]">{m.nickname}</td>
                  <td className="px-5 py-4 text-[16px] text-[#595959]">{m.account}</td>
                  <td className="px-5 py-4 text-[16px] text-[#595959]">{m.email}</td>
                  <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{m.phone}</td>
                  <td className="px-5 py-4"><button onClick={() => onMemberDetail(m)} className="text-[16px] text-[#1677ff] hover:text-[#4096ff] font-medium underline-offset-2 hover:underline transition-colors">{m.deviceCount}</button></td>
                  <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{m.lastAccess}</td>
                  <td className="px-5 py-4"><div className="flex items-center gap-4">
                    {m.editable ? <button title="编辑" onClick={() => { setSel(m); setDTab("settings"); }} className="text-[#1677ff] hover:text-[#4096ff]"><Pencil className="w-4 h-4" /></button>
                    : <button title="暂无权限" className="text-[#d9d9d9] cursor-not-allowed"><Pencil className="w-4 h-4" /></button>}
                    <button title="移除" className="text-[#bfbfbf] hover:text-[#ff4d4f] transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div></td>
                </tr>)}</tbody>
              </table></div>
              <Modal open={showTransfer} onClose={() => { setShowTransfer(false); setTransferTarget(""); }} title="移交项目" maxWidth={500}>
                <div className="px-7 py-6 space-y-5">
                  <div className="bg-[#e6f4ff] border border-[#91caff] rounded px-5 py-4 flex items-start gap-3">
                    <span className="text-[#1677ff] text-[16px] flex-shrink-0 mt-0.5">ℹ</span>
                    <div><span className="text-[16px] font-semibold text-[#1677ff]">提示：</span><span className="text-[16px] text-[#1677ff]">转交后，您将成为管理员。</span></div>
                  </div>
                  <div><label className="block text-[16px] text-[#595959] mb-2">被移交用户</label>
                    <div className="relative">
                      <select value={transferTarget} onChange={e => setTransferTarget(e.target.value)} className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white appearance-none pr-10 text-[#bfbfbf]">
                        <option value="">请选择被移交成员</option>
                        {MOCK_MEMBERS.map(m => <option key={m.id} value={m.id}>{m.nickname}（{m.account}）</option>)}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#8c8c8c] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>
                <div className="px-7 py-5 border-t border-[#f0f0f0] flex justify-end gap-3">
                  <button onClick={() => { setShowTransfer(false); setTransferTarget(""); }} className="px-5 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
                  <button onClick={() => { setShowTransfer(false); setTransferTarget(""); }} disabled={!transferTarget} className="px-5 py-2 bg-[#1677ff] hover:bg-[#4096ff] disabled:bg-[#bae0ff] text-white rounded text-[16px] font-medium transition-colors">确定</button>
                </div>
              </Modal>
            </>}
          </div>}

          {tab === "auth" && <div className="pt-4 pr-6 pb-6 pl-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
              {[
                { icon: Database, label: "设备数量", value: `${project.deviceCount} 台`, iconColor: "#1677ff", iconBg: "#e6f4ff" },
                { icon: Settings, label: "有效期", value: "2026-12-31", iconColor: "#52c41a", iconBg: "#f6ffed" },
                { icon: Key, label: "项目 Key", value: project.key, iconColor: "#fa8c16", iconBg: "#fff7e6", mono: true },
                { icon: Shield, label: "服务器 ID", value: "SRV-CN-BJ-001", iconColor: "#722ed1", iconBg: "#f9f0ff", mono: true },
              ].map((card,i) => {
                const Icon = card.icon;
                return <div key={i} className="border border-[#f0f0f0] rounded-lg p-5 bg-white">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: card.iconBg }}><Icon className="w-5 h-5" style={{ color: card.iconColor }} /></div>
                    <span className="text-[14px] text-[#8c8c8c]">{card.label}</span>
                  </div>
                  <div className={`text-[18px] font-semibold text-[#1a1a1a] truncate ${(card as any).mono?"font-mono text-[14px]":""}`}>{card.value}</div>
                </div>;
              })}
            </div>
            <button onClick={() => setShowAuth(true)} className="px-5 py-2.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium flex items-center gap-2.5 transition-colors"><Shield className="w-5 h-5" />更新授权</button>
            <Modal open={showAuth} onClose={() => setShowAuth(false)} title="更新授权" maxWidth={500}>
              <div className="px-7 py-6"><label className="block text-[16px] text-[#595959] mb-2 font-medium">授权码</label>
              <textarea value={licenseKey} onChange={e => setLicenseKey(e.target.value)} placeholder="请粘贴授权码" rows={5}
                className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] font-mono focus:outline-none focus:border-[#1677ff] bg-white resize-none" /></div>
              <div className="px-7 py-5 border-t border-[#f0f0f0] flex justify-end gap-3">
                <button onClick={() => setShowAuth(false)} className="px-5 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
                <button onClick={() => setShowAuth(false)} className="px-5 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium transition-colors">确认更新</button>
              </div>
            </Modal>
          </div>}
        </div>
      </div>
    </div>
  </div>;
}

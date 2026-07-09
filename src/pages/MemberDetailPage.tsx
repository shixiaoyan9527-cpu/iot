import { useState } from "react";
import { ChevronRight, Plus, Trash2 } from "lucide-react";
import { MOCK_DEVICES } from "../data";
import type { Member, Project } from "../types";

export default function MemberDetailPage({ member, project, onBack }: { member: Member; project: Project; onBack: () => void }) {
  const [tab, setTab] = useState<"devices"|"settings">("devices");
  const [search, setSearch] = useState("");
  const filtered = MOCK_DEVICES.filter(d => d.name.includes(search)).slice(0, Math.max(member.deviceCount, 3));

  return <div className="flex flex-col h-full">
    <div className="bg-white border-b border-[#f0f0f0] px-8 pt-6 pb-0">
      <div className="flex items-center gap-2 text-[16px] text-[#8c8c8c] mb-4">
        <span>物联网</span><ChevronRight className="w-4 h-4" />
        <button onClick={onBack} className="hover:text-[#1677ff] transition-colors">我的项目</button><ChevronRight className="w-4 h-4" />
        <button onClick={onBack} className="hover:text-[#1677ff] transition-colors">{project.name}</button><ChevronRight className="w-4 h-4" />
        <button onClick={onBack} className="hover:text-[#1677ff] transition-colors">项目设置</button><ChevronRight className="w-4 h-4" />
        <span className="text-[#262626]">用户详情</span>
      </div>
      <div className="flex items-center gap-4 mb-4">
        <button onClick={onBack} className="border border-[#d9d9d9] rounded px-4 py-2 text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">返回</button>
        <h1 className="text-[22px] font-bold text-[#1a1a1a]">{member.nickname}</h1>
      </div>
      <p className="text-[16px] text-[#8c8c8c] mb-4">用户ID: {member.id.replace("m","18")}</p>
      <div className="flex gap-0">
        {(["devices","settings"] as const).map(t => <button key={t} onClick={() => setTab(t)}
          className={`px-5 py-3 text-[16px] font-medium transition-colors ${tab===t?"text-[#1677ff] shadow-[inset_0_-3px_0_0_#1677ff]":"text-[#595959] hover:text-[#1677ff]"}`}>{t==="devices"?"关联设备":"设置"}</button>)}
      </div>
    </div>
    <div className="flex-1 overflow-y-auto bg-[#f0f2f5]">
      {tab === "devices" ? <div className="pt-4 pr-6 pb-6 pl-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center border border-[#d9d9d9] rounded overflow-hidden text-[16px] bg-white">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索设备名称" className="px-4 py-2 w-[220px] focus:outline-none bg-white text-[16px]" />
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium flex items-center gap-2 transition-colors"><Plus className="w-4 h-4" />添加关联设备</button>
            <button className="px-4 py-2 border border-[#ffccc7] text-[#ff4d4f] hover:bg-[#fff2f0] rounded text-[16px] flex items-center gap-2 transition-colors bg-white"><Trash2 className="w-4 h-4" />移除关联设备</button>
          </div>
        </div>
        <div className="bg-white rounded border border-[#f0f0f0]"><div className="overflow-x-auto"><table className="w-full">
          <thead><tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
            <th className="w-12 px-5 py-4"><input type="checkbox" className="w-4 h-4 accent-[#1677ff]" /></th>
            {["设备名称","设备类型","设备活跃时间","关联时间"].map(c => <th key={c} className="px-5 py-4 text-left text-[14px] font-medium text-[#8c8c8c] whitespace-nowrap">{c}</th>)}
          </tr></thead>
          <tbody>{filtered.map((d,i) => <tr key={d.id} className={`hover:bg-[#fafafa] transition-colors ${i<filtered.length-1?"border-b border-[#f0f0f0]":""}`}>
            <td className="px-5 py-4"><input type="checkbox" className="w-4 h-4 accent-[#1677ff]" /></td>
            <td className="px-5 py-4"><button className="text-[16px] text-[#1677ff] hover:text-[#4096ff] text-left font-medium">{d.name}</button></td>
            <td className="px-5 py-4 text-[16px] text-[#595959]">{d.product}</td>
            <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{d.lastOnline}</td>
            <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{d.lastOnline}</td>
          </tr>)}</tbody>
        </table></div>
        <div className="flex items-center justify-between px-5 py-4 border-t border-[#f0f0f0]">
          <span className="text-[16px] text-[#8c8c8c]">共 {member.deviceCount} 条</span>
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center text-[#8c8c8c] bg-white disabled:opacity-30" disabled><ChevronRight className="w-4 h-4 rotate-180" /></button>
            <button className="w-8 h-8 border border-[#1677ff] bg-[#1677ff] text-white rounded flex items-center justify-center text-[16px] font-medium">1</button>
            <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white"><ChevronRight className="w-4 h-4" /></button>
            <select className="border border-[#d9d9d9] rounded px-3 py-2 text-[16px] text-[#595959] focus:outline-none bg-white"><option>10 条/页</option><option>20 条/页</option></select>
          </div>
        </div></div>
      </div> : <div className="pt-4 pr-6 pb-6 pl-6">
        <div className="bg-white rounded border border-[#f0f0f0] p-8 max-w-[520px]">
          <div className="space-y-5">
            {[{ label: "昵称", value: member.nickname }, { label: "账号", value: member.account }, { label: "邮箱", value: member.email }, { label: "手机号", value: member.phone }].map(r => <div key={r.label} className="flex items-center gap-5">
              <div className="w-[80px] text-[16px] font-medium text-[#1a1a1a] text-right flex-shrink-0">{r.label}</div>
              <input defaultValue={r.value} className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" />
            </div>)}
            <div className="flex items-center gap-5 pt-3"><div className="w-[80px]" /><button className="px-5 py-2.5 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium transition-colors">保存</button></div>
          </div>
        </div>
      </div>}
    </div>
  </div>;
}

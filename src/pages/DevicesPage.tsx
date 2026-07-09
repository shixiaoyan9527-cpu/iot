import { useState } from "react";
import { Search, RotateCcw, Plus, Upload, Download, Pencil, Copy, Settings, Trash2, ChevronRight, List, LayoutGrid } from "lucide-react";
import Breadcrumb from "../components/shared/Breadcrumb";
import StatusBadge from "../components/shared/StatusBadge";
import { MOCK_DEVICES } from "../data";
import type { Project } from "../types";

export default function DevicesPage({ project, onBack }: { project: Project; onBack: () => void }) {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list"|"grid">("list");
  const filtered = MOCK_DEVICES.filter(d => d.name.includes(search));
  return (
    <div className="pt-4 pr-6 pb-6 pl-6">
      <Breadcrumb items={[{ label: "物联网" }, { label: "我的项目", onClick: onBack }, { label: project.name }, { label: "设备列表" }]} />
      <div className="grid grid-cols-4 gap-4 mb-4">
        {[
          { label: "设备总数", value: MOCK_DEVICES.length, color: "#1677ff", bg: "#e6f4ff" },
          { label: "在线设备", value: MOCK_DEVICES.filter(d => d.status === "online").length, color: "#52c41a", bg: "#f6ffed" },
          { label: "离线设备", value: MOCK_DEVICES.filter(d => d.status === "offline").length, color: "#8c8c8c", bg: "#fafafa" },
          { label: "告警设备", value: MOCK_DEVICES.filter(d => d.status === "alert").length, color: "#ff4d4f", bg: "#fff2f0" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded border border-[#f0f0f0] px-5 py-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
              <span className="text-[24px] font-bold" style={{ color: s.color }}>{s.value}</span>
            </div>
            <span className="text-[16px] text-[#8c8c8c]">{s.label}</span>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-t border border-[#f0f0f0] px-5 py-4 flex items-center gap-3 flex-wrap">
        <div className="flex items-center border border-[#d9d9d9] rounded overflow-hidden text-[16px]">
          <select className="px-4 py-2 bg-[#fafafa] border-r border-[#d9d9d9] text-[#595959] focus:outline-none"><option>设备名称</option><option>设备类型</option><option>设备状态</option></select>
          <select className="px-4 py-2 bg-white border-r border-[#d9d9d9] text-[#595959] focus:outline-none"><option>包含</option><option>等于</option></select>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="请输入关键词" className="px-4 py-2 w-[180px] focus:outline-none bg-white text-[16px]" />
        </div>
        <button onClick={() => setSearch("")} className="px-4 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-2 bg-white transition-colors"><RotateCcw className="w-4 h-4" />重置</button>
        <button className="px-4 py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[16px] font-medium flex items-center gap-2 transition-colors"><Search className="w-4 h-4" />搜索</button>
        <span className="text-[16px] text-[#1677ff] hover:text-[#4096ff] flex items-center gap-1.5 cursor-pointer ml-1">更多筛选 <ChevronRight className="w-4 h-4" /></span>
      </div>
      <div className="bg-white rounded-b border border-t-0 border-[#f0f0f0]">
        <div className="flex items-center gap-3 px-5 py-3 border-b border-[#f0f0f0]">
          {[{ icon: Plus, label: "新增" }, { icon: Upload, label: "导入" }, { icon: Download, label: "导出" }].map(b => (
            <button key={b.label} className="px-4 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] flex items-center gap-2 bg-white transition-colors"><b.icon className="w-4 h-4" />{b.label}</button>))}
          <div className="flex-1" />
          <div className="flex border border-[#d9d9d9] rounded overflow-hidden">
            <button onClick={() => setViewMode("list")} className={`p-2 transition-colors ${viewMode === "list" ? "bg-[#e6f4ff] text-[#1677ff]" : "bg-white text-[#8c8c8c] hover:bg-[#f5f5f5]"}`}><List className="w-4.5 h-4.5" /></button>
            <button onClick={() => setViewMode("grid")} className={`p-2 border-l border-[#d9d9d9] transition-colors ${viewMode === "grid" ? "bg-[#e6f4ff] text-[#1677ff]" : "bg-white text-[#8c8c8c] hover:bg-[#f5f5f5]"}`}><LayoutGrid className="w-4.5 h-4.5" /></button>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full">
          <thead><tr className="bg-[#fafafa] border-b border-[#f0f0f0]">
            {["设备名称","设备状态","设备类型","所属产品","最后上线时间","操作"].map(col => <th key={col} className="px-5 py-4 text-left text-[14px] font-medium text-[#8c8c8c] whitespace-nowrap">{col}</th>)}
          </tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={6} className="px-5 py-20 text-center text-[16px] text-[#bfbfbf]">暂无设备</td></tr> :
              filtered.map((d, i) => <tr key={d.id} className={`hover:bg-[#fafafa] transition-colors ${i < filtered.length - 1 ? "border-b border-[#f0f0f0]" : ""}`}>
                <td className="px-5 py-4 text-[16px] font-medium text-[#262626]">{d.name}</td>
                <td className="px-5 py-4"><StatusBadge status={d.status} /></td>
                <td className="px-5 py-4 text-[16px] text-[#595959]">{d.type}</td>
                <td className="px-5 py-4 text-[16px] text-[#595959]">{d.product}</td>
                <td className="px-5 py-4 text-[16px] text-[#8c8c8c]">{d.lastOnline}</td>
                <td className="px-5 py-4"><div className="flex items-center gap-4 text-[#bfbfbf]">
                  <button className="hover:text-[#1677ff] transition-colors" title="编辑"><Pencil className="w-4 h-4" /></button>
                  <button className="hover:text-[#1677ff] transition-colors" title="复制"><Copy className="w-4 h-4" /></button>
                  <button className="hover:text-[#1677ff] transition-colors" title="下发"><Download className="w-4 h-4" /></button>
                  <button className="hover:text-[#1677ff] transition-colors" title="配置"><Settings className="w-4 h-4" /></button>
                  <button className="hover:text-[#ff4d4f] transition-colors" title="删除"><Trash2 className="w-4 h-4" /></button>
                </div></td>
              </tr>)}
          </tbody>
        </table></div>
        <div className="flex items-center justify-between px-5 py-4 border-t border-[#f0f0f0]">
          <span className="text-[16px] text-[#8c8c8c]">第 1 - {filtered.length} 条 / 共 {filtered.length} 条</span>
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center text-[#8c8c8c] bg-white disabled:opacity-30" disabled><ChevronRight className="w-4 h-4 rotate-180" /></button>
            <button className="w-8 h-8 border border-[#1677ff] bg-[#1677ff] text-white rounded flex items-center justify-center text-[16px] font-medium">1</button>
            <button className="w-8 h-8 border border-[#d9d9d9] rounded flex items-center justify-center text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white"><ChevronRight className="w-4 h-4" /></button>
            <select className="border border-[#d9d9d9] rounded px-3 py-2 text-[16px] text-[#595959] focus:outline-none bg-white"><option>12 条/页</option><option>20 条/页</option><option>50 条/页</option></select>
          </div>
        </div>
      </div>
    </div>
  );
}

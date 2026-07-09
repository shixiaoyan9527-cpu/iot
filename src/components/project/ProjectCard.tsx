import { Plus } from "lucide-react";
import type { Project } from "../../types";

export function ProjectCard({ project, onEnter }: { project: Project; onEnter: () => void }) {
  return (
    <div onClick={onEnter} className="bg-white border border-[#e8e8e8] rounded-lg p-6 cursor-pointer hover:shadow-md hover:border-[#91caff] transition-all group">
      <div className="flex items-start justify-between mb-5">
        <span className="text-[18px] font-semibold text-[#262626] group-hover:text-[#1677ff] transition-colors leading-tight">{project.name}</span>
        <span className="text-[13px] text-[#bfbfbf] font-mono ml-2 flex-shrink-0">{project.key}</span>
      </div>
      <div className="flex items-center mb-5">
        <div className="flex-1 text-center border-r border-[#f0f0f0]">
          <div className="text-[32px] font-semibold text-[#262626] leading-none mb-1.5">{project.deviceCount}</div>
          <div className="text-[14px] text-[#8c8c8c]">设备</div>
        </div>
        <div className="flex-1 text-center">
          <div className="text-[32px] font-semibold text-[#262626] leading-none mb-1.5">{project.memberCount}</div>
          <div className="text-[14px] text-[#8c8c8c]">成员</div>
        </div>
      </div>
      <div className="pt-4 border-t border-[#f5f5f5] opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={e => { e.stopPropagation(); onEnter(); }}
          className="w-full py-2 bg-[#1677ff] hover:bg-[#4096ff] text-white rounded text-[14px] font-medium transition-colors">进入项目</button>
      </div>
    </div>
  );
}

export function CreateCard({ onClick }: { onClick: () => void }) {
  return (
    <div onClick={onClick} className="bg-white border border-[#e8e8e8] border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#1677ff] hover:bg-[#fafeff] transition-all min-h-[148px] gap-3">
      <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#91caff] flex items-center justify-center">
        <Plus className="w-6 h-6 text-[#1677ff]" />
      </div>
      <span className="text-[16px] text-[#1677ff]">点击此处创建项目</span>
    </div>
  );
}

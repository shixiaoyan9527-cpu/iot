import { useState } from "react";
import { Radio, Bot } from "lucide-react";
import HeaderRight from "../components/shared/HeaderRight";
import CreateProjectModal from "../components/project/CreateProjectModal";
import { ProjectCard, CreateCard } from "../components/project/ProjectCard";
import type { Project } from "../types";

export default function ProjectsPage({ projects, onEnter, onManage, onCreate, onLogout }: {
  projects: Project[]; onEnter: (p: Project) => void; onManage: (p: Project) => void;
  onCreate: (name: string, desc: string) => void; onLogout: () => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const owned = projects.filter(p => p.owned);
  const joined = projects.filter(p => !p.owned);
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="h-14 bg-white border-b border-[#f0f0f0] flex items-center px-8 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-9 h-9 bg-[#1677ff] rounded-lg flex items-center justify-center"><Radio className="w-5 h-5 text-white" /></div>
          <span className="text-[18px] font-bold text-[#1677ff] tracking-wide">星纵物联AIOT平台</span>
        </div>
        <HeaderRight onLogout={onLogout} />
      </header>
      <main className="flex-1 pt-4 pr-6 pb-6 pl-6 max-w-[1500px] w-full mx-auto">
        <div className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[22px] font-semibold text-[#262626]">我创建的项目</h2>
            <button className="text-[16px] text-[#8c8c8c] border border-[#e8e8e8] rounded px-4 py-1.5 hover:border-[#d9d9d9] hover:text-[#595959] bg-white transition-colors">排序</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            <CreateCard onClick={() => setShowModal(true)} />
            {owned.map(p => <ProjectCard key={p.id} project={p} onEnter={() => onEnter(p)} />)}
          </div>
        </div>
        {joined.length > 0 && <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[22px] font-semibold text-[#262626]">我加入的项目</h2>
            <button className="text-[16px] text-[#8c8c8c] border border-[#e8e8e8] rounded px-4 py-1.5 hover:border-[#d9d9d9] hover:text-[#595959] bg-white transition-colors">排序</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {joined.map(p => <ProjectCard key={p.id} project={p} onEnter={() => onEnter(p)} />)}
          </div>
        </div>}
      </main>
      <footer className="pr-6 pb-6 pl-6 flex justify-end">
        <button className="w-11 h-11 rounded-full bg-[#1677ff] flex items-center justify-center shadow-lg hover:bg-[#4096ff] transition-colors"><Bot className="w-5 h-5 text-white" /></button>
      </footer>
      <CreateProjectModal open={showModal} onClose={() => setShowModal(false)} onSubmit={(n, d) => { onCreate(n, d); setShowModal(false); }} />
    </div>
  );
}

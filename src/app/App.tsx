import { useState } from "react";
import LoginPage from "../pages/LoginPage";
import ProjectsPage from "../pages/ProjectsPage";
import DevicesPage from "../pages/DevicesPage";
import ProjectMgmtPage from "../pages/ProjectMgmtPage";
import MemberDetailPage from "../pages/MemberDetailPage";
import SystemPage from "../pages/SystemPage";
import ProjectShell from "../layouts/ProjectShell";
import { genKey } from "../utils";
import { INITIAL_PROJECTS } from "../data";
import type { View, Project, Member } from "../types";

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

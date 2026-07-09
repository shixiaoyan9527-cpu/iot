export type View = "login" | "projects" | "devices" | "project-mgmt" | "member-detail" | "system";

export interface Project {
  id: string; name: string; description: string; key: string;
  deviceCount: number; memberCount: number; onlineCount: number;
  createdAt: string; updatedAt: string; owned: boolean;
}

export interface Device {
  id: string; name: string; status: "online" | "offline" | "alert";
  type: string; product: string; lastOnline: string;
}

export interface Member {
  id: string; nickname: string; account: string; email: string;
  phone: string; deviceCount: number; lastAccess: string; editable: boolean;
}

export type DeployType = "local" | "cloud";

export interface AuthProject {
  id: string; projectName: string; projectKey: string; serverId: string;
  deployType: DeployType; deviceUsed: number; deviceLimit: number;
  authDate: string; endDate: string; licenseKey: string;
}

export type SidebarEntry =
  | { type: "item"; icon: React.ElementType; label: string; key: string }
  | { type: "group"; icon: React.ElementType; label: string; key: string; children: { icon: React.ElementType; label: string; key: string }[] };

export type Lang = "zh" | "en";

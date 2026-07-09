import { useState } from "react";
import { Shield } from "lucide-react";
import Modal from "../shared/Modal";
import { generateLicenseKey } from "../../utils";
import type { DeployType } from "../../types";

interface AuthEditModalProps {
  open: boolean; editingId: string | null;
  initial: { projectName: string; projectKey: string; deployType: DeployType; serverId: string; deviceLimit: string; authDate: string; endDate: string; licenseKey: string };
  onClose: () => void;
  onSubmit: (d: AuthEditModalProps["initial"]) => void;
}

export default function AuthEditModal({ open, editingId, initial, onClose, onSubmit }: AuthEditModalProps) {
  const [f, setF] = useState(initial);
  if (open && f.projectName !== initial.projectName && initial.projectName) setF(initial);
  const isEdit = !!editingId;

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "编辑授权" : "新增授权"} maxWidth={600}>
      <div className="px-7 py-6 space-y-5">
        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-[16px] text-[#595959] mb-2 font-medium">项目名称 <span className="text-[#ff4d4f]">*</span></label>
            <input autoFocus value={f.projectName} onChange={e => setF(n => ({ ...n, projectName: e.target.value }))} placeholder="请输入项目名称"
              className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" />
          </div>
          <div>
            <label className="block text-[16px] text-[#595959] mb-2 font-medium">项目 Key <span className="text-[#ff4d4f]">*</span></label>
            <input value={f.projectKey} onChange={e => setF(n => ({ ...n, projectKey: e.target.value }))} placeholder="请输入项目 Key"
              className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] font-mono focus:outline-none focus:border-[#1677ff] bg-white placeholder:text-[#bfbfbf]" />
          </div>
        </div>
        <div>
          <label className="block text-[16px] text-[#595959] mb-2 font-medium">部署方式</label>
          <div className="flex gap-3">
            {(["local","cloud"] as const).map(opt => (
              <button key={opt} onClick={() => setF(n => ({ ...n, deployType: opt, serverId: opt === "cloud" ? "SRV-CLOUD-001" : "" }))}
                className={`px-5 py-2.5 border rounded text-[16px] font-medium transition-colors ${f.deployType === opt ? "border-[#1677ff] bg-[#e6f4ff] text-[#1677ff]" : "border-[#d9d9d9] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white"}`}>
                {opt === "local" ? "本地部署" : "云平台"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[16px] text-[#595959] mb-2 font-medium">服务器 ID <span className="text-[#ff4d4f]">*</span></label>
          <input value={f.serverId} onChange={e => setF(n => ({ ...n, serverId: e.target.value }))} placeholder="如 SRV-CN-BJ-001"
            className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" />
        </div>
        <div className="grid grid-cols-3 gap-5">
          <div>
            <label className="block text-[16px] text-[#595959] mb-2 font-medium">授权数量 <span className="text-[#ff4d4f]">*</span></label>
            <input type="number" value={f.deviceLimit} onChange={e => setF(n => ({ ...n, deviceLimit: e.target.value }))} placeholder="如 100"
              className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" />
          </div>
          <div>
            <label className="block text-[16px] text-[#595959] mb-2 font-medium">授权日期</label>
            <input type="date" value={f.authDate} onChange={e => setF(n => ({ ...n, authDate: e.target.value }))}
              className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] text-[#595959] focus:outline-none focus:border-[#1677ff] bg-white" />
          </div>
          <div>
            <label className="block text-[16px] text-[#595959] mb-2 font-medium">到期时间</label>
            <input type="date" value={f.endDate} onChange={e => setF(n => ({ ...n, endDate: e.target.value }))}
              className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] text-[#595959] focus:outline-none focus:border-[#1677ff] bg-white" />
          </div>
        </div>
        <div>
          <label className="block text-[16px] text-[#595959] mb-2 font-medium">授权码</label>
          <div className="flex gap-3">
            <input value={f.licenseKey} readOnly placeholder="点击右侧按钮生成"
              className="flex-1 border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] font-mono text-[#595959] focus:outline-none bg-[#fafafa] placeholder:text-[#bfbfbf]" />
            <button onClick={() => { if (f.serverId.trim()) setF(n => ({ ...n, licenseKey: generateLicenseKey(f.serverId.trim()) })); }}
              disabled={!f.serverId.trim()}
              className="px-4 py-2.5 border border-[#1677ff] text-[#1677ff] hover:bg-[#e6f4ff] disabled:border-[#d9d9d9] disabled:text-[#bfbfbf] disabled:hover:bg-white rounded text-[16px] font-medium transition-colors flex items-center gap-2 whitespace-nowrap bg-white">
              <Shield className="w-4 h-4" />{isEdit ? "更新授权码" : "生成授权码"}
            </button>
          </div>
        </div>
      </div>
      <div className="px-7 py-5 border-t border-[#f0f0f0] flex justify-end gap-3">
        <button onClick={onClose} className="px-5 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
        <button onClick={() => { if (f.projectName.trim() && f.projectKey.trim() && f.serverId.trim() && f.deviceLimit) onSubmit(f); }}
          disabled={!f.projectName.trim() || !f.projectKey.trim() || !f.serverId.trim() || !f.deviceLimit}
          className="px-5 py-2 bg-[#1677ff] hover:bg-[#4096ff] disabled:bg-[#bae0ff] text-white rounded text-[16px] font-medium transition-colors">确认</button>
      </div>
    </Modal>
  );
}

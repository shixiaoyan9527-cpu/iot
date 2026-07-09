import { useState } from "react";
import Modal from "../shared/Modal";

export default function CreateProjectModal({ open, onClose, onSubmit }: {
  open: boolean; onClose: () => void; onSubmit: (name: string, desc: string) => void;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  return (
    <Modal open={open} onClose={onClose} title="创建项目" maxWidth={500}>
      <div className="px-7 py-6 space-y-5">
        <div>
          <label className="block text-[16px] text-[#595959] mb-2 font-medium">项目名称 <span className="text-[#ff4d4f]">*</span></label>
          <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="请输入项目名称"
            className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white" />
        </div>
        <div>
          <label className="block text-[16px] text-[#595959] mb-2 font-medium">项目描述</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="请输入项目描述（选填）" rows={3}
            className="w-full border border-[#d9d9d9] rounded px-4 py-2.5 text-[16px] focus:outline-none focus:border-[#1677ff] bg-white resize-none" />
        </div>
        <p className="text-[14px] text-[#8c8c8c]">创建后将自动生成唯一的项目 Key</p>
      </div>
      <div className="px-7 py-5 border-t border-[#f0f0f0] flex justify-end gap-3">
        <button onClick={onClose} className="px-5 py-2 border border-[#d9d9d9] rounded text-[16px] text-[#595959] hover:border-[#1677ff] hover:text-[#1677ff] bg-white transition-colors">取消</button>
        <button onClick={() => { if (name.trim()) { onSubmit(name.trim(), desc.trim()); setName(""); setDesc(""); } }}
          disabled={!name.trim()} className="px-5 py-2 bg-[#1677ff] hover:bg-[#4096ff] disabled:bg-[#bae0ff] text-white rounded text-[16px] font-medium transition-colors">创建</button>
      </div>
    </Modal>
  );
}

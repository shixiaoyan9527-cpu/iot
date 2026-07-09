import { useState } from "react";
import { Radio } from "lucide-react";

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [u, setU] = useState("admin");
  const [p, setP] = useState("password");
  return (
    <div className="min-h-screen bg-[#f0f2f5] flex items-center justify-center">
      <div className="bg-white rounded-lg shadow border border-[#f0f0f0] w-[420px] p-10">
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-10 h-10 bg-[#1677ff] rounded-lg flex items-center justify-center"><Radio className="w-5 h-5 text-white" /></div>
          <span className="text-[24px] font-bold text-[#1677ff] tracking-wide">星纵物联AIOT平台</span>
        </div>
        <div className="space-y-5">
          <div>
            <label className="block text-[16px] text-[#595959] mb-2 font-medium">账号</label>
            <input value={u} onChange={e => setU(e.target.value)}
              className="w-full border border-[#d9d9d9] rounded px-4 py-3 text-[16px] focus:outline-none focus:border-[#1677ff] focus:ring-1 focus:ring-[#1677ff] bg-white" />
          </div>
          <div>
            <label className="block text-[16px] text-[#595959] mb-2 font-medium">密码</label>
            <input type="password" value={p} onChange={e => setP(e.target.value)}
              onKeyDown={e => e.key === "Enter" && onLogin()}
              className="w-full border border-[#d9d9d9] rounded px-4 py-3 text-[16px] focus:outline-none focus:border-[#1677ff] focus:ring-1 focus:ring-[#1677ff] bg-white" />
          </div>
          <button onClick={onLogin} className="w-full bg-[#1677ff] hover:bg-[#4096ff] text-white rounded py-3 text-[16px] font-medium transition-colors mt-3">登 录</button>
        </div>
      </div>
    </div>
  );
}

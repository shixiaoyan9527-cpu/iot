import { useState, useRef } from "react";
import { Bell, ChevronDown, Check, User, LogOut, UserCircle, BookOpen, Smartphone, Globe } from "lucide-react";
import { useClickOutside } from "../../hooks";
import type { Lang } from "../../types";
import { LANG_LABELS } from "../../constants";

export default function HeaderRight({ onLogout }: { onLogout: () => void }) {
  const [lang, setLang] = useState<Lang>("zh");
  const [showLang, setShowLang] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const lr = useRef<HTMLDivElement>(null), mr = useRef<HTMLDivElement>(null), ar = useRef<HTMLDivElement>(null);
  useClickOutside(lr, () => setShowLang(false));
  useClickOutside(mr, () => setShowMobile(false));
  useClickOutside(ar, () => setShowAvatar(false));

  return (
    <div className="flex items-center gap-5 px-5">
      <button className="text-[#595959] hover:text-[#1677ff] transition-colors"><Bell className="w-4.5 h-4.5" /></button>
      <div ref={mr} className="relative">
        <button onClick={() => { setShowMobile(v => !v); setShowLang(false); setShowAvatar(false); }}
          className="flex items-center gap-1.5 text-[16px] text-[#595959] hover:text-[#1677ff] transition-colors">
          <Smartphone className="w-4 h-4" /><span>移动端</span><ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMobile ? "rotate-180" : ""}`} />
        </button>
        {showMobile && (
          <div className="absolute right-0 top-full mt-2 bg-white border border-[#f0f0f0] rounded-lg shadow-lg p-5 z-50 w-[180px]">
            <div className="text-[14px] text-[#8c8c8c] text-center mb-3">扫码下载 App</div>
            <div className="w-[130px] h-[130px] mx-auto bg-[#f5f5f5] rounded flex items-center justify-center border border-[#f0f0f0]">
              <div className="grid grid-cols-5 gap-0.5 p-2 w-full h-full">
                {Array.from({ length: 25 }).map((_, i) => <div key={i} className={`rounded-sm ${[0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24,7,12,17,6,8,11,13,16,18][i] % 3 === 0 ? "bg-[#262626]" : "bg-transparent"}`} />)}
              </div>
            </div>
            <div className="text-[12px] text-[#8c8c8c] text-center mt-2">微信小程序</div>
          </div>
        )}
      </div>
      <div ref={lr} className="relative">
        <button onClick={() => { setShowLang(v => !v); setShowMobile(false); setShowAvatar(false); }}
          className="flex items-center gap-1.5 text-[16px] text-[#595959] hover:text-[#1677ff] transition-colors">
          <Globe className="w-4 h-4" /><span>{LANG_LABELS[lang]}</span><ChevronDown className={`w-3.5 h-3.5 transition-transform ${showLang ? "rotate-180" : ""}`} />
        </button>
        {showLang && (
          <div className="absolute right-0 top-full mt-2 w-[120px] bg-white border border-[#f0f0f0] rounded-lg shadow-lg py-1.5 z-50">
            {(["zh","en"] as Lang[]).map(l => (
              <button key={l} onClick={() => { setLang(l); setShowLang(false); }}
                className={`w-full flex items-center justify-between px-5 py-2.5 text-[16px] transition-colors ${lang === l ? "text-[#1677ff] bg-[#e6f4ff]" : "text-[#595959] hover:bg-[#f5f5f5]"}`}>
                {LANG_LABELS[l]}{lang === l && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={ar} className="relative">
        <button onClick={() => { setShowAvatar(v => !v); setShowLang(false); setShowMobile(false); }}
          className="flex items-center gap-2 text-[#595959] hover:text-[#262626] transition-colors">
          <div className="w-8 h-8 rounded-full bg-[#1677ff] flex items-center justify-center"><User className="w-4 h-4 text-white" /></div>
          <span className="text-[16px]">游客</span><ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAvatar ? "rotate-180" : ""}`} />
        </button>
        {showAvatar && (
          <div className="absolute right-0 top-full mt-2 w-[180px] bg-white border border-[#f0f0f0] rounded-lg shadow-lg py-1.5 z-50">
            <div className="px-5 py-3 border-b border-[#f5f5f5]"><div className="text-[16px] font-medium text-[#262626]">游客</div><div className="text-[12px] text-[#8c8c8c] truncate">233233@example.com</div></div>
            {[{ icon: UserCircle, label: "个人中心" }, { icon: BookOpen, label: "文档中心" }].map(item => (
              <button key={item.label} onClick={() => setShowAvatar(false)}
                className="w-full flex items-center gap-3 px-5 py-2.5 text-[16px] text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626] transition-colors"><item.icon className="w-4 h-4 text-[#8c8c8c]" />{item.label}</button>
            ))}
            <div className="border-t border-[#f5f5f5] mt-1.5 pt-1.5">
              <button onClick={onLogout} className="w-full flex items-center gap-3 px-5 py-2.5 text-[16px] text-[#ff4d4f] hover:bg-[#fff2f0] transition-colors"><LogOut className="w-4 h-4" />退出登录</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

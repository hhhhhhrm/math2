/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  MessageSquare, 
  Sparkles, 
  Bot, 
  User, 
  HelpCircle, 
  Loader2, 
  AlertCircle,
  Hash,
  Smile,
  Paperclip,
  PhoneCall,
  Heart,
  X
} from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "advisor";
  content: string;
  timestamp: string;
  imageContent?: string;
}

export function AITutorChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "advisor",
      content: "同学，你好！我是你的考研数学二 AI 专属学长 🎓。数常、行列式、重积分、特解... 任何数二大纲里的拦路虎都可以发给我。我会用最生动通俗的方式拆解定理给你听！让我们离 115+ / 135+ 目标更进一步！",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [calling, setCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom helper
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Pre-set math prompt helper chips
  const mathPrompts = [
    { title: "数二概率建议", prompt: "数二为什么不考概率论？大纲差异和精力分配有什么门道？" },
    { title: "快速看穿不可导点", prompt: "对于绝对值连乘式 f(x)=|x(x-1)(x-2)|，有什么3秒判断可导性的秒杀神技？" },
    { title: "伴随矩阵大考点", prompt: "请帮我系统整理伴随矩阵 A*、特征值、逆矩阵 A^-1 在大纲中的经典复合公式。" },
    { title: "二次型正定防雷", prompt: "赫尔维茨定理判定二次型正定时，求对称矩阵最容易踩什么坑？" },
  ];

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (trimmed === "" || loading) return;

    // Adjust user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString(),
      imageContent: selectedImage || undefined
    };
    setSelectedImage(null);

    const updatedMsgs = [...messages, userMsg];
    setMessages(updatedMsgs);
    setInputText("");
    setLoading(true);
    setErrorText("");

    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMsgs })
      });
      const data = await response.json();
      
      if (data.success) {
        const advisorMsg: Message = {
          id: `advisor-${Date.now()}`,
          sender: "advisor",
          content: data.reply,
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages(prev => [...prev, advisorMsg]);
      } else {
        throw new Error(data.error || "获取回复失败");
      }
    } catch (err: any) {
      console.error(err);
      setErrorText("云端导师在演算草稿纸，有点延迟，请稍后重发。以下是本地小抄：数二核心是微积分和线性代数哦。");
      
      // Fallback response
      const fallbackReply: Message = {
        id: `advisor-fallback-${Date.now()}`,
        sender: "advisor",
        content: `抱歉同学！刚才网络演算波动较大，但我知道你在复习数学二！\n\n大纲小叮咛：记住！数二不考概率论（概率是数一和数三范围），请把复习精力100%锁死在《高等数学》（极限、一元微积分、常微分方程）和《线性代数》（阶行列式、线性方程组和二次型）上。每天务必抽 20-30 分钟动笔演算错题，不要光眼看，动笔才是高分王道！有什么定理需要我帮你列出来吗？`,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, fallbackReply]);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCallBoyfriend = async () => {
    if (calling) return;
    setCalling(true);
    setCallStatus("正在发送爱心电波...");
    
    try {
      const res = await fetch("/api/notify-boyfriend", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setCallStatus("已成功通知！(冷却60秒)");
        setTimeout(() => {
          setCalling(false);
          setCallStatus(null);
        }, 60000);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setCallStatus("呼叫失败，请检查配置！");
      setTimeout(() => {
        setCalling(false);
        setCallStatus(null);
      }, 5000);
    }
  };

  // Render markdown with custom simplified block formatting
  const renderMessageContent = (text: string) => {
    return (
      <div className="space-y-2 text-xs leading-relaxed overflow-x-auto select-all markdown-body">
        {text.split("\n").map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith("###")) {
            return <h3 key={idx} className="font-bold text-slate-800 border-b border-slate-100 pb-0.5 mt-2">{trimmed.replace("###", "").trim()}</h3>;
          }
          if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
            return <h4 key={idx} className="font-bold text-indigo-950 mt-3">{trimmed.replace(/^[#\s]+/, "").trim()}</h4>;
          }
          if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
            return (
              <ul key={idx} className="list-disc pl-4 my-0.5 text-[11px] text-slate-600">
                <li>{renderLineWithBold(trimmed.substring(1).trim())}</li>
              </ul>
            );
          }
          if (trimmed.startsWith(">")) {
            return (
              <div key={idx} className="border-l-2 border-indigo-500 bg-indigo-50/50 p-2 rounded-r my-2 text-[10px] text-slate-500 italic">
                {trimmed.replace(">", "").trim()}
              </div>
            );
          }
          if (trimmed === "") return <div key={idx} className="h-1" />;
          return <p key={idx} className="text-[11px] text-slate-600 my-0.5">{renderLineWithBold(trimmed)}</p>;
        })}
      </div>
    );
  };

  const renderLineWithBold = (line: string) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    if (parts.length === 1) return line;
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-slate-900 font-semibold">{part}</strong> : part);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[580px] bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
      
      {/* Side menu with template question prompt chips */}
      <div id="ai-chat-quick-menu" className="hidden lg:block lg:col-span-1 border-r border-slate-100 p-4.5 bg-slate-50/50 h-full overflow-y-auto space-y-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">快捷核心考点点播</span>
          <p className="text-[11px] text-slate-500 leading-normal mt-1">点击右下方卡片可一键发送提问，快速从AI学长处获得经典考点总结：</p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {mathPrompts.map((item, idx) => (
            <button
              key={idx}
              id={`quick-chip-${idx}`}
              onClick={() => handleSendMessage(item.prompt)}
              className="text-left p-3 rounded-xl border border-slate-200/60 bg-white hover:border-blue-400 hover:text-blue-900 text-[11px] text-slate-600 transition-all shadow-2xs hover:shadow-xs group cursor-pointer"
            >
              <span className="font-semibold text-slate-800 flex items-center gap-1 group-hover:text-blue-900 mb-1">
                <Hash className="w-3 h-3 text-blue-500" />
                {item.title}
              </span>
              <p className="line-clamp-2 text-slate-500 leading-normal text-[10px] font-sans">
                {item.prompt}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main chat interface panel */}
      <div className="lg:col-span-3 flex flex-col justify-between h-full bg-white relative">
        
        {/* Header toolbar */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">wyl专属AI学长 (24小时在线)</h4>
              <p className="text-[10px] text-rose-500 flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span> 
                永远对 wyl 充满耐心的解题机器
              </p>
            </div>
          </div>
          <button 
            onClick={handleCallBoyfriend}
            disabled={calling}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold rounded-lg transition-colors ${
              calling ? "bg-slate-100 text-slate-400 cursor-not-allowed" : "bg-rose-100 hover:bg-rose-200 text-rose-700 cursor-pointer"
            }`}
          >
            {calling ? <Loader2 className="w-3 h-3 animate-spin" /> : <PhoneCall className="w-3 h-3" />}
            {callStatus || "AI都不会？呼叫男朋友！"}
          </button>
        </div>

        {/* Scrollable messages panel */}
        <div id="ai-chat-scroller" className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[420px]">
          {messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Avatar */}
                <div className={`w-7.5 h-7.5 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold ${
                  isUser ? "bg-blue-600 text-white" : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                }`}>
                  {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>

                {/* Bubble details */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl shadow-2xs border ${
                    isUser 
                      ? "bg-blue-600 border-blue-600 text-white rounded-tr-none" 
                      : "bg-indigo-50/30 border-slate-100 rounded-tl-none text-slate-800"
                  }`}>
                    {isUser ? (
                      <div className="space-y-2">
                        {msg.imageContent && (
                          <img src={msg.imageContent} alt="Uploaded" className="max-w-[200px] max-h-[200px] rounded-lg object-contain border border-blue-400" />
                        )}
                        <p className="text-xs leading-relaxed font-sans">{msg.content}</p>
                      </div>
                    ) : (
                      renderMessageContent(msg.content)
                    )}
                  </div>
                  <span className={`block text-[9px] text-slate-400 ${isUser ? "text-right" : "text-left"}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div id="ai-chat-typing-loader" className="flex items-center gap-3 mr-auto">
              <div className="w-7.5 h-7.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              </div>
              <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl rounded-tl-none font-medium text-[11px] text-slate-400 animate-pulse">
                智能学长正在草稿本演算公式... 请稍等
              </div>
            </div>
          )}

          {errorText && (
            <div className="p-3 bg-red-50 text-red-900 border border-red-100 rounded-lg text-xs flex items-center gap-1.5 justify-center max-w-sm mx-auto">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{errorText}</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input box toolbar */}
        <div className="p-4 border-t border-slate-100 bg-white shrink-0 flex flex-col gap-2">
          {selectedImage && (
            <div className="relative inline-block w-16 h-16">
              <img src={selectedImage} alt="Preview" className="w-full h-full object-cover rounded-lg border border-rose-200" />
              <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-0.5 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="p-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl cursor-pointer transition">
              <Paperclip className="w-4.5 h-4.5" />
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
            <input
              type="text"
              id="input-ai-chat-query"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading && (inputText.trim() !== "" || selectedImage)) {
                  handleSendMessage(inputText);
                }
              }}
              placeholder="截图/拍照上传看不懂的题，或者直接问学长..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none transition"
            />
            <button
              id="btn-send-chat-message"
              disabled={(inputText.trim() === "" && !selectedImage) || loading}
              onClick={() => handleSendMessage(inputText)}
              className="p-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl transition duration-150 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

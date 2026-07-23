import React, { useState } from 'react';
import { Bot, Send, X, AlertTriangle, FileText, Upload, Sparkles, Loader2, CheckCircle2, MapPin, UserCheck, Store, Hospital, HeartPulse } from 'lucide-react';

interface AIAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDistrict: string;
  selectedThana?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export const AIAdvisorModal: React.FC<AIAdvisorModalProps> = ({
  isOpen,
  onClose,
  selectedDistrict,
  selectedThana = 'Dhanmondi',
}) => {
  const isGazipur = selectedDistrict === 'Gazipur';

  const defaultGreeting = `স্বাগতম! আমি আপনার Smart Health Assistant (🤖 AI Assistant)।\n\nআপনার বর্তমান লোকেশন Context: 📍 ${selectedDistrict} (${selectedThana})।\n\n${
    isGazipur
      ? 'Gazipur Hub Recommendation:\n• ৩ জন নিকটস্থ Available Nurse\n• ২ টি ২৪/৭ Open Pharmacy\n• ১ টি Emergency Hospital (Gazipur Sadar Hospital)'
      : 'Dhaka Hub Recommendation:\n• ১২ জন নিকটস্থ Available Nurse\n• ৮ টি ২৪/৭ Open Pharmacy\n• ৪ টি Emergency Hospitals (Square, Labaid, Evercare, DMCH)'
  }\n\nআপনি লক্ষণ, প্রাথমিক চিকিৎসা, ওষুধের ব্যবহার বা নার্স সেবা সংক্রান্ত যেকোনো প্রশ্ন জিজ্ঞাসা করতে পারেন।`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: defaultGreeting,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendQuery = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const response = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToSend, context: `District: ${selectedDistrict}, Thana: ${selectedThana}` }),
      });

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.answer || `${selectedDistrict} এর স্বাস্থ্য পরামর্শ: আপনার প্রশ্নের জন্য অসংখ্য ধন্যবাদ। যেকোনো জটিলতায় রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `[${selectedDistrict} Health AI] প্রাথমিক নির্দেশিকা: জ্বর, মাথাব্যথা বা সাধারণ গ্যাস্ট্রিকের জন্য বিশ্রাম ও সঠিক তরল পান করুন। জরুরি ক্ষেত্রে সরাসরি হাসপাতালে যোগাযোগ করুন।`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Str = reader.result as string;
      setOcrLoading(true);

      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: 'user',
        text: 'Uploaded Prescription Image for OCR analysis.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, userMsg]);

      try {
        const response = await fetch('/api/gemini/analyze-prescription', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64Str,
            mimeType: file.type || 'image/png',
          }),
        });

        const data = await response.json();
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `📋 **Prescription Scan Analysis (${selectedDistrict})**:\n\n${data.result || 'প্রেসক্রিপশন স্ক্যান সম্পন্ন হয়েছে। অর্ডার করার আগে ফার্মাসিস্ট দ্বারা নিশ্চিত হয়ে নিন।'}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'ai',
            text: 'প্রেসক্রিপশন স্ক্যান সার্ভার সাময়িক ব্যস্ত। অনুগ্রহ করে সরাসরি স্টোর ট্যাবে ওষুধ সার্চ করে অর্ডার করুন।',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shrink-0">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">Smart Health Assistant</h3>
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                  🤖 AI Assistant
                </span>
              </div>
              <p className="text-xs text-slate-300 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-400" />
                <span>Location Context: <strong>{selectedDistrict} ({selectedThana})</strong></span>
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Location Recommendation Banner */}
        <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 border-b border-blue-100 p-3 px-4 flex items-center justify-between text-xs text-blue-950 font-medium">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              {isGazipur
                ? 'Gazipur Location Hub: 3 Nurses & 2 Pharmacies Available Now'
                : 'Dhaka Location Hub: 12 Nurses & 8 Pharmacies Available Now'}
            </span>
          </div>
          <span className="text-[10px] font-bold bg-blue-600 text-white px-2 py-0.5 rounded-full">
            Location Aware
          </span>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto text-xs font-bold scrollbar-none">
          <button
            onClick={() => handleSendQuery(`${selectedDistrict}-এ নিকটস্থ নার্স বুকিং সাজেশন দাও`)}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 text-slate-800 hover:text-blue-700 transition shrink-0 flex items-center gap-1"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Nearby Nurse Suggestion</span>
          </button>

          <button
            onClick={() => handleSendQuery(`${selectedDistrict}-এ ২৪ ঘণ্টা খোলা থাকা ফার্মেসি দেখাও`)}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-amber-50 text-slate-800 hover:text-amber-700 transition shrink-0 flex items-center gap-1"
          >
            <Store className="w-3.5 h-3.5 text-amber-600" />
            <span>Nearby Pharmacy</span>
          </button>

          <button
            onClick={() => handleSendQuery('জ্বর ও কাশির প্রাথমিক চিকিৎসা ও ফার্স্ট এইড টিপস')}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-purple-50 text-slate-800 hover:text-purple-700 transition shrink-0 flex items-center gap-1"
          >
            <HeartPulse className="w-3.5 h-3.5 text-purple-600" />
            <span>First Aid & Tips</span>
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-2xs ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 font-normal rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>
            </div>
          ))}

          {(loading || ocrLoading) && (
            <div className="flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 p-3 rounded-2xl w-fit animate-pulse">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>Smart AI is analyzing query for {selectedDistrict}...</span>
            </div>
          )}
        </div>

        {/* Disclaimer Notice */}
        <div className="p-2 bg-amber-50 border-t border-amber-200 text-[10px] text-amber-900 text-center font-medium">
          ⚠️ AI পরামর্শ চিকিৎসকের বিকল্প নয়। জরুরী মুহূর্তে সরাসরি হাসপাতালে বা ৯৯৯ নাম্বারে ফোন দিন।
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
          <label className="p-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-600 cursor-pointer transition shrink-0" title="Upload Prescription Scan">
            <Upload className="w-4 h-4 text-blue-600" />
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>

          <input
            type="text"
            placeholder={`Ask Smart Health Assistant for ${selectedDistrict}...`}
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
            className="flex-1 bg-slate-100 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
          />

          <button
            onClick={() => handleSendQuery()}
            disabled={!inputQuery.trim() || loading}
            className="p-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white rounded-xl shadow-md transition shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};

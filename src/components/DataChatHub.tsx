import React, { useState, useRef, useEffect } from "react";
import { Dataset, ChatMessage } from "../types";
import { 
  Bot, 
  Send, 
  Sparkles, 
  Pin, 
  PinOff, 
  Copy, 
  Check, 
  TrendingUp, 
  TrendingDown, 
  Lightbulb, 
  BarChart2,
  RefreshCw,
  HelpCircle
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { formatCompactNumber } from "../utils/dataAnalytics";

interface DataChatHubProps {
  dataset: Dataset;
  messages: ChatMessage[];
  onSendMessage: (query: string) => Promise<void>;
  isLoading: boolean;
  onTogglePinMessage: (msgId: string) => void;
  onApplyChatFilter?: (filter: Record<string, any>) => void;
}

export const DataChatHub: React.FC<DataChatHubProps> = ({
  dataset,
  messages,
  onSendMessage,
  isLoading,
  onTogglePinMessage,
  onApplyChatFilter,
}) => {
  const [inputQuery, setInputQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = inputQuery.trim();
    if (!query || isLoading) return;
    setInputQuery("");
    await onSendMessage(query);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Preset query suggestions tailored to dataset type
  const promptSuggestions = [
    `Analyze key revenue drivers & anomalies for ${dataset.name}`,
    "What are the top 3 actionable recommendations for executive leadership?",
    "Compare efficiency & unit margins across top segments",
    "Forecast trajectory & identify primary operational risks",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[580px] bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      
      {/* Chat Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">AI Data Chat Consultant</h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Context
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Querying active dataset: <span className="text-slate-800 font-semibold">{dataset.name}</span> ({dataset.rows.length} records)
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 hidden sm:flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          Powered by Gemini Intelligence
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-[#F8FAFC]">
        
        {/* Welcome prompt if chat is empty */}
        {messages.length === 0 && (
          <div className="max-w-xl mx-auto text-center py-10">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mx-auto mb-4 shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">
              Ask any question about your data
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
              The AI analytics engine cross-references all columns, correlations, unit economics, and time periods to generate actionable executive insights and interactive visuals.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
              {promptSuggestions.map((prompt, idx) => (
                <button
                  key={idx}
                  id={`preset-prompt-${idx}`}
                  onClick={() => onSendMessage(prompt)}
                  className="p-3 bg-white hover:bg-slate-50 hover:border-blue-400 border border-slate-200 rounded-lg text-xs text-slate-700 hover:text-slate-900 transition text-left flex items-start gap-2 shadow-2xs"
                >
                  <span className="text-blue-600 mt-0.5">✦</span>
                  <span className="leading-snug">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Bubble Stream */}
        {messages.map((msg) => {
          const isUser = msg.sender === "user";

          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isUser ? "ml-auto justify-end" : "mr-auto"}`}
            >
              {!isUser && (
                <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 mt-1 shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`rounded-2xl p-4 sm:p-5 text-sm transition-all ${
                  isUser
                    ? "bg-blue-600 text-white rounded-tr-none shadow-sm"
                    : "bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-xs"
                }`}
              >
                {/* User query or AI response text */}
                <div className="leading-relaxed whitespace-pre-wrap font-sans text-sm">
                  {msg.text}
                </div>

                {/* Key Metrics Chips */}
                {msg.keyMetrics && msg.keyMetrics.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-3 pt-3 border-t border-slate-100">
                    {msg.keyMetrics.map((kpi, i) => (
                      <div
                        key={i}
                        className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-center"
                      >
                        <div className="text-[10px] uppercase font-semibold text-slate-500 truncate">
                          {kpi.label}
                        </div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5 flex items-center justify-center gap-1">
                          {kpi.trend === "up" && <TrendingUp className="w-3 h-3 text-emerald-600" />}
                          {kpi.trend === "down" && <TrendingDown className="w-3 h-3 text-rose-600" />}
                          {kpi.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actionable Insights List */}
                {msg.actionableInsights && msg.actionableInsights.length > 0 && (
                  <div className="my-3 p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl">
                    <div className="text-xs font-bold text-amber-900 mb-2 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                      Strategic Takeaways & Action Items
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {msg.actionableInsights.map((insight, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-600 font-bold">→</span>
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Generated In-Chat Mini Chart Preview */}
                {msg.chartSuggestion && (
                  <div className="my-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="text-xs font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                      <BarChart2 className="w-3.5 h-3.5 text-blue-600" />
                      {msg.chartSuggestion.title || "Visual Data Analysis"}
                    </div>
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={dataset.rows.slice(0, 10)}
                          margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
                          <XAxis
                            dataKey={msg.chartSuggestion.xKey || dataset.dateColumn || "Period"}
                            stroke="#64748b"
                            fontSize={10}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="#64748b"
                            fontSize={10}
                            tickLine={false}
                            tickFormatter={(v) => formatCompactNumber(Number(v))}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#ffffff",
                              borderColor: "#e2e8f0",
                              borderRadius: "6px",
                              color: "#0f172a",
                              fontSize: "11px",
                              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                            }}
                          />
                          <Bar
                            dataKey={
                              msg.chartSuggestion.yKeys?.[0] ||
                              dataset.primaryValueColumn ||
                              "MRR"
                            }
                            fill="#2563eb"
                            radius={[3, 3, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Suggested Follow-up Prompts */}
                {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100">
                    <div className="text-[11px] text-slate-500 font-medium mb-1.5 flex items-center gap-1">
                      <HelpCircle className="w-3 h-3 text-blue-600" />
                      Follow-up Inquiries:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedFollowUps.map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => onSendMessage(q)}
                          className="px-2.5 py-1 rounded-md text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bubble Footer & Actions */}
                {!isUser && (
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-400">
                    <span>{msg.timestamp}</span>

                    <div className="flex items-center gap-1">
                      {/* Pin to Executive Report button */}
                      <button
                        onClick={() => onTogglePinMessage(msg.id)}
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition ${
                          msg.pinnedToReport
                            ? "bg-amber-50 text-amber-700 border border-amber-300 font-medium"
                            : "hover:bg-slate-100 text-slate-500 hover:text-slate-800"
                        }`}
                        title={msg.pinnedToReport ? "Pinned to Executive Briefing" : "Pin to Executive Briefing"}
                      >
                        {msg.pinnedToReport ? (
                          <>
                            <PinOff className="w-3 h-3 text-amber-600" />
                            <span>Pinned</span>
                          </>
                        ) : (
                          <>
                            <Pin className="w-3 h-3" />
                            <span>Pin to Report</span>
                          </>
                        )}
                      </button>

                      {/* Copy button */}
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition"
                        title="Copy analysis text"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading / Thinking Indicator */}
        {isLoading && (
          <div className="flex gap-3 max-w-xl mr-auto">
            <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 mt-1 shadow-2xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 text-sm text-slate-700 flex items-center gap-3 shadow-xs">
              <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
              <span>Analyzing multidimensional data & computing insights...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Control Area */}
      <div className="bg-white border-t border-slate-200 p-3 sm:p-4">
        
        {/* Quick prompt suggestions pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-2 no-scrollbar">
          <span className="text-[11px] font-semibold uppercase text-slate-400 shrink-0">
            Suggested:
          </span>
          {promptSuggestions.slice(0, 3).map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onSendMessage(prompt)}
              className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Form input */}
        <form onSubmit={handleSend} className="relative flex items-center">
          <input
            id="chat-query-input"
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={`Ask anything about ${dataset.name} (e.g. 'Show margin trends in APAC', 'Find anomalies', 'Summarize Q4')...`}
            className="w-full bg-slate-50 border border-slate-300 hover:border-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl pl-4 pr-24 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:outline-none shadow-2xs"
          />

          <button
            id="chat-send-btn"
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="absolute right-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-blue-600 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Ask AI</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

    </div>
  );
};

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { formatChatDateTime } from "@/utils/functions";
import { Button } from "@/components/ui/button";
import { MoveUp, X, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import SourcesIconBlack from "@/assets/icons/sources-black.svg?react";
import ChatMessageRenderer from "@/features/chat/components/chat-message-renderer";
import messagesConfig from "@/config/messages.json";

// Default chat metadata (for projectId, chatId, etc.)
const defaultChatData = {
  "chat": {
    "id": "38d3f476-b2db-4824-999c-a3152145e77d",
    "files": [
      {
        "id": "16dcf2ea-cf83-48d4-b7dd-78f7a1cc4eb3",
        "name": "Balas Table copy.csv"
      }
    ],
    "project": {
      "id": "2f970486-0a31-4947-809a-81bb6524737d",
      "name": "hi there"
    }
  }
};

// Helper function to process messages
const processMessages = (messagesArray) => {
  if (!Array.isArray(messagesArray)) {
    return [];
  }
  
  return messagesArray.map(msg => {
    let timestamp = msg.timestamp;
    if (timestamp && typeof timestamp === 'string' && timestamp.includes('GMT')) {
      try {
        timestamp = new Date(timestamp).toISOString();
      } catch (e) {
        // Keep original if parsing fails
      }
    }
    
    // Decode HTML entities in thesys content
    const processedData = Array.isArray(msg.data) ? msg.data.map(d => {
      if (d.type === "thesys" && d.data && typeof d.data.content === 'string') {
        const decodedContent = d.data.content.replace(/&quot;/g, '"').replace(/&#39;/g, "'");
        return { ...d, data: { ...d.data, content: decodedContent } };
      }
      return d;
    }) : [];
    
    return {
      ...msg,
      timestamp: timestamp || new Date().toISOString(),
      data: processedData
    };
  });
};

const SimpleChatDemo = () => {
  const [searchParams] = useSearchParams();
  const messageId = searchParams.get('id') || '1'; // Default to '1' if no id param
  
  // Load messages from config based on query param
  const loadedMessages = useMemo(() => {
    const messagesArray = messagesConfig[messageId] || messagesConfig['1'] || [];
    return processMessages(messagesArray);
  }, [messageId]);
  
  const [messages, setMessages] = useState(loadedMessages);
  const chatId = defaultChatData.chat.id;
  const projectId = defaultChatData.chat.project.id;
  
  // Update messages when messageId changes
  useEffect(() => {
    const messagesArray = messagesConfig[messageId] || messagesConfig['1'] || [];
    setMessages(processMessages(messagesArray));
  }, [messageId]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedMode, setSelectedMode] = useState("analysis");
  const [enableReasoning, setEnableReasoning] = useState(false);
  const [showReasoningInfo, setShowReasoningInfo] = useState(false);
  const [uniqueSourceCount] = useState(defaultChatData.chat.files.length);
  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [newMessage]);

  // Scroll to bottom function
  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const userMessage = {
      message_luid: `msg_${Date.now()}`,
      sender_role: "user",
      sender_name: "You",
      data: [
        {
          type: "text",
          data: newMessage.trim(),
        },
      ],
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setNewMessage("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-app-white rounded-2xl overflow-hidden">
      {/* Chat Header - Fixed at top */}
      <div className="flex-shrink-0 flex items-center justify-between pt-5 pb-3 px-4 bg-app-white border-b border-app-stroke-gray">
        <div className="text-base font-semibold text-app-text-primary">
          Chat
        </div>
        <div className="flex items-center">
          <Button
            className="flex items-center gap-1.5 rounded-[8px] bg-app-text-black hover:bg-app-text-black/90 transition-all duration-200 px-2.5 py-1.5 h-8 text-xs font-medium text-app-white"
            size="sm"
          >
            <Plus className="size-3.5" />
            <span>New Chat</span>
          </Button>
        </div>
      </div>
      
      {/* Messages Container - Scrollable */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="flex justify-center min-w-0 pb-32 pt-4 pl-3 pr-3">
          <div className="max-w-4xl w-full space-y-6 px-3">
              {messages.map((message, index) => {
                const messageId = message.message_luid || message.id || message.message_id;
                const isUser = message.sender_role === "user";
                
                return (
                  <div
                    key={messageId || index}
                    className={cn(
                      "flex gap-3",
                      isUser ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "bg-app-white/80 rounded-bl-[18px] rounded-tr-[18px] flex flex-col px-5 pt-4 pb-1 text-app-text-black break-words",
                        isUser
                          ? "w-fit max-w-[85%] rounded-tl-[18px] app-chat-bubble-bg shadow-[-4px_4px_5px_0px_#00000005]"
                          : "w-full rounded-br-[18px] bg-transparent"
                      )}
                    >
                      {/* Message Content */}
                      <div className="mb-2">
                        {isUser ? (
                          // User messages - simple text rendering
                          Array.isArray(message.data) ? (
                            message.data.map((item, itemIndex) => {
                              if (item.type === "text") {
                                const text = item.data || item.text || item.content || "";
                                return (
                                  <div
                                    key={itemIndex}
                                    className="whitespace-pre-wrap user-message-text"
                                  >
                                    {text}
                                  </div>
                                );
                              }
                              return null;
                            })
                          ) : (
                            <div className="user-message-text">
                              {typeof message.data === "string" ? message.data : ""}
                            </div>
                          )
                        ) : (
                          // System messages - use ChatMessageRenderer for thesys support
                          <ChatMessageRenderer
                            message={message}
                            data={message.data}
                            projectId={projectId}
                            chatId={chatId}
                            isLastMessage={false}
                            responseInProgress={false}
                            responseComplete={() => {}}
                            scrollToBottom={scrollToBottom}
                            isPlanMessageLast={false}
                            planSubmitted={() => {}}
                            planProcessing={false}
                            onFillInputRecommendation={() => {}}
                            thinkingSteps={[]}
                            textClasses=""
                            showChart={true}
                          />
                        )}
                      </div>

                      {/* Timestamp */}
                      <div className={cn("flex pb-1", isUser ? "justify-end" : "justify-start")}>
                        {message.timestamp && (
                          <span className="font-extralight text-xs text-app-text-gray">
                            {formatChatDateTime(message.timestamp, { onlyTime: true })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* Spacer at bottom */}
              <div ref={messagesEndRef} className="h-24"></div>
            </div>
          </div>
      </div>

      {/* Input Box - Fixed at bottom */}
      <div className="flex-shrink-0 py-2 px-5 mx-auto w-full bg-app-white border-app-stroke-gray">
        <div
          className="flex flex-col py-3.5 px-6 border border-app-stroke2-gray shadow-[0px_0px_15px_0px_#0000000D] rounded-2xl bg-app-white cursor-text gap-3"
          onClick={(e) => {
            const target = e.target;
            if (
              target.closest(
                'button, [role="button"], textarea, input, a, [data-no-autofocus]'
              )
            ) {
              return;
            }
            textareaRef.current?.focus();
          }}
        >
          <div className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2.5">
              <Select value={selectedMode} onValueChange={setSelectedMode}>
                <SelectTrigger className="h-7 min-h-[28px] px-2.5 py-1 border border-app-stroke-gray bg-app-white rounded-[8px] shadow-sm hover:border-[var(--strategy-blue)] hover:bg-app-bg-gray transition-all duration-200 text-xs font-medium text-app-text-black cursor-pointer flex items-center">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="analysis">Analysis</SelectItem>
                  <SelectItem value="slides">Slides</SelectItem>
                  <SelectItem value="hubspot">Hubspot</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                {showReasoningInfo && (
                  <div className="absolute bottom-full left-0 mb-3 z-10">
                    <div className="relative bg-black text-white text-xs rounded-lg px-3 py-2 shadow-lg w-96">
                      <div className="flex items-start gap-2">
                        <p className="flex-1">
                          Enables deep analysis with comprehensive planning. Responses may take longer as the system explores multiple reasoning paths.
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowReasoningInfo(false);
                          }}
                          className="text-white hover:text-gray-300 transition-colors shrink-0"
                          aria-label="Dismiss"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <div className="absolute -bottom-2 left-6 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[8px] border-l-transparent border-r-transparent border-t-black"></div>
                    </div>
                  </div>
                )}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setEnableReasoning(!enableReasoning);
                    if (!enableReasoning) {
                      setShowReasoningInfo(true);
                    } else {
                      setShowReasoningInfo(false);
                    }
                  }}
                  className="flex items-center gap-2.5 h-7 min-h-[28px] px-2.5 py-1 border border-app-stroke-gray bg-app-white rounded-[8px] shadow-sm hover:border-[var(--strategy-blue)] hover:bg-app-bg-gray transition-all duration-200 cursor-pointer group"
                >
                  <Switch
                    id="reasoning-toggle"
                    checked={enableReasoning}
                    onCheckedChange={(checked) => {
                      setEnableReasoning(checked);
                      if (checked) {
                        setShowReasoningInfo(true);
                      } else {
                        setShowReasoningInfo(false);
                      }
                    }}
                    className="data-[state=checked]:bg-[var(--analysis-green)]"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <label
                    htmlFor="reasoning-toggle"
                    className="text-xs font-medium text-app-text-black cursor-pointer select-none group-hover:text-app-text-primary transition-colors"
                  >
                    Reasoning mode
                  </label>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-2 bg-[var(--app-light-blue3)] rounded-[20px] px-4 py-1 cursor-pointer border border-[var(--app-stroke4-gray)]"
              >
                <SourcesIconBlack className="size-4 text-app-text-primary" />
                <span className="text-sm text-app-text-primary">
                  {uniqueSourceCount} Active Sources
                </span>
              </div>
            </div>
          </div>
          <div className="relative flex w-full items-end gap-1.5">
            <div className="flex-1 w-full my-auto flex relative items-center">
              <div className="flex-auto">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Ask me anything..."
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="resize-none w-full max-h-40 border-none outline-none focus-visible:ring-0 focus-visible:border-transparent focus-visible:outline-none shadow-none"
                />
              </div>
            </div>
            <Button
              disabled={!newMessage?.trim()}
              className="rounded-[10px] app-primary-bg hover:opacity-70 cursor-pointer gap-0"
              size="lg"
              onClick={handleSendMessage}
            >
              Send
              <MoveUp className="w-5 h-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleChatDemo;

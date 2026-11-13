import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Send, 
  Mic, 
  Paperclip, 
  Menu, 
  Plus,
  Video,
  Image as ImageIcon,
  Bot,
  User
} from "lucide-react";
import { getCurrentUser } from "@/lib/mockApi";
import { useLanguage } from "@/contexts/LanguageContext";

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachments?: string[];
}

interface ChatHistory {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  isPinned?: boolean;
}

export const Chat = () => {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: t.chat.welcomeMessage,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory] = useState<ChatHistory[]>([
    {
      id: '1',
      title: 'Vertical Jump Analysis',
      lastMessage: 'Your form looks good, but try...',
      timestamp: new Date(Date.now() - 86400000), // Yesterday
    },
    {
      id: '2', 
      title: 'Sprint Training Plan',
      lastMessage: 'Here\'s your 4-week plan...',
      timestamp: new Date(Date.now() - 2 * 86400000),
      isPinned: true
    },
    {
      id: '3',
      title: 'Recovery Tips',
      lastMessage: 'Make sure to get enough sleep...',
      timestamp: new Date(Date.now() - 7 * 86400000),
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const user = getCurrentUser();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: getAIResponse(inputValue),
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1500);
  };

  const getAIResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('video') || input.includes('analyze')) {
      return "I'd be happy to analyze your video! Please upload your training video using the attachment button. I can provide feedback on your form, technique, and suggest specific improvements.";
    }
    
    if (input.includes('training') || input.includes('plan')) {
      return "Based on your profile and goals, I can create a personalized training plan. What specific skills would you like to work on? (e.g., speed, jump height, endurance, technique)";
    }
    
    if (input.includes('jump') || input.includes('vertical')) {
      return "For vertical jump improvement, focus on:\n\n1. **Plyometric exercises** - Box jumps, depth jumps\n2. **Strength training** - Squats, deadlifts\n3. **Form technique** - Arm swing timing, knee drive\n\nWould you like me to create a specific 4-week jump training program for you?";
    }
    
    return "I understand! As your AI coach, I can help with technique analysis, training plans, performance tracking, and answer any sports-related questions. What would you like to work on today?";
  };

  const handleFileAttach = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const message: Message = {
        id: Date.now().toString(),
        type: 'user',
        content: `📎 Attached: ${file.name}`,
        timestamp: new Date(),
        attachments: [file.name]
      };
      
      setMessages(prev => [...prev, message]);
      
      // Simulate AI analysis response
      setTimeout(() => {
        const analysisResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: 'assistant', 
          content: `Great! I've received your ${file.type.includes('video') ? 'video' : 'file'}. Let me analyze it...\n\n**Analysis Results:**\n• Form: Good overall technique\n• Areas to improve: Landing stability\n• Suggested drills: Single-leg landings, balance work\n\nWould you like a detailed training plan based on this analysis?`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, analysisResponse]);
      }, 2000);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border z-10">
        <div className="mobile-container py-4">
          <div className="flex items-center justify-between">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="p-2">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <div className="p-6 border-b border-border">
                  <div className="flex items-center justify-between">
                    <h2 className="text-h2 font-semibold text-text-primary">Chat History</h2>
                    <Button size="sm" className="btn-press">
                      <Plus className="w-4 h-4 mr-2" />
                      New Chat
                    </Button>
                  </div>
                </div>
                
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-2">
                    {chatHistory.map((chat) => (
                      <Card key={chat.id} className="p-3 cursor-pointer hover:bg-bg-soft transition-colors btn-press">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <p className="text-small font-medium text-text-primary truncate">
                                {chat.title}
                              </p>
                              {chat.isPinned && (
                                <div className="w-2 h-2 bg-accent-yellow rounded-full flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-[10px] text-text-muted truncate mt-1">
                              {chat.lastMessage}
                            </p>
                            <p className="text-[10px] text-text-muted mt-1">
                              {formatTime(chat.timestamp)}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </SheetContent>
            </Sheet>

            <div className="text-center">
              <p className="text-body font-medium text-text-primary">{t.chat.title}</p>
              <p className="text-small text-text-muted">{t.common.online}</p>
            </div>

            <div className="w-10" /> {/* Spacer for balance */}
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div className="mobile-container py-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 space-y-2 ${
                  message.type === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-border'
                }`}
              >
                <div className="flex items-start space-x-2">
                  {message.type === 'assistant' && (
                    <Bot className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="text-small leading-relaxed whitespace-pre-line">
                      {message.content}
                    </p>
                    {message.attachments && (
                      <div className="mt-2 space-y-1">
                        {message.attachments.map((attachment, index) => (
                          <div key={index} className="text-[10px] opacity-75 flex items-center space-x-1">
                            <Paperclip className="w-3 h-3" />
                            <span>{attachment}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-[10px] opacity-75 mt-2">
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                  {message.type === 'user' && (
                    <User className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-card border border-border rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <Bot className="w-4 h-4 text-primary" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-text-muted rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-text-muted rounded-full animate-pulse delay-75"></div>
                    <div className="w-2 h-2 bg-text-muted rounded-full animate-pulse delay-150"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="sticky bottom-16 bg-background/95 backdrop-blur-sm border-t border-border">
        <div className="mobile-container py-4">
          <Card className="p-3">
            <div className="flex items-end space-x-2">
              <div className="flex space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2"
                  onClick={handleFileAttach}
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="p-2">
                  <Mic className="w-4 h-4" />
                </Button>
              </div>
              
              <Input
                placeholder={t.chat.placeholder}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 border-0 shadow-none focus-visible:ring-0 bg-transparent"
              />
              
              <Button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                size="sm"
                className="btn-press"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Quick actions */}
            <div className="flex items-center justify-center space-x-4 mt-3 pt-3 border-t border-border">
              <Button
                variant="ghost"
                size="sm"
                className="text-small text-text-muted btn-press"
                onClick={() => setInputValue("Analyze this video")}
              >
                <Video className="w-4 h-4 mr-1" />
                Analyze Video
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-small text-text-muted btn-press"
                onClick={() => setInputValue("Create training plan")}
              >
                <ImageIcon className="w-4 h-4 mr-1" />
                Training Plan
              </Button>
            </div>
          </Card>
        </div>
      </div>
      
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};
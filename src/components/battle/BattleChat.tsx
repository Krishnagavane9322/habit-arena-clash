import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

interface BattleChatProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  onPingPlayer: () => void;
  className?: string;
}

export function BattleChat({ messages, onSendMessage, onPingPlayer, className }: BattleChatProps) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage("");
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className={cn("flex flex-col h-full card-gaming", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="font-display text-sm uppercase tracking-wider text-foreground">
          Battle Chat
        </h3>
        <Button variant="outline" size="sm" onClick={onPingPlayer}>
          <Bell className="w-4 h-4 mr-1" />
          Ping Inactive
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-3",
              msg.type === "system" && "justify-center"
            )}
          >
            {msg.type === "system" ? (
              <div className="px-3 py-1.5 bg-destructive/20 text-destructive text-xs rounded-full font-medium">
                {msg.message}
              </div>
            ) : (
              <>
                <img
                  src={msg.avatar}
                  alt={msg.username}
                  className="w-8 h-8 rounded-full border border-border"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-sm text-foreground">
                      {msg.username}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "text-sm",
                      msg.type === "ping" ? "text-xp" : "text-muted-foreground"
                    )}
                  >
                    {msg.message}
                  </p>
                </div>
              </>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={!newMessage.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}

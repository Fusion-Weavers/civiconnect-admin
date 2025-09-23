"use client";

import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDistanceToNow, format } from "date-fns";
import {
  Send,
  Paperclip,
  Phone,
  Video,
  MoreHorizontal,
  CheckCircle,
  Clock,
  AlertTriangle,
  Info,
  MapPin,
  Image as ImageIcon,
} from "lucide-react";
import { WorkerProfile } from "@/lib/types";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "district_officer" | "worker";
  content: string;
  type: "text" | "image" | "location" | "task_update";
  timestamp: Date;
  status: "sent" | "delivered" | "read";
  attachments?: {
    type: "image" | "document";
    url: string;
    name: string;
  }[];
  taskReference?: {
    taskId: string;
    taskTitle: string;
    status: string;
  };
}

interface WorkerWithExtendedData extends WorkerProfile {
  currentTask?: {
    id: string;
    title: string;
    location: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    assignedAt: Date;
    estimatedCompletion?: Date;
  };
}

interface WorkerCommunicationModalProps {
  workerId: string;
  worker?: WorkerWithExtendedData;
  open: boolean;
  onClose: () => void;
}

// Mock messages for demonstration
const mockMessages: Message[] = [
  {
    id: "msg-1",
    senderId: "officer-1",
    senderName: "District Officer",
    senderRole: "district_officer",
    content:
      "Hi John, I've assigned you a new task for the pothole repair on Main Street. Please check the details and let me know if you need any additional equipment.",
    type: "text",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    status: "read",
    taskReference: {
      taskId: "task-1",
      taskTitle: "Fix pothole on Main St",
      status: "Assigned",
    },
  },
  {
    id: "msg-2",
    senderId: "worker-1",
    senderName: "John Smith",
    senderRole: "worker",
    content:
      "Got it! I'll head over there in about 30 minutes. I have all the necessary equipment with me.",
    type: "text",
    timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
    status: "read",
  },
  {
    id: "msg-3",
    senderId: "worker-1",
    senderName: "John Smith",
    senderRole: "worker",
    content:
      "I've arrived at the location and started working on the pothole. Here's a photo of the current condition.",
    type: "text",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
    status: "read",
    attachments: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400",
        name: "pothole_before.jpg",
      },
    ],
  },
  {
    id: "msg-4",
    senderId: "officer-1",
    senderName: "District Officer",
    senderRole: "district_officer",
    content:
      "Thanks for the update! The damage looks significant. Take your time to do a thorough repair.",
    type: "text",
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    status: "read",
  },
  {
    id: "msg-5",
    senderId: "worker-1",
    senderName: "John Smith",
    senderRole: "worker",
    content:
      "Task completed! The pothole has been filled and compacted. Here's the after photo.",
    type: "task_update",
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    status: "delivered",
    attachments: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400",
        name: "pothole_after.jpg",
      },
    ],
    taskReference: {
      taskId: "task-1",
      taskTitle: "Fix pothole on Main St",
      status: "Completed",
    },
  },
];

export function WorkerCommunicationModal({
  workerId,
  worker,
  open,
  onClose,
}: WorkerCommunicationModalProps) {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [newMessage, setNewMessage] = useState("");
  const [messageType, setMessageType] = useState<"text" | "urgent">("text");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !worker) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      senderId: "officer-1",
      senderName: "District Officer",
      senderRole: "district_officer",
      content: newMessage,
      type: messageType === "urgent" ? "text" : "text",
      timestamp: new Date(),
      status: "sent",
    };

    setMessages((prev) => [...prev, message]);
    setNewMessage("");

    // Simulate message delivery
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === message.id ? { ...msg, status: "delivered" } : msg
        )
      );
    }, 1000);

    // Simulate worker response for urgent messages
    if (messageType === "urgent") {
      setTimeout(() => {
        const response: Message = {
          id: `msg-${Date.now() + 1}`,
          senderId: worker.employeeId,
          senderName: worker.name,
          senderRole: "worker",
          content: "Understood, I'll prioritize this immediately.",
          type: "text",
          timestamp: new Date(),
          status: "sent",
        };
        setMessages((prev) => [...prev, response]);
      }, 3000);
    }
  };

  const handleFileAttach = () => {
    fileInputRef.current?.click();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageStatusIcon = (status: Message["status"]) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="h-3 w-3 text-gray-400" />;
      case "delivered":
        return <CheckCircle className="h-3 w-3 text-blue-500" />;
      case "read":
        return <CheckCircle className="h-3 w-3 text-green-500" />;
    }
  };

  const getStatusColor = (status: WorkerProfile["currentStatus"]) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 border-green-200";
      case "busy":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "offline":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (!worker) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${worker.name}`}
                />
                <AvatarFallback>
                  {worker.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-lg font-semibold">{worker.name}</h2>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant="outline"
                    className={`${getStatusColor(
                      worker.currentStatus
                    )} text-xs`}
                  >
                    <span className="capitalize">{worker.currentStatus}</span>
                  </Badge>
                  <span className="text-sm text-gray-500">
                    Last active{" "}
                    {formatDistanceToNow(worker.lastActivity, {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Current Task Info */}
        {worker.currentTask && (
          <div className="px-6">
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-3">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-900">
                      Current Task: {worker.currentTask.title}
                    </p>
                    <div className="flex items-center text-xs text-blue-700 mt-1">
                      <MapPin className="h-3 w-3 mr-1" />
                      {worker.currentTask.location}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {worker.currentTask.priority}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 px-6">
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.senderRole === "district_officer"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[70%] ${
                      message.senderRole === "district_officer"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-900"
                    } rounded-lg p-3`}
                  >
                    {/* Task Reference */}
                    {message.taskReference && (
                      <div className="mb-2 p-2 bg-black/10 rounded text-xs">
                        <div className="flex items-center space-x-1">
                          <Info className="h-3 w-3" />
                          <span className="font-medium">Task Update:</span>
                        </div>
                        <p>{message.taskReference.taskTitle}</p>
                        <p>Status: {message.taskReference.status}</p>
                      </div>
                    )}

                    {/* Message Content */}
                    <p className="text-sm">{message.content}</p>

                    {/* Attachments */}
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {message.attachments.map((attachment, index) => (
                          <div
                            key={index}
                            className="flex items-center space-x-2"
                          >
                            {attachment.type === "image" ? (
                              <div className="relative">
                                <img
                                  src={attachment.url}
                                  alt={attachment.name}
                                  className="max-w-48 max-h-32 rounded object-cover"
                                />
                                <div className="absolute bottom-1 right-1 bg-black/50 text-white text-xs px-1 rounded">
                                  <ImageIcon className="h-3 w-3" />
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2 p-2 bg-black/10 rounded">
                                <Paperclip className="h-3 w-3" />
                                <span className="text-xs">
                                  {attachment.name}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Message Info */}
                    <div className="flex items-center justify-between mt-2 text-xs opacity-70">
                      <span>{format(message.timestamp, "h:mm a")}</span>
                      {message.senderRole === "district_officer" && (
                        <div className="flex items-center space-x-1">
                          {getMessageStatusIcon(message.status)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
        </div>

        {/* Message Input */}
        <div className="p-6 pt-0">
          <div className="space-y-3">
            {/* Message Type Selector */}
            <div className="flex items-center space-x-2">
              <Select
                value={messageType}
                onValueChange={(value: "text" | "urgent") =>
                  setMessageType(value)
                }
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Normal</SelectItem>
                  <SelectItem value="urgent">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="h-3 w-3 text-red-500" />
                      <span>Urgent</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              {messageType === "urgent" && (
                <span className="text-xs text-red-600">
                  Worker will be notified immediately
                </span>
              )}
            </div>

            {/* Input Area */}
            <div className="flex items-end space-x-2">
              <div className="flex-1">
                <Textarea
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="min-h-[60px] resize-none"
                />
              </div>
              <div className="flex flex-col space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleFileAttach}
                  className="p-2"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="p-2"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,.pdf,.doc,.docx"
            onChange={(e) => {
              // Handle file upload
              console.log("File selected:", e.target.files?.[0]);
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

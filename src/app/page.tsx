"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MessageSquare, Image, Search, Send, Bot, User, Download, Loader2 } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface GeneratedImage {
  id: string;
  prompt: string;
  imageData: string;
  timestamp: Date;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I'm your AI assistant. I can help you with chat, generate images, or search the web. What would you like to do?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const [imagePrompt, setImagePrompt] = useState("");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: input }),
      });

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response || "I'm sorry, I couldn't process your request.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I'm sorry, there was an error processing your request. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;

    setIsGeneratingImage(true);

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: imagePrompt }),
      });

      const data = await response.json();
      
      if (data.imageData) {
        const newImage: GeneratedImage = {
          id: Date.now().toString(),
          prompt: imagePrompt,
          imageData: data.imageData,
          timestamp: new Date(),
        };

        setGeneratedImages((prev) => [newImage, ...prev]);
        setImagePrompt("");
      }
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleWebSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);

    try {
      const response = await fetch("/api/web-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: searchQuery }),
      });

      const data = await response.json();
      
      if (data.results) {
        setSearchResults(data.results);
      }
    } catch (error) {
      console.error("Error searching web:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const downloadImage = (imageData: string, filename: string) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${imageData}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">AI Assistant</h1>
          <p className="text-muted-foreground">Chat, generate images, and search the web with AI</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  AI Features
                </CardTitle>
                <CardDescription>Choose an AI service</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div 
                    className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer ${
                      activeTab === "chat" ? "bg-secondary" : "hover:bg-secondary"
                    }`}
                    onClick={() => setActiveTab("chat")}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="font-medium">Chat</span>
                    {activeTab === "chat" && <Badge variant="secondary">Active</Badge>}
                  </div>
                  <div 
                    className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer ${
                      activeTab === "image" ? "bg-secondary" : "hover:bg-secondary"
                    }`}
                    onClick={() => setActiveTab("image")}
                  >
                    <Image className="w-4 h-4" />
                    <span className="font-medium">Image Generation</span>
                    {activeTab === "image" && <Badge variant="secondary">Active</Badge>}
                  </div>
                  <div 
                    className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer ${
                      activeTab === "search" ? "bg-secondary" : "hover:bg-secondary"
                    }`}
                    onClick={() => setActiveTab("search")}
                  >
                    <Search className="w-4 h-4" />
                    <span className="font-medium">Web Search</span>
                    {activeTab === "search" && <Badge variant="secondary">Active</Badge>}
                  </div>
                </div>
                <Separator />
                <div className="text-sm text-muted-foreground">
                  <p>Powered by Z.ai</p>
                  <p className="text-xs">Advanced AI capabilities</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {activeTab === "chat" && (
              <Card className="h-[600px] flex flex-col">
                <CardHeader>
                  <CardTitle>Conversation</CardTitle>
                  <CardDescription>Chat with AI assistant</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <ScrollArea className="flex-1 pr-4">
                    <div className="space-y-4">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex gap-3 ${
                            message.role === "user" ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`flex gap-2 max-w-[80%] ${
                              message.role === "user" ? "flex-row-reverse" : "flex-row"
                            }`}
                          >
                            <div className="flex-shrink-0">
                              {message.role === "user" ? (
                                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                  <User className="w-4 h-4 text-primary-foreground" />
                                </div>
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                                  <Bot className="w-4 h-4" />
                                </div>
                              )}
                            </div>
                            <div
                              className={`rounded-lg p-3 ${
                                message.role === "user"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-secondary"
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                              <p className="text-xs opacity-70 mt-1">
                                {formatTime(message.timestamp)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {isLoading && (
                        <div className="flex gap-3 justify-start">
                          <div className="flex gap-2 max-w-[80%]">
                            <div className="flex-shrink-0">
                              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                                <Bot className="w-4 h-4" />
                              </div>
                            </div>
                            <div className="rounded-lg p-3 bg-secondary">
                              <div className="flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"></div>
                                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                                <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                  <div className="mt-4 flex gap-2">
                    <Textarea
                      placeholder="Type your message..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="flex-1 resize-none"
                      rows={1}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!input.trim() || isLoading}
                      size="icon"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "image" && (
              <Card className="h-[600px] flex flex-col">
                <CardHeader>
                  <CardTitle>Image Generation</CardTitle>
                  <CardDescription>Generate images with AI</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Describe the image you want to generate..."
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleGenerateImage();
                          }
                        }}
                        className="flex-1"
                      />
                      <Button
                        onClick={handleGenerateImage}
                        disabled={!imagePrompt.trim() || isGeneratingImage}
                      >
                        {isGeneratingImage ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Image className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    
                    <ScrollArea className="flex-1">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {generatedImages.map((image) => (
                          <div key={image.id} className="space-y-2">
                            <div className="relative group">
                              <img
                                src={`data:image/png;base64,${image.imageData}`}
                                alt={image.prompt}
                                className="w-full h-48 object-cover rounded-lg"
                              />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                <Button
                                  size="sm"
                                  onClick={() => downloadImage(image.imageData, `ai-image-${image.id}.png`)}
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Download
                                </Button>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">{image.prompt}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatTime(image.timestamp)}
                            </p>
                          </div>
                        ))}
                      </div>
                      {generatedImages.length === 0 && (
                        <div className="text-center text-muted-foreground py-8">
                          <Image className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>No images generated yet. Create your first AI image above!</p>
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "search" && (
              <Card className="h-[600px] flex flex-col">
                <CardHeader>
                  <CardTitle>Web Search</CardTitle>
                  <CardDescription>Search the web with AI</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="What do you want to search for?"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleWebSearch();
                          }
                        }}
                        className="flex-1"
                      />
                      <Button
                        onClick={handleWebSearch}
                        disabled={!searchQuery.trim() || isSearching}
                      >
                        {isSearching ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Search className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    
                    <ScrollArea className="flex-1">
                      <div className="space-y-4">
                        {searchResults.map((result, index) => (
                          <div key={index} className="border rounded-lg p-4">
                            <h3 className="font-medium mb-2">
                              <a 
                                href={result.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                              >
                                {result.name}
                              </a>
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {result.host_name} • {result.date}
                            </p>
                            <p className="text-sm">{result.snippet}</p>
                          </div>
                        ))}
                        {searchResults.length === 0 && !isSearching && (
                          <div className="text-center text-muted-foreground py-8">
                            <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>No search results yet. Enter a query above to search the web!</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
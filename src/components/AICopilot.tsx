import React, { useState, useEffect, useRef } from 'react';
import { aiService, AIInsight, AIResponse, AIStatus } from '../services/aiService';

interface Message {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  isLoading?: boolean;
}

interface AICopilotProps {
  data?: any;
  dataType?: string;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

const AICopilot: React.FC<AICopilotProps> = ({
  data,
  dataType = 'general',
  isOpen,
  onClose,
  title = 'AI Copilot'
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'insights' | 'summary'>('chat');
  const [insights, setInsights] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkAIStatus();
  }, []);

  useEffect(() => {
    if (isOpen && data) {
      generateInitialInsights();
    }
  }, [isOpen, data, dataType]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const checkAIStatus = async () => {
    try {
      const status = await aiService.getStatus();
      setAiStatus(status);
      
      if (!status.enabled) {
        setMessages([{
          id: Date.now().toString(),
          type: 'system',
          content: 'AI service is not available. Please configure OpenAI API key in the server environment.',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      console.error('Failed to check AI status:', error);
      setAiStatus({ enabled: false, message: 'AI service unavailable' });
    }
  };

  const generateInitialInsights = async () => {
    if (!data || !aiStatus?.enabled) return;

    try {
      setIsLoading(true);
      
      // Generate insights
      const insightsResult = await aiService.generateInsights(data, dataType);
      setInsights(insightsResult.insights);
      
      // Generate summary
      const summaryResult = await aiService.generateSummary(data, dataType);
      setSummary(summaryResult.summary || '');
      
      // Add welcome message
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        type: 'ai',
        content: `Hello! I've analyzed your ${dataType} data. You can ask me questions about the data, or check the Insights and Summary tabs for detailed analysis.`,
        timestamp: new Date()
      };
      
      setMessages([welcomeMessage]);
    } catch (error: any) {
      console.error('Failed to generate initial insights:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: 'system',
        content: `Failed to analyze data: ${error.message}`,
        timestamp: new Date()
      };
      setMessages([errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !aiStatus?.enabled || !data) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    const loadingMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: 'Analyzing your question...',
      timestamp: new Date(),
      isLoading: true
    };

    setMessages(prev => [...prev, userMessage, loadingMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await aiService.askQuestion(data, dataType, inputValue);
      
      setMessages(prev => 
        prev.map(msg => 
          msg.id === loadingMessage.id 
            ? { ...msg, content: response.insights, isLoading: false }
            : msg
        )
      );
    } catch (error: any) {
      console.error('Failed to get AI response:', error);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === loadingMessage.id 
            ? { 
                ...msg, 
                content: `Sorry, I couldn't process your question: ${error.message}`, 
                isLoading: false,
                type: 'system'
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatContent = (content: string) => {
    // Split content into sections and format
    const sections = content.split(/\n(?=\d+\.|\*|\-)/);
    return sections.map((section, index) => (
      <div key={index} className="mb-2">
        {section.split('\n').map((line, lineIndex) => (
          <div key={lineIndex} className={line.trim().startsWith('*') || line.trim().startsWith('-') ? 'ml-4' : ''}>
            {line}
          </div>
        ))}
      </div>
    ));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-5/6 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-beige-200">
          <h2 className="text-xl font-semibold text-beige-800">{title}</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${aiStatus?.enabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-beige-600">
                {aiStatus?.enabled ? 'AI Ready' : 'AI Unavailable'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-beige-500 hover:text-beige-700 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-beige-200">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'chat'
                ? 'text-beige-800 border-b-2 border-beige-600'
                : 'text-beige-600 hover:text-beige-800'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'insights'
                ? 'text-beige-800 border-b-2 border-beige-600'
                : 'text-beige-600 hover:text-beige-800'
            }`}
          >
            Insights
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'summary'
                ? 'text-beige-800 border-b-2 border-beige-600'
                : 'text-beige-600 hover:text-beige-800'
            }`}
          >
            Summary
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'chat' && (
            <div className="h-full flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-3xl p-3 rounded-lg ${
                        message.type === 'user'
                          ? 'bg-beige-600 text-white'
                          : message.type === 'system'
                          ? 'bg-red-100 text-red-800 border border-red-200'
                          : 'bg-beige-100 text-beige-800'
                      }`}
                    >
                      {message.isLoading ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin w-4 h-4 border-2 border-beige-600 border-t-transparent rounded-full"></div>
                          {message.content}
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{message.content}</div>
                      )}
                      <div className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              {aiStatus?.enabled && data && (
                <div className="p-4 border-t border-beige-200">
                  <div className="flex gap-2">
                    <textarea
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything about the data..."
                      className="flex-1 p-3 border border-beige-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-beige-500"
                      rows={2}
                      disabled={isLoading}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!inputValue.trim() || isLoading}
                      className="px-6 py-2 bg-beige-600 text-white rounded-lg hover:bg-beige-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Send
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="h-full overflow-y-auto p-4">
              {insights ? (
                <div className="prose max-w-none">
                  <h3 className="text-lg font-semibold text-beige-800 mb-4">Data Insights</h3>
                  <div className="text-beige-700 whitespace-pre-wrap">
                    {formatContent(insights)}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-beige-600">
                  {aiStatus?.enabled ? 'Generating insights...' : 'AI service not available'}
                </div>
              )}
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="h-full overflow-y-auto p-4">
              {summary ? (
                <div className="prose max-w-none">
                  <h3 className="text-lg font-semibold text-beige-800 mb-4">Executive Summary</h3>
                  <div className="text-beige-700 whitespace-pre-wrap">
                    {summary}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-beige-600">
                  {aiStatus?.enabled ? 'Generating summary...' : 'AI service not available'}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AICopilot;
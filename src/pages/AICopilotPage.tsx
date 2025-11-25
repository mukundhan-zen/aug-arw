import React, { useState, useEffect } from 'react';
import { Bot, MessageCircle, Lightbulb, FileText, AlertCircle } from 'lucide-react';

const AICopilotPage: React.FC = () => {
  const [aiStatus, setAiStatus] = useState<{ enabled: boolean; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAIStatus();
  }, []);

  const checkAIStatus = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/ai/status');
      if (response.ok) {
        const status = await response.json();
        setAiStatus(status);
      } else {
        setAiStatus({ enabled: false, message: 'AI service not available' });
      }
    } catch (error) {
      console.error('Failed to check AI status:', error);
      setAiStatus({ enabled: false, message: 'AI service not configured' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container">
        <div className="flex items-center justify-center h-64">
          <div className="loading-spinner w-8 h-8"></div>
          <span className="ml-3 text-secondary">Checking AI service status...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="mb-6">
        <h1 className="h1 flex items-center">
          <Bot className="w-8 h-8 mr-3 text-primary" />
          AI Copilot
        </h1>
        <p className="text-tertiary">
          Intelligent data analysis and insights powered by OpenAI
        </p>
      </div>

      {/* AI Status Card */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${aiStatus?.enabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <div>
              <h3 className="h3 mb-1">AI Service Status</h3>
              <p className="text-tertiary text-small">
                {aiStatus?.message || 'Unknown status'}
              </p>
            </div>
          </div>
          <button
            onClick={checkAIStatus}
            className="btn-secondary text-small"
          >
            Refresh Status
          </button>
        </div>
      </div>

      {aiStatus?.enabled ? (
        <>
          {/* AI Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="card">
              <div className="flex items-center mb-4">
                <MessageCircle className="w-6 h-6 text-primary mr-3" />
                <h3 className="h3">Interactive Chat</h3>
              </div>
              <p className="text-tertiary text-small mb-4">
                Ask questions about your data in natural language and get intelligent responses.
              </p>
              <ul className="text-small text-secondary space-y-1">
                <li>• Natural language queries</li>
                <li>• Context-aware responses</li>
                <li>• Data-driven insights</li>
              </ul>
            </div>

            <div className="card">
              <div className="flex items-center mb-4">
                <Lightbulb className="w-6 h-6 text-primary mr-3" />
                <h3 className="h3">Smart Insights</h3>
              </div>
              <p className="text-tertiary text-small mb-4">
                Automatically generated analysis of trends, patterns, and key metrics.
              </p>
              <ul className="text-small text-secondary space-y-1">
                <li>• Trend identification</li>
                <li>• Risk assessment</li>
                <li>• Market analysis</li>
              </ul>
            </div>

            <div className="card">
              <div className="flex items-center mb-4">
                <FileText className="w-6 h-6 text-primary mr-3" />
                <h3 className="h3">Executive Summaries</h3>
              </div>
              <p className="text-tertiary text-small mb-4">
                Concise, professional summaries perfect for reports and presentations.
              </p>
              <ul className="text-small text-secondary space-y-1">
                <li>• Key highlights</li>
                <li>• Executive insights</li>
                <li>• Actionable recommendations</li>
              </ul>
            </div>
          </div>

          {/* How to Use */}
          <div className="card">
            <h2 className="h2 mb-4">How to Use AI Copilot</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="h3 mb-3">Access AI Insights</h3>
                <ol className="text-small text-secondary space-y-2">
                  <li>1. Navigate to any data page (Carriers, MYGA Rates, etc.)</li>
                  <li>2. Click the "AI Insights" button</li>
                  <li>3. The AI Copilot modal will open with automatic analysis</li>
                  <li>4. Switch between Chat, Insights, and Summary tabs</li>
                </ol>
              </div>
              <div>
                <h3 className="h3 mb-3">Example Questions</h3>
                <ul className="text-small text-secondary space-y-1">
                  <li>• "What are the highest rated products?"</li>
                  <li>• "Which carriers offer the best rates?"</li>
                  <li>• "What trends do you see in surrender periods?"</li>
                  <li>• "Compare withdrawal provisions across products"</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* AI Not Available */
        <div className="card text-center py-12">
          <AlertCircle className="w-16 h-16 text-warning mx-auto mb-4" />
          <h3 className="h3 mb-4">AI Service Not Available</h3>
          <p className="text-tertiary mb-6 max-w-md mx-auto">
            The AI Copilot requires OpenAI API configuration. Please contact your administrator to set up the OpenAI API key.
          </p>
          
          <div className="bg-accent p-4 rounded border-l-4 border-warning text-left max-w-2xl mx-auto">
            <h4 className="font-medium text-secondary mb-2">Setup Instructions:</h4>
            <ol className="text-small text-secondary space-y-1">
              <li>1. Obtain an OpenAI API key from <a href="https://platform.openai.com/" target="_blank" rel="noopener noreferrer" className="text-primary underline">platform.openai.com</a></li>
              <li>2. Add <code className="bg-card px-2 py-1 rounded text-xs">OPENAI_API_KEY=your_key_here</code> to server/.env</li>
              <li>3. Restart the backend server</li>
              <li>4. Refresh this page to check status</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};

export default AICopilotPage;
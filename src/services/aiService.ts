import apiService from './apiService';

export interface AIInsight {
  insights: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model: string;
}

export interface AIResponse {
  summary?: string;
  recommendations?: string;
  insights?: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model?: string;
}

export interface AIStatus {
  enabled: boolean;
  message: string;
}

class AIService {
  private baseUrl = '/api/ai';

  async getStatus(): Promise<AIStatus> {
    try {
      const response = await (apiService as any).client.get(`${this.baseUrl}/status`);
      return response.data;
    } catch (error) {
      console.error('Failed to get AI status:', error);
      throw new Error('Failed to check AI service status');
    }
  }

  async generateInsights(data: any, dataType: string, userQuery?: string): Promise<AIInsight> {
    try {
      const response = await (apiService as any).client.post(`${this.baseUrl}/insights`, {
        data,
        dataType,
        userQuery
      });
      return response.data;
    } catch (error: any) {
      console.error('Failed to generate insights:', error);
      throw new Error(error.response?.data?.error || 'Failed to generate insights');
    }
  }

  async askQuestion(data: any, dataType: string, question: string): Promise<AIInsight> {
    try {
      const response = await (apiService as any).client.post(`${this.baseUrl}/ask`, {
        data,
        dataType,
        question
      });
      return response.data;
    } catch (error: any) {
      console.error('Failed to ask question:', error);
      throw new Error(error.response?.data?.error || 'Failed to process question');
    }
  }

  async generateSummary(data: any, dataType: string): Promise<AIResponse> {
    try {
      const response = await (apiService as any).client.post(`${this.baseUrl}/summary`, {
        data,
        dataType
      });
      return response.data;
    } catch (error: any) {
      console.error('Failed to generate summary:', error);
      throw new Error(error.response?.data?.error || 'Failed to generate summary');
    }
  }

  async generateRecommendations(data: any, dataType: string, clientProfile?: string): Promise<AIResponse> {
    try {
      const response = await (apiService as any).client.post(`${this.baseUrl}/recommendations`, {
        data,
        dataType,
        clientProfile
      });
      return response.data;
    } catch (error: any) {
      console.error('Failed to generate recommendations:', error);
      throw new Error(error.response?.data?.error || 'Failed to generate recommendations');
    }
  }

  // Helper method to determine data type based on context
  getDataType(data: any, context?: string): string {
    if (context) {
      return context;
    }

    // Try to infer data type from structure
    if (Array.isArray(data) && data.length > 0) {
      const firstItem = data[0];
      
      if (firstItem.carrierCode && firstItem.carrierName) {
        return 'carriers';
      }
      
      if (firstItem.productCode || firstItem.annuityCode) {
        return 'annuity_products';
      }
      
      if (firstItem.rate || firstItem.currentRate) {
        return 'myga_rates';
      }
    } else if (typeof data === 'object' && data !== null) {
      if (data.productDetails || data.surrenderCharges) {
        return 'annuity_details';
      }
    }

    return 'general';
  }

  // Format insights for display
  formatInsights(insights: string): string[] {
    // Split by numbered sections or bullet points
    const sections = insights.split(/\n(?=\d+\.|\*|\-)/);
    return sections.filter(section => section.trim().length > 0);
  }

  // Extract key metrics from data for AI analysis
  extractKeyMetrics(data: any, dataType: string): any {
    if (!Array.isArray(data)) {
      return data;
    }

    const metrics: any = {
      totalCount: data.length,
      dataType
    };

    switch (dataType) {
      case 'carriers':
        metrics.uniqueCarriers = new Set(data.map(item => item.carrierCode)).size;
        break;
        
      case 'myga_rates':
        const rates = data.map(item => parseFloat(item.currentRate || item.rate || 0)).filter(rate => rate > 0);
        if (rates.length > 0) {
          metrics.averageRate = (rates.reduce((sum, rate) => sum + rate, 0) / rates.length).toFixed(2);
          metrics.minRate = Math.min(...rates).toFixed(2);
          metrics.maxRate = Math.max(...rates).toFixed(2);
        }
        break;
        
      case 'annuity_products':
        const ratings = data.map(item => item.rating).filter(Boolean);
        if (ratings.length > 0) {
          metrics.ratingDistribution = ratings.reduce((acc: any, rating: string) => {
            acc[rating] = (acc[rating] || 0) + 1;
            return acc;
          }, {});
        }
        break;
    }

    return { ...metrics, sampleData: data.slice(0, 3) };
  }
}

export const aiService = new AIService();
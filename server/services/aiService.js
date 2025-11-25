import OpenAI from 'openai';
import config from '../config/config.js';

class AIService {
  constructor() {
    console.log('🔧 Initializing AI Service...');
    console.log('🔑 OpenAI API Key present:', !!config.openai.apiKey);
    console.log('🔑 OpenAI API Key length:', config.openai.apiKey ? config.openai.apiKey.length : 0);
    console.log('🤖 OpenAI Model:', config.openai.model);
    
    if (!config.openai.apiKey) {
      console.warn('❌ OpenAI API key not configured. AI features will be disabled.');
      this.openai = null;
      return;
    }

    try {
      this.openai = new OpenAI({
        apiKey: config.openai.apiKey,
      });
      console.log('✅ OpenAI client initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize OpenAI client:', error);
      this.openai = null;
    }
  }

  isEnabled() {
    return this.openai !== null;
  }

  async generateInsights(data, dataType, userQuery = null) {
    if (!this.isEnabled()) {
      throw new Error('AI service is not configured. Please add OPENAI_API_KEY to your environment variables.');
    }

    try {
      const prompt = this.buildPrompt(data, dataType, userQuery);
      
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert financial analyst specializing in annuity products and insurance data. Provide clear, actionable insights based on the data provided. Focus on trends, patterns, recommendations, and key metrics that would be valuable to insurance professionals.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: config.openai.maxTokens,
        temperature: config.openai.temperature,
      });

      return {
        insights: completion.choices[0].message.content,
        usage: completion.usage,
        model: config.openai.model
      };
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  buildPrompt(data, dataType, userQuery) {
    const dataString = JSON.stringify(data, null, 2);
    const dataCount = Array.isArray(data) ? data.length : 1;

    let basePrompt = '';
    
    switch (dataType) {
      case 'carriers':
        basePrompt = `Analyze the following ${dataCount} insurance carriers data and provide insights about:
- Market coverage and carrier diversity
- Geographic distribution patterns
- Carrier code patterns and naming conventions
- Recommendations for carrier selection

Data:
${dataString}`;
        break;

      case 'myga_rates':
        basePrompt = `Analyze the following ${dataCount} MYGA (Multi-Year Guaranteed Annuity) products and provide insights about:
- Interest rate trends and competitiveness
- Premium ranges and accessibility
- Surrender period patterns
- Withdrawal provisions analysis
- Rating distribution and risk assessment
- State availability patterns
- Recommendations for different investor profiles

Data:
${dataString}`;
        break;

      case 'annuity_products':
        basePrompt = `Analyze the following ${dataCount} annuity products and provide insights about:
- Product type distribution (MYGA, Fixed, FIA)
- Rating analysis and risk assessment
- Surrender period trends
- Withdrawal provision patterns
- Account option diversity
- State availability analysis
- Competitive positioning
- Recommendations for different client needs

Data:
${dataString}`;
        break;

      case 'annuity_details':
        basePrompt = `Analyze the following detailed annuity product information and provide insights about:
- Product structure and features
- Surrender charge analysis
- Rate competitiveness
- Withdrawal flexibility
- Account options and investment choices
- Risk assessment based on ratings
- Suitability for different investor types
- Competitive advantages and disadvantages

Data:
${dataString}`;
        break;

      default:
        basePrompt = `Analyze the following financial/insurance data and provide relevant insights:

Data:
${dataString}`;
    }

    if (userQuery) {
      basePrompt += `\n\nSpecific Question: ${userQuery}`;
    }

    basePrompt += `\n\nPlease provide:
1. Key insights and trends
2. Notable patterns or anomalies
3. Risk considerations
4. Actionable recommendations
5. Market implications

Format your response in clear sections with bullet points where appropriate.`;

    return basePrompt;
  }

  async askQuestion(data, dataType, question) {
    return this.generateInsights(data, dataType, question);
  }

  async summarizeData(data, dataType) {
    if (!this.isEnabled()) {
      throw new Error('AI service is not configured.');
    }

    const prompt = `Provide a concise executive summary of this ${dataType} data in 2-3 sentences:

${JSON.stringify(data, null, 2)}`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: 'You are a financial analyst. Provide concise, professional summaries.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.5,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI Summary Error:', error);
      throw new Error(`AI summary failed: ${error.message}`);
    }
  }

  async generateRecommendations(data, dataType, clientProfile = null) {
    if (!this.isEnabled()) {
      throw new Error('AI service is not configured.');
    }

    let prompt = `Based on this ${dataType} data, provide specific product recommendations`;
    
    if (clientProfile) {
      prompt += ` for a client with the following profile: ${clientProfile}`;
    }

    prompt += `:\n\n${JSON.stringify(data, null, 2)}

Provide 3-5 specific recommendations with reasoning.`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert insurance advisor. Provide specific, actionable product recommendations.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 500,
        temperature: 0.6,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI Recommendations Error:', error);
      throw new Error(`AI recommendations failed: ${error.message}`);
    }
  }
}

export default new AIService();
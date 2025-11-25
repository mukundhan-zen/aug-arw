# AI Copilot Setup and Usage Guide

## Overview

The ARW API Data Explorer now includes an AI-powered copilot that provides intelligent insights and analysis of your annuity and insurance data using OpenAI's GPT models. This feature helps users understand trends, patterns, and make data-driven decisions.

## Features

- **Intelligent Data Analysis**: Automatically analyzes fetched data and provides insights
- **Interactive Chat**: Ask specific questions about your data
- **Executive Summaries**: Get concise overviews of data sets
- **Recommendations**: Receive AI-powered product recommendations
- **Multi-Data Type Support**: Works with carriers, MYGA rates, annuity products, and detailed annuity information

## Setup Instructions

### 1. OpenAI API Key Configuration

To enable AI features, you need to configure your OpenAI API key in the server environment:

1. **Get an OpenAI API Key**:
   - Visit [OpenAI Platform](https://platform.openai.com/)
   - Create an account or sign in
   - Navigate to API Keys section
   - Create a new API key

2. **Configure the Server**:
   - Open `server/.env` file
   - Add your OpenAI API key:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

3. **Restart the Server**:
   ```bash
   cd server
   npm start
   ```

### 2. Configuration Options

The AI service can be configured in `server/config/config.js`:

```javascript
openai: {
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4o-mini',           // AI model to use
  maxTokens: 1000,                // Maximum response length
  temperature: 0.7                // Response creativity (0-1)
}
```

Available models:
- `gpt-4o-mini` (recommended for cost-effectiveness)
- `gpt-4o` (for maximum capability)
- `gpt-3.5-turbo` (for basic functionality)

## Usage Guide

### Accessing the AI Copilot

The AI Copilot is available on all main data pages:

1. **Carrier List Page**: Click "AI Insights" button
2. **Carrier Products Page**: Click "AI Insights" button  
3. **MYGA Rates Page**: Click "AI Insights" button
4. **Annuity Details Page**: Available when viewing specific products

### AI Copilot Interface

The copilot opens in a modal with three tabs:

#### 1. Chat Tab
- **Interactive Q&A**: Ask specific questions about your data
- **Natural Language**: Use plain English to query your data
- **Context Aware**: The AI understands the current data context

Example questions:
- "What are the highest rated products?"
- "Which carriers offer the best rates for conservative investors?"
- "What trends do you see in surrender periods?"
- "Compare the withdrawal provisions across products"

#### 2. Insights Tab
- **Automatic Analysis**: Comprehensive analysis generated when data is loaded
- **Key Metrics**: Important statistics and patterns
- **Risk Assessment**: Evaluation of product ratings and risk factors
- **Market Trends**: Identification of patterns in the data

#### 3. Summary Tab
- **Executive Summary**: Concise 2-3 sentence overview
- **Quick Overview**: Perfect for presentations or reports
- **Key Highlights**: Most important points from the data

### Data Types Supported

#### Carriers Data
- Market coverage analysis
- Geographic distribution patterns
- Carrier diversity insights
- Selection recommendations

#### MYGA Rates Data
- Interest rate competitiveness analysis
- Premium range accessibility
- Surrender period patterns
- Withdrawal provisions analysis
- Rating distribution and risk assessment

#### Annuity Products Data
- Product type distribution analysis
- Rating and risk assessment
- Surrender period trends
- Withdrawal provision patterns
- State availability analysis
- Competitive positioning

#### Annuity Details Data
- Product structure analysis
- Surrender charge evaluation
- Rate competitiveness assessment
- Investment option analysis
- Suitability recommendations

## Best Practices

### 1. Asking Effective Questions

**Good Questions**:
- "What products would you recommend for a 65-year-old conservative investor?"
- "Which carriers have the most competitive rates in the 5-year MYGA category?"
- "What are the key differences between these annuity products?"

**Avoid**:
- Very broad questions without context
- Questions about data not currently loaded
- Personal financial advice requests

### 2. Understanding AI Responses

- **Data-Driven**: All insights are based on the currently loaded data
- **Contextual**: Responses consider the specific data type and context
- **Professional**: Focused on insurance and financial analysis
- **Objective**: Based on quantitative analysis, not personal opinions

### 3. Data Privacy

- **No Data Storage**: Your data is not stored by OpenAI
- **Secure Transmission**: All API calls are encrypted
- **Local Processing**: Data analysis happens in real-time
- **No Personal Info**: Avoid including personal client information in questions

## Troubleshooting

### AI Service Not Available

If you see "AI service not available":

1. **Check API Key**: Ensure `OPENAI_API_KEY` is set in `server/.env`
2. **Restart Server**: Restart the backend server after adding the API key
3. **Check Logs**: Look at server console for error messages
4. **Verify Account**: Ensure your OpenAI account has available credits

### Common Error Messages

- **"AI service is not configured"**: API key is missing or invalid
- **"AI analysis failed"**: Temporary OpenAI service issue, try again
- **"Failed to generate insights"**: Data format issue or API limit reached

### Performance Optimization

- **Data Size**: Large datasets may take longer to analyze
- **Rate Limits**: OpenAI has rate limits; avoid rapid successive requests
- **Token Limits**: Very large datasets may be truncated for analysis

## API Endpoints

The AI copilot uses these backend endpoints:

- `GET /api/ai/status` - Check AI service availability
- `POST /api/ai/insights` - Generate comprehensive insights
- `POST /api/ai/ask` - Ask specific questions
- `POST /api/ai/summary` - Generate executive summaries
- `POST /api/ai/recommendations` - Get product recommendations

## Cost Considerations

- **Token Usage**: Costs are based on tokens processed
- **Model Selection**: `gpt-4o-mini` is most cost-effective
- **Data Size**: Larger datasets consume more tokens
- **Usage Patterns**: Frequent analysis increases costs

Monitor your OpenAI usage dashboard to track costs.

## Security Notes

- **API Key Security**: Never commit API keys to version control
- **Environment Variables**: Always use environment variables for sensitive data
- **Access Control**: AI features require user authentication
- **Data Handling**: No sensitive data is logged or stored

## Support

For issues with the AI Copilot:

1. Check this documentation
2. Verify OpenAI API key configuration
3. Review server logs for error details
4. Ensure OpenAI account has sufficient credits
5. Contact system administrator if issues persist

## Future Enhancements

Planned improvements:
- Custom analysis templates
- Historical trend analysis
- Comparative market analysis
- Export AI insights to PDF
- Integration with additional AI models
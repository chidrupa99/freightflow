const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', 'src', 'Key.env') });

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { mode, startLocation, endLocation, startTime, estimatedDurationHours, costEstimate } = req.body;

    // Validate required fields
    if (!mode || !startLocation || !endLocation) {
      return res.status(400).json({ 
        suggestions: [],
        error: 'Missing required fields: mode, startLocation, endLocation' 
      });
    }

    // Format the prompt
    const prompt = `You are a logistics AI assistant. Given the following shipment leg, suggest 1–3 actions to reduce delivery risk, lower cost, or improve reliability.

Shipment Details:
- Mode: ${mode}
- From: ${startLocation}
- To: ${endLocation}
- Start Time: ${startTime || 'Not specified'}
- Estimated Duration (hrs): ${estimatedDurationHours || 'Not specified'}
- Estimated Cost: $${costEstimate || 'Not specified'}

Respond with only bullet-point suggestions.`;

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API Error:', errorData);
      return res.status(500).json({ 
        suggestions: [],
        error: 'Failed to get AI suggestions' 
      });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return res.status(500).json({ 
        suggestions: [],
        error: 'No response from AI' 
      });
    }

    // Parse bullet points from response
    const suggestions = content
      .split('\n')
      .filter(line => line.trim().startsWith('•') || line.trim().startsWith('-'))
      .map(line => line.replace(/^[•\-]\s*/, '').trim())
      .filter(suggestion => suggestion.length > 0);

    res.json({ suggestions });

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ 
      suggestions: [],
      error: 'Internal server error' 
    });
  }
}; 
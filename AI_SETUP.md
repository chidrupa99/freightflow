# AI Suggestions Setup

This FreightFlow app now includes AI-powered suggestions using OpenAI's GPT-3.5-turbo model.

## Setup Instructions

### 1. API Key Configuration
The OpenAI API key is already configured in `src/Key.env`. The server will automatically load this key.

### 2. Running the Application

#### Option A: Run both server and client (Recommended)
```bash
npm run dev
```
This will start both the Express server (port 3001) and React app (port 3000) simultaneously.

#### Option B: Run separately
```bash
# Terminal 1: Start the server
npm run server

# Terminal 2: Start the React app
npm start
```

### 3. How it Works

- **Frontend**: React app calls `/api/ai-suggestions` endpoint
- **Backend**: Express server securely calls OpenAI API with your key
- **Fallback**: If AI fails, falls back to mock suggestions
- **Security**: API key stays on backend, never exposed to frontend

### 4. AI Suggestions Features

- **Real-time**: Suggestions update as you edit shipment legs
- **Context-aware**: Considers mode, route, timing, and cost
- **Actionable**: Provides specific recommendations for optimization
- **Fallback**: Mock suggestions when AI is unavailable

### 5. API Endpoint

```
POST /api/ai-suggestions
Content-Type: application/json

{
  "mode": "Truck",
  "startLocation": "New York, NY",
  "endLocation": "Chicago, IL", 
  "startTime": "2025-06-23T09:00:00Z",
  "estimatedDurationHours": 12,
  "costEstimate": 7500
}
```

### 6. Troubleshooting

- **Server not starting**: Check if port 3001 is available
- **AI suggestions failing**: Check console for API errors
- **CORS issues**: Server includes CORS middleware
- **API key issues**: Verify the key in `src/Key.env` is valid

The app will automatically use mock suggestions if the AI service is unavailable, ensuring it always works. 
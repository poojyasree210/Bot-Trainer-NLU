import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ChatSectionProps {
  botType?: string;
  botName?: string;
}

const getBotResponse = (userMessage: string, botType: string = 'general'): string => {
  const lowerMessage = userMessage.toLowerCase();
  
  // Greeting responses
  if (lowerMessage.match(/\b(hello|hi|hey|greetings)\b/)) {
    return "Hi there! How can I help you today? 😊";
  }
  
  // Bot type specific responses
  switch (botType) {
    case 'study':
      if (lowerMessage.match(/\b(study|exam|test|learn|homework)\b/)) {
        return "📚 Great! Here's a study tip: Break your study sessions into 25-minute focused chunks with 5-minute breaks. What subject are you working on?";
      }
      if (lowerMessage.match(/\b(motivation|tired|give up)\b/)) {
        return "💪 You've got this! Remember, every expert was once a beginner. Keep pushing forward!";
      }
      return "I'm here to help with your studies! Ask me about study techniques, motivation, or exam preparation.";
      
    case 'travel':
      if (lowerMessage.match(/\b(trip|travel|flight|vacation|destination)\b/)) {
        return "✈️ How exciting! I'd suggest checking out places like Bali for beaches, Japan for culture, or Switzerland for mountains. Where are you thinking of going?";
      }
      if (lowerMessage.match(/\b(budget|cheap|affordable)\b/)) {
        return "💰 For budget travel, consider Southeast Asia, Eastern Europe, or South America. They offer amazing experiences at great prices!";
      }
      return "Ready for an adventure? Ask me about destinations, travel tips, or trip planning!";
      
    case 'finance':
      if (lowerMessage.match(/\b(budget|save|money|invest|finance)\b/)) {
        return "💰 Smart thinking! Start with the 50-30-20 rule: 50% needs, 30% wants, 20% savings. What's your financial goal?";
      }
      if (lowerMessage.match(/\b(debt|loan|credit)\b/)) {
        return "📊 Focus on paying off high-interest debt first. Consider the snowball or avalanche method for debt reduction.";
      }
      return "Let's talk about your finances! I can help with budgeting, saving tips, and financial planning.";
      
    case 'health':
      if (lowerMessage.match(/\b(health|fitness|exercise|workout|diet)\b/)) {
        return "🏥 Health is wealth! Aim for 30 minutes of exercise daily and stay hydrated. What health goals are you working on?";
      }
      if (lowerMessage.match(/\b(sleep|tired|rest)\b/)) {
        return "😴 Quality sleep is crucial! Try to get 7-9 hours per night. Establish a bedtime routine and avoid screens before sleep.";
      }
      return "Your health matters! Ask me about fitness, nutrition, or wellness tips.";
      
    case 'entertainment':
      if (lowerMessage.match(/\b(movie|film|watch)\b/)) {
        return "🎬 Looking for something to watch? Try 'Inception' for mind-bending action, 'The Grand Budapest Hotel' for quirky charm, or 'Parasite' for a thriller!";
      }
      if (lowerMessage.match(/\b(music|song|listen)\b/)) {
        return "🎵 Music mood! Check out playlists on Spotify or explore genres like lo-fi for studying, jazz for relaxation, or EDM for energy!";
      }
      if (lowerMessage.match(/\b(bored|fun|activity)\b/)) {
        return "🎮 Try something new! How about board games, a virtual museum tour, or learning a new skill online?";
      }
      return "Let's have some fun! Ask me about movies, music, games, or activities!";
      
    default: // general
      if (lowerMessage.match(/\b(thank|thanks)\b/)) {
        return "You're welcome! Happy to help anytime! 😊";
      }
      if (lowerMessage.match(/\b(how are you|what's up|wassup)\b/)) {
        return "I'm doing great, thanks for asking! How can I assist you today?";
      }
      if (lowerMessage.match(/\b(help|assist|support)\b/)) {
        return "I'm here to help! Just tell me what you need assistance with.";
      }
      return "I'm thinking... tell me more! What can I help you with? 🤔";
  }
};

const ChatSection = ({ botType = 'general', botName = 'Bot' }: ChatSectionProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    const botResponse = getBotResponse(inputValue, botType);
    
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: botResponse,
      sender: 'bot',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage, botMessage]);
    setInputValue('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Chat with {botName}</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] w-full rounded-md border p-4 mb-4">
          {messages.length === 0 ? (
            <p className="text-muted-foreground text-center">Start a conversation with your bot...</p>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg px-4 py-2 ${
                      message.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="flex gap-2">
          <Input
            placeholder="Type your message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <Button onClick={handleSendMessage}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChatSection;

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface BotModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBotCreated: () => void;
}

const botTypes = [
  { value: 'study', label: 'Study Bot', emoji: '📚', description: 'Helps with learning tasks and exam prep' },
  { value: 'travel', label: 'Travel Bot', emoji: '✈️', description: 'Provides trip suggestions and travel tips' },
  { value: 'finance', label: 'Finance Bot', emoji: '💰', description: 'Assists with budgeting and financial advice' },
  { value: 'health', label: 'Health Bot', emoji: '🏥', description: 'Offers wellness tips and health reminders' },
  { value: 'entertainment', label: 'Entertainment Bot', emoji: '🎬', description: 'Recommends movies, music, and fun activities' },
  { value: 'general', label: 'General Chat Bot', emoji: '💬', description: 'Versatile assistant for everyday conversations' },
];

export const BotModal = ({ open, onOpenChange, onBotCreated }: BotModalProps) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedBot = botTypes.find(bt => bt.value === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !type) {
      toast({
        title: "Missing Information",
        description: "Please provide both bot name and type.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const botData = botTypes.find(bt => bt.value === type);

      const { error } = await supabase
        .from('bots')
        .insert({
          name,
          type,
          description: botData?.description || '',
          user_id: user.id,
        });

      if (error) throw error;

      toast({
        title: "Bot Created Successfully",
        description: `${name} is ready to chat!`,
      });

      setName('');
      setType('');
      onOpenChange(false);
      onBotCreated();
    } catch (error: any) {
      toast({
        title: "Failed to create bot",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Bot</DialogTitle>
          <DialogDescription>
            Create an AI bot assistant tailored to your needs
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="bot-name">Bot Name</Label>
            <Input
              id="bot-name"
              placeholder="Enter bot name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="bot-type">Bot Type</Label>
            <Select value={type} onValueChange={setType} disabled={loading}>
              <SelectTrigger id="bot-type">
                <SelectValue placeholder="Select bot type" />
              </SelectTrigger>
              <SelectContent>
                {botTypes.map((bot) => (
                  <SelectItem key={bot.value} value={bot.value}>
                    <span className="flex items-center gap-2">
                      <span>{bot.emoji}</span>
                      <span>{bot.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedBot && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                <span className="mr-2">{selectedBot.emoji}</span>
                {selectedBot.description}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Bot'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

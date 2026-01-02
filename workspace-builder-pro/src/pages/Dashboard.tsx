import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { WorkspaceModal } from '@/components/WorkspaceModal';
import { BotModal } from '@/components/BotModal';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Folder, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Workspace {
  id: string;
  name: string;
  type: string;
  created_at: string;
}

interface Bot {
  id: string;
  name: string;
  type: string;
  description: string;
  created_at: string;
}

const botEmojis: Record<string, string> = {
  study: '📚',
  travel: '✈️',
  finance: '💰',
  health: '🏥',
  entertainment: '🎬',
  general: '💬',
};

const Dashboard = () => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [botModalOpen, setBotModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [workspaceToDelete, setWorkspaceToDelete] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchWorkspaces();
    fetchBots();
  }, [user, navigate]);

  const fetchWorkspaces = async () => {
    try {
      const { data, error } = await supabase
        .from('workspaces')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWorkspaces(data || []);
    } catch (error: any) {
      toast({
        title: "Failed to load workspaces",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBots = async () => {
    try {
      const { data, error } = await supabase
        .from('bots')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBots(data || []);
    } catch (error: any) {
      console.error('Failed to load bots:', error);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!workspaceToDelete) return;

    try {
      const { error } = await supabase
        .from('workspaces')
        .delete()
        .eq('id', workspaceToDelete);

      if (error) throw error;

      toast({
        title: "Workspace deleted successfully",
        description: "Your workspace has been removed.",
      });

      setWorkspaces(workspaces.filter(w => w.id !== workspaceToDelete));
    } catch (error: any) {
      toast({
        title: "Failed to delete workspace",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setWorkspaceToDelete(null);
    }
  };

  const openDeleteDialog = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWorkspaceToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleWorkspaceClick = (id: string) => {
    navigate(`/workspace/${id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">My Workspaces</h2>
          <p className="text-muted-foreground">
            Manage your training workspaces and datasets
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading workspaces...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Create New Workspace Card */}
            <Card
              className="cursor-pointer border-2 border-dashed hover:border-primary hover:shadow-lg transition-all duration-300"
              onClick={() => setModalOpen(true)}
            >
              <CardContent className="flex flex-col items-center justify-center h-full min-h-[200px] p-6">
                <div className="rounded-full bg-primary/10 p-4 mb-4">
                  <Plus className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">Create New Workspace</h3>
                <p className="text-sm text-muted-foreground text-center mt-2">
                  Start a new training project
                </p>
              </CardContent>
            </Card>

            {/* Workspace Cards */}
            {workspaces.map((workspace) => (
              <Card
                key={workspace.id}
                className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] relative group"
                onClick={() => handleWorkspaceClick(workspace.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="rounded-lg bg-gradient-to-br from-primary to-accent p-3">
                      <Folder className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-muted px-2 py-1 rounded-full">
                        {workspace.type}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => openDeleteDialog(workspace.id, e)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardTitle className="mt-4">{workspace.name}</CardTitle>
                  <CardDescription>
                    Created {new Date(workspace.created_at).toLocaleDateString()}
                  </CardDescription>
                  <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
                    <span>Datasets: 1</span>
                    <span>•</span>
                    <span>Bots: 0</span>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}

        {!loading && workspaces.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No workspaces yet. Create your first one!</p>
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Workspace
            </Button>
          </div>
        )}

        {/* Your Bots Section */}
        {!loading && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Your Bots</h2>
              <Button onClick={() => setBotModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Bot
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bots.length === 0 ? (
                <Card
                  className="cursor-pointer border-2 border-dashed hover:border-primary hover:shadow-lg transition-all duration-300"
                  onClick={() => setBotModalOpen(true)}
                >
                  <CardContent className="flex flex-col items-center justify-center h-full min-h-[180px] p-6">
                    <div className="rounded-full bg-primary/10 p-4 mb-4">
                      <Plus className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold">Create Your First Bot</h3>
                    <p className="text-sm text-muted-foreground text-center mt-2">
                      Start building AI assistants
                    </p>
                  </CardContent>
                </Card>
              ) : (
                bots.map((bot) => (
                  <Card key={bot.id} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="rounded-lg bg-gradient-to-br from-green-500 to-teal-500 p-3 w-fit">
                          <span className="text-2xl">{botEmojis[bot.type] || '🤖'}</span>
                        </div>
                        <span className="text-xs bg-muted px-2 py-1 rounded-full">
                          {bot.type}
                        </span>
                      </div>
                      <CardTitle className="mt-4 flex items-center gap-2">
                        {bot.name}
                      </CardTitle>
                      <CardDescription>
                        {bot.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <WorkspaceModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onWorkspaceCreated={fetchWorkspaces}
      />

      <BotModal
        open={botModalOpen}
        onOpenChange={setBotModalOpen}
        onBotCreated={fetchBots}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this workspace. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteWorkspace} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Dashboard;

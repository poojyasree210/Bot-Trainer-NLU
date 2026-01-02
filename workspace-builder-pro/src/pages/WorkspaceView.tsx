import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Upload, Play, TestTube, CheckCircle, ArrowLeft, Eye } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import DatasetPreviewModal from '@/components/DatasetPreviewModal';
import ChatSection from '@/components/ChatSection';

interface Workspace {
  id: string;
  name: string;
  type: string;
  created_at: string;
}

const WorkspaceView = () => {
  const { id } = useParams<{ id: string }>();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [dataset, setDataset] = useState<any>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (id) {
      fetchWorkspace();
    }
  }, [user, id, navigate]);

  const fetchWorkspace = async () => {
    try {
      const { data, error } = await supabase
        .from('workspaces')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setWorkspace(data);
    } catch (error: any) {
      toast({
        title: "Failed to load workspace",
        description: error.message,
        variant: "destructive",
      });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !['csv', 'json'].includes(fileExtension)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a CSV or JSON file",
        variant: "destructive",
      });
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        let parsedData: any[] = [];
        
        if (fileExtension === 'json') {
          parsedData = JSON.parse(content);
          if (!Array.isArray(parsedData)) {
            parsedData = [parsedData];
          }
        } else if (fileExtension === 'csv') {
          const lines = content.split('\n').filter(line => line.trim());
          if (lines.length > 0) {
            const headers = lines[0].split(',').map(h => h.trim());
            parsedData = lines.slice(1, Math.min(6, lines.length)).map(line => {
              const values = line.split(',').map(v => v.trim());
              const obj: any = {};
              headers.forEach((header, idx) => {
                obj[header] = values[idx] || '';
              });
              return obj;
            });
          }
        }

        const datasetInfo = {
          name: file.name,
          size: file.size,
          totalRows: fileExtension === 'csv' ? content.split('\n').length - 1 : parsedData.length,
          preview: parsedData.slice(0, 5),
          type: fileExtension as 'csv' | 'json',
        };

        setDataset(datasetInfo);
        localStorage.setItem(`dataset_${id}`, JSON.stringify(datasetInfo));
        
        toast({
          title: "Dataset Uploaded Successfully",
          description: `${file.name} has been uploaded`,
        });
      };
      reader.readAsText(file);
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handlePreviewClick = () => {
    if (!dataset) {
      toast({
        title: "No Dataset",
        description: "Please upload a dataset first",
        variant: "destructive",
      });
      return;
    }
    setPreviewModalOpen(true);
  };

  const handleActionClick = (action: string) => {
    toast({
      title: "Coming Soon",
      description: `${action} feature will be available in Milestone 2`,
    });
  };

  useEffect(() => {
    const savedDataset = localStorage.getItem(`dataset_${id}`);
    if (savedDataset) {
      setDataset(JSON.parse(savedDataset));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return null;
  }

  const actions = [
    {
      icon: Play,
      title: "Train",
      description: "Start model training",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: TestTube,
      title: "Test",
      description: "Test your trained model",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: CheckCircle,
      title: "Validate",
      description: "Validate model accuracy",
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-3xl font-bold">{workspace.name}</h2>
            <span className="text-sm bg-muted px-3 py-1 rounded-full">
              {workspace.type}
            </span>
          </div>
          <p className="text-muted-foreground">
            Created on {new Date(workspace.created_at).toLocaleDateString()}
          </p>
        </div>

        {/* Dataset Upload Section */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Dataset Management</h3>
          <div className="flex gap-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Card className="flex-1 hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <div className="rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 p-3 w-fit mb-3">
                  <Upload className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-lg">Upload Dataset</CardTitle>
                <CardDescription>Upload your training data (CSV or JSON)</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={handleUploadClick}>
                  Choose File
                </Button>
                {dataset && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Current: {dataset.name}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="flex-1 hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 p-3 w-fit mb-3">
                  <Eye className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-lg">Preview Dataset</CardTitle>
                <CardDescription>View uploaded dataset details</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={handlePreviewClick}
                  disabled={!dataset}
                >
                  Preview Data
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Cards */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Training Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <Card
                  key={action.title}
                  className="cursor-not-allowed opacity-75 hover:opacity-100 transition-all duration-300"
                >
                  <CardHeader>
                    <div className={`rounded-lg bg-gradient-to-br ${action.color} p-3 w-fit mb-3`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-lg">{action.title}</CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      className="w-full"
                      disabled
                      onClick={() => handleActionClick(action.title)}
                    >
                      Coming in Milestone 2
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Chat Section */}
        <ChatSection botType={workspace.type.toLowerCase()} botName={`${workspace.name} Assistant`} />
      </div>

      <DatasetPreviewModal
        open={previewModalOpen}
        onOpenChange={setPreviewModalOpen}
        dataset={dataset}
      />
    </div>
  );
};

export default WorkspaceView;

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Database,
  Download,
  Key,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Clock,
  FileJson,
  Shield,
  TrendingUp,
  Users,
  Activity,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

interface Dataset {
  id: string;
  name: string;
  description: string;
  recordCount: number;
  lastUpdated: string;
  format: string;
  size: string;
  category: string;
}

interface ApiKey {
  id: string;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
  status: 'active' | 'revoked';
}

export default function InsuranceDatasets() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showApiKey, setShowApiKey] = useState<string | null>(null);

  // Sample datasets
  const datasets: Dataset[] = [
    {
      id: '1',
      name: 'Chronic Conditions Trends',
      description: 'Anonymized dataset of chronic condition diagnoses across age groups',
      recordCount: 15420,
      lastUpdated: '2025-04-10',
      format: 'CSV, JSON',
      size: '24.5 MB',
      category: 'Population Health',
    },
    {
      id: '2',
      name: 'Claims Analytics Summary',
      description: 'Aggregated claims data with approval rates and processing times',
      recordCount: 8750,
      lastUpdated: '2025-04-08',
      format: 'JSON',
      size: '12.1 MB',
      category: 'Claims',
    },
    {
      id: '3',
      name: 'Risk Score Distribution',
      description: 'Population risk scores segmented by demographics',
      recordCount: 32100,
      lastUpdated: '2025-04-12',
      format: 'CSV',
      size: '8.3 MB',
      category: 'Risk Analysis',
    },
    {
      id: '4',
      name: 'Treatment Outcomes',
      description: 'De-identified treatment effectiveness data',
      recordCount: 5600,
      lastUpdated: '2025-04-05',
      format: 'JSON, Parquet',
      size: '45.2 MB',
      category: 'Clinical',
    },
  ];

  // Sample API keys
  const apiKeys: ApiKey[] = [
    {
      id: '1',
      name: 'Production API Key',
      key: 'hsp_live_xk8j2m9p4q7r5t6w1y3z',
      created: '2025-03-15',
      lastUsed: '2025-04-12',
      status: 'active',
    },
    {
      id: '2',
      name: 'Development Key',
      key: 'hsp_test_a1b2c3d4e5f6g7h8i9j0',
      created: '2025-02-20',
      lastUsed: '2025-04-10',
      status: 'active',
    },
  ];

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/insurance/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      // Simulate loading
      setTimeout(() => setLoading(false), 500);
    }
  }, [user]);

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast({
      title: 'Copied!',
      description: 'API key copied to clipboard',
    });
  };

  const handleDownloadDataset = (dataset: Dataset) => {
    toast({
      title: 'Download Started',
      description: `Downloading ${dataset.name}...`,
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Population Health':
        return <Users className="w-4 h-4" />;
      case 'Claims':
        return <FileJson className="w-4 h-4" />;
      case 'Risk Analysis':
        return <TrendingUp className="w-4 h-4" />;
      case 'Clinical':
        return <Activity className="w-4 h-4" />;
      default:
        return <Database className="w-4 h-4" />;
    }
  };

  if (authLoading || loading) {
    return (
      <DesktopOnlyGuard>
        <InsuranceLayout>
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          </div>
        </InsuranceLayout>
      </DesktopOnlyGuard>
    );
  }

  return (
    <DesktopOnlyGuard>
      <InsuranceLayout>
        <div className="space-y-6 animate-fade-in">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Datasets & API
            </h1>
            <p className="text-muted-foreground mt-1">
              Access anonymized datasets and manage API integrations
            </p>
          </div>

          <Tabs defaultValue="datasets" className="space-y-6">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="datasets" className="gap-2">
                <Database className="w-4 h-4" />
                Datasets
              </TabsTrigger>
              <TabsTrigger value="api" className="gap-2">
                <Key className="w-4 h-4" />
                API Keys
              </TabsTrigger>
            </TabsList>

            {/* Datasets Tab */}
            <TabsContent value="datasets" className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <Shield className="w-3 h-3" />
                    HIPAA Compliant
                  </Badge>
                  <Badge variant="outline">
                    {datasets.length} Datasets Available
                  </Badge>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {datasets.map((dataset) => (
                  <Card key={dataset.id} className="hospi-card hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-muted">
                            {getCategoryIcon(dataset.category)}
                          </div>
                          <div>
                            <CardTitle className="text-base">{dataset.name}</CardTitle>
                            <Badge variant="outline" className="mt-1 text-[10px]">
                              {dataset.category}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <CardDescription className="mt-2">
                        {dataset.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                        <div>
                          <p className="text-muted-foreground text-xs">Records</p>
                          <p className="font-medium">{dataset.recordCount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Size</p>
                          <p className="font-medium">{dataset.size}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Format</p>
                          <p className="font-medium">{dataset.format}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Updated</p>
                          <p className="font-medium">{dataset.lastUpdated}</p>
                        </div>
                      </div>
                      <Button
                        className="w-full gap-2"
                        onClick={() => handleDownloadDataset(dataset)}
                      >
                        <Download className="w-4 h-4" />
                        Download Dataset
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* API Keys Tab */}
            <TabsContent value="api" className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Manage your API keys for programmatic access to datasets
                </p>
                <Button size="sm" className="gap-2">
                  <Key className="w-4 h-4" />
                  Generate New Key
                </Button>
              </div>

              <Card className="hospi-card">
                <CardHeader>
                  <CardTitle className="text-lg">Your API Keys</CardTitle>
                  <CardDescription>
                    Use these keys to authenticate API requests
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-4">
                      {apiKeys.map((apiKey) => (
                        <div
                          key={apiKey.id}
                          className="bg-muted/30 rounded-lg p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Key className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">{apiKey.name}</span>
                            </div>
                            <Badge
                              variant={apiKey.status === 'active' ? 'default' : 'destructive'}
                              className="text-xs"
                            >
                              {apiKey.status}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-2">
                            <Input
                              type={showApiKey === apiKey.id ? 'text' : 'password'}
                              value={apiKey.key}
                              readOnly
                              className="font-mono text-sm bg-background"
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                setShowApiKey(showApiKey === apiKey.id ? null : apiKey.id)
                              }
                            >
                              {showApiKey === apiKey.id ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCopyKey(apiKey.key)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Created: {apiKey.created}
                            </span>
                            <span className="flex items-center gap-1">
                              <Activity className="w-3 h-3" />
                              Last used: {apiKey.lastUsed}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* API Documentation Preview */}
              <Card className="hospi-card">
                <CardHeader>
                  <CardTitle className="text-lg">Quick Start</CardTitle>
                  <CardDescription>
                    Example API request to fetch datasets
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted rounded-lg p-4 font-mono text-sm overflow-x-auto">
                    <pre className="text-foreground">
{`curl -X GET "https://api.hospi.health/v1/datasets" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import PhysicianLayout from '@/components/physician/PhysicianLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquare, Calendar, FileText, Shield, Stethoscope } from 'lucide-react';
import { format } from 'date-fns';

interface Comment {
  id: string;
  record_id: string;
  doctor_name: string;
  physician_designation: string | null;
  comment: string;
  created_at: string;
  is_professional_comment: boolean;
  record_title?: string;
}

export default function PhysicianComments() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/physician/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchComments();
    }
  }, [user]);

  const fetchComments = async () => {
    try {
      // Fetch physician's comments
      const { data: commentsData, error } = await supabase
        .from('physician_comments')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_professional_comment', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get record titles
      const recordIds = [...new Set(commentsData?.map(c => c.record_id) || [])];
      
      if (recordIds.length > 0) {
        const { data: records } = await supabase
          .from('medical_records')
          .select('id, title')
          .in('id', recordIds);

        const recordMap = new Map(records?.map(r => [r.id, r.title]) || []);

        const commentsWithTitles = commentsData?.map(c => ({
          ...c,
          record_title: recordMap.get(c.record_id) || 'Unknown Record',
        })) || [];

        setComments(commentsWithTitles);
      } else {
        setComments([]);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <PhysicianLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96" />
        </div>
      </PhysicianLayout>
    );
  }

  return (
    <PhysicianLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            My Comments
          </h1>
          <p className="text-muted-foreground">
            Your professional comment history
          </p>
        </div>

        {/* Comments List */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Comment History
              <Badge variant="secondary" className="ml-2">
                {comments.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No comments yet</h3>
                <p className="text-muted-foreground">
                  Your professional comments on patient records will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    onClick={() => navigate(`/physician/record/${comment.record_id}`)}
                    className="p-4 rounded-lg border bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 cursor-pointer hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                        <Stethoscope className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold">{comment.doctor_name}</span>
                          <Badge className="bg-emerald-600 text-white text-xs">
                            Professional Comment
                          </Badge>
                        </div>
                        
                        {/* Record Reference */}
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                          <FileText className="w-3 h-3" />
                          <span>on</span>
                          <span className="font-medium text-foreground">{comment.record_title}</span>
                        </div>

                        <p className="text-sm mb-2 line-clamp-3">{comment.comment}</p>
                        
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(comment.created_at), 'MMM d, yyyy h:mm a')}
                          <span>•</span>
                          <Shield className="w-3 h-3" />
                          Immutable
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Notice */}
        <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground flex items-start gap-3">
          <Shield className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Immutable Record:</strong> Professional comments cannot be edited or deleted once submitted. 
            They serve as a permanent part of the patient's medical record and are legally auditable.
          </div>
        </div>
      </div>
    </PhysicianLayout>
  );
}

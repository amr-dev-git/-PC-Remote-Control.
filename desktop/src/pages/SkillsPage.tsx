import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '../components/ui';
import { Zap, ToggleLeft, ToggleRight, Loader2, Settings, Terminal, Sparkles } from 'lucide-react';

interface Skill {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  capabilities: string[];
  config?: Record<string, unknown>;
  enabled: boolean;
}

interface UserSkill {
  skillId: string;
  enabled: boolean;
  config: Record<string, unknown>;
}

export function SkillsPage() {
  const queryClient = useQueryClient();

  const { data: skills, isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: async () => {
      const response = await api.get('/skills');
      return response.data.skills as Skill[];
    },
  });

  const { data: userSkills } = useQuery({
    queryKey: ['userSkills'],
    queryFn: async () => {
      const response = await api.get('/api/user/skills');
      return response.data.skills as UserSkill[];
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ skillId, enabled }: { skillId: string; enabled: boolean }) => {
      // In a real app, this would call an API to enable/disable skill for user
      return { skillId, enabled };
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userSkills'] }),
  });

  const isSkillEnabled = (skillId: string) => {
    const userSkill = userSkills?.find(s => s.skillId === skillId);
    return userSkill?.enabled ?? true; // Default to enabled
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Skills</h1>
          <p className="text-muted-foreground">Extend Andrion's capabilities with plugins</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="pt-6">
                <div className="h-8 w-3/4 bg-muted rounded mb-2" />
                <div className="h-4 w-1/2 bg-muted rounded mb-4" />
                <div className="h-8 w-24 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {skills?.map((skill) => {
            const enabled = isSkillEnabled(skill.id);
            return (
              <Card key={skill.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-primary" />
                        {skill.name}
                      </CardTitle>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => toggleMutation.mutate({ skillId: skill.id, enabled: !enabled })}
                      disabled={toggleMutation.isPending}
                    >
                      {enabled ? <ToggleLeft className="h-5 w-5" /> : <ToggleRight className="h-5 w-5" />}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{skill.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                    <span>v{skill.version}</span>
                    <span>by {skill.author}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {skill.capabilities.map((cap) => (
                      <Badge key={cap} variant="outline" className="text-xs">
                        {cap}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={`/skills/${skill.id}/configure`}>
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </a>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={`/skills/${skill.id}/docs`}>
                        <Terminal className="h-4 w-4 mr-1" />
                        Docs
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Built-in Skills Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Built-in Skills
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { id: 'calendar', name: 'Calendar', desc: 'Manage events and reminders', icon: '📅' },
              { id: 'email', name: 'Email', desc: 'Send, read, and draft emails', icon: '📧' },
              { id: 'smart_home', name: 'Smart Home', desc: 'Control lights, thermostats, locks', icon: '🏠' },
              { id: 'weather', name: 'Weather', desc: 'Forecasts and alerts', icon: '☀️' },
              { id: 'web_search', name: 'Web Search', desc: 'Search and summarize web pages', icon: '🔍' },
              { id: 'social_media', name: 'Social Media', desc: 'Post and manage social accounts', icon: '📱' },
              { id: 'voice_calls', name: 'Voice Calls', desc: 'Make and receive calls', icon: '📞' },
              { id: 'memory', name: 'Memory', desc: 'Store and recall information', icon: '🧠' },
            ].map((skill) => (
              <div key={skill.id} className="p-4 rounded-lg border hover:bg-accent transition-colors">
                <div className="text-2xl mb-2">{skill.icon}</div>
                <h4 className="font-medium">{skill.name}</h4>
                <p className="text-sm text-muted-foreground">{skill.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
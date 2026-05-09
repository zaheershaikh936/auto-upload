'use client';

import { useState } from 'react';
import { createVideoProject } from '@/app/actions/video-project';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, CheckCircle2, PlayCircle, Video, Music, Image as ImageIcon, Merge } from 'lucide-react';

const STEPS = [
  { id: 'script', label: 'Script', icon: Loader2 },
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'audio', label: 'Audio', icon: Music },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'merge', label: 'Final Merge', icon: Merge },
];

export function VideoGenerator() {
  const [projectName, setProjectName] = useState('');
  const [scriptText, setScriptText] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [finalUrl, setFinalUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!projectName || !scriptText) return;
    
    setLoading(true);
    setError(null);
    setFinalUrl(null);
    setCurrentStep('script');
    setProgress(10);

    try {
      const script = JSON.parse(scriptText);
      
      // We'll simulate the progress since server actions don't support streaming progress easily 
      // in this simple setup without WebSockets or similar.
      // But we can update based on phases if we split the server action.
      // For now, we'll just trigger the main action.
      
      const result = await createVideoProject(projectName, script);
      
      if (result.success && result.url) {
        setFinalUrl(result.url);
        setProgress(100);
        setCurrentStep('completed');
      } else {
        setError(result.error || 'Failed to generate video');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid JSON script');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-4xl border-none shadow-xl bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold tracking-tight">AI Video Factory</CardTitle>
            <CardDescription>Generate premium videos from a script using AI.</CardDescription>
          </div>
          <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            Turbo Mode
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="projectName">Project Name</Label>
            <Input 
              id="projectName"
              placeholder="e.g. My First YouTube Video" 
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              disabled={loading}
              className="bg-white dark:bg-zinc-950"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="script">Script (JSON)</Label>
            <Textarea 
              id="script"
              placeholder='Paste your script.json here...'
              className="min-h-[200px] font-mono text-xs bg-white dark:bg-zinc-950"
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        {loading && (
          <div className="space-y-4 py-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex justify-between text-sm font-medium">
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                Processing...
              </span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((step) => {
                const isActive = currentStep === step.id;
                return (
                  <div key={step.id} className="flex flex-col items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isActive ? 'bg-blue-500 text-white shadow-lg shadow-blue-200' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'}`}>
                      <step.icon className={`w-4 h-4 ${isActive ? 'animate-pulse' : ''}`} />
                    </div>
                    <span className={`text-[10px] font-semibold uppercase tracking-tight ${isActive ? 'text-blue-500' : 'text-zinc-400'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {finalUrl && (
          <div className="p-6 rounded-2xl bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 space-y-4 animate-in zoom-in duration-500">
            <div className="flex items-center gap-3 text-blue-700 dark:text-blue-300">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="text-lg font-bold">Success! Video is ready.</h3>
            </div>
            <div className="aspect-video relative rounded-xl overflow-hidden shadow-2xl bg-black group">
              <video 
                src={finalUrl} 
                controls 
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex gap-3">
              <Button asChild className="flex-1 rounded-xl h-12 shadow-lg shadow-blue-200">
                <a href={finalUrl} target="_blank" rel="noreferrer">Download Video</a>
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 text-sm font-medium animate-in shake duration-500">
            {error}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleGenerate} 
          disabled={loading || !projectName || !scriptText}
          className="w-full h-14 rounded-2xl text-lg font-bold shadow-xl shadow-blue-100 dark:shadow-none transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Baking your video...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <PlayCircle className="w-6 h-6" />
              Start Generation
            </span>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

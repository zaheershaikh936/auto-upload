import { Upload } from "@/components/Upload";
import { VideoGenerator } from "@/components/VideoGenerator";

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)] bg-zinc-50 dark:bg-zinc-950">
      <main className="flex flex-col gap-12 items-center w-full max-w-6xl">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
            AutoUpload AI
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            The ultimate tool for generating and uploading AI videos at scale.
          </p>
        </div>
        
        <VideoGenerator />

        <div className="w-full max-w-2xl space-y-8">
          <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-zinc-200 dark:border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-zinc-50 dark:bg-zinc-950 px-4 text-sm font-semibold text-zinc-400 uppercase tracking-widest">
                Quick Upload Utility
              </span>
            </div>
          </div>

          <div className="p-8 border border-dashed rounded-3xl bg-white/30 dark:bg-zinc-900/30 backdrop-blur-sm">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              Direct Blob Upload
            </h2>
            <Upload />
          </div>
        </div>
      </main>
    </div>
  );
}

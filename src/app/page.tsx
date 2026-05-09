import { Upload } from "@/components/Upload";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col gap-8 items-center sm:items-start w-full max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight">Vercel Blob Upload</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Upload files directly to Vercel Blob storage using Next.js Server Actions.
        </p>
        
        <div className="w-full p-6 border rounded-xl bg-zinc-50/50 dark:bg-zinc-900/50">
          <Upload />
        </div>

        <div className="grid gap-4 mt-8">
          <h2 className="text-xl font-semibold">Instructions</h2>
          <ul className="list-disc list-inside space-y-2 text-zinc-600 dark:text-zinc-400">
            <li>Create a Blob store in your Vercel Dashboard.</li>
            <li>Add <code>BLOB_READ_WRITE_TOKEN</code> to your <code>.env.local</code>.</li>
            <li>Select a file and click upload!</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

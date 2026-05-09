'use client';

import { useState } from 'react';
import { uploadFile } from '@/app/actions/upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Upload() {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    try {
      const blob = await uploadFile(formData);
      setUrl(blob.url);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Did you set BLOB_READ_WRITE_TOKEN?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <form onSubmit={handleUpload} className="flex gap-2">
        <Input type="file" name="file" required disabled={loading} />
        <Button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload'}
        </Button>
      </form>
      {url && (
        <div className="mt-4">
          <p className="text-sm font-medium">Uploaded File:</p>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-blue-500 underline break-all"
          >
            {url}
          </a>
        </div>
      )}
    </div>
  );
}

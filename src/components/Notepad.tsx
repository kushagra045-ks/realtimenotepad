'use client'

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function Notepad() {
  const [content, setContent] = useState('');

  useEffect(() => {
    // Initial fetch
    supabase.from('notes').select('content').eq('id', 1).single().then(({ data }) => {
      if (data) setContent(data.content);
    });

    // Real-time subscription
    const channel = supabase
      .channel('realtime:notes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notes', filter: 'id=eq.1' }, (payload) => {
        setContent(payload.new.content);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    // Update DB
    supabase.from('notes').upsert({ id: 1, content: newContent, updatedAt: new Date().toISOString() }).then();
  };

  return (
    <div className="w-full h-screen p-4">
      <textarea 
        value={content} 
        onChange={handleChange} 
        className="w-full h-full p-4 border rounded shadow-sm focus:ring-2 focus:ring-blue-500"
        placeholder="Type here..."
      />
    </div>
  );
}

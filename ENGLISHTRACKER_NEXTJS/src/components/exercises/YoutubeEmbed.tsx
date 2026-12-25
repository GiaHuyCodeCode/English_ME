'use client';

import { useEffect, useRef, useState } from 'react';
import { createYoutubeController, loadYoutubeApi, setYoutubeController, type YtLike } from '@/lib/youtube-player';

/** The official YouTube player, shown small. The lesson plays parts of it; the video is never downloaded or hidden. */
export function YoutubeEmbed({ videoId, className }: { videoId: string; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    let player: (YtLike & { destroy: () => void }) | null = null;
    setProblem(null);
    setYoutubeController('loading');
    loadYoutubeApi()
      .then((YT) => {
        if (!alive || !host.current) return;
        const mount = document.createElement('div');
        host.current.replaceChildren(mount);
        let failed = false;
        let controller: ReturnType<typeof createYoutubeController> | null = null;
        const broken = () => {
          if (!alive) return;
          if (controller) controller.fail();
          else setYoutubeController(null);
          failed = true;
          setProblem('Video không phát được. Bài này sẽ dùng giọng máy đọc.');
        };
        player = new YT.Player(mount, {
          videoId,
          host: 'https://www.youtube-nocookie.com',
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: window.location.origin },
          events: {
            onReady: () => {
              if (!alive || !player || failed) return;
              controller = createYoutubeController(player, {
                every: (fn) => {
                  const id = setInterval(fn, 50);
                  return () => clearInterval(id);
                },
                later: (fn, ms) => {
                  const id = setTimeout(fn, ms);
                  return () => clearTimeout(id);
                },
              });
              setYoutubeController(controller);
            },
            onError: broken,
          },
        });
      })
      .catch(() => {
        if (!alive) return;
        setYoutubeController(null);
        setProblem('Không tải được trình phát YouTube. Bài này sẽ dùng giọng máy đọc.');
      });
    return () => {
      alive = false;
      setYoutubeController(null);
      try {
        player?.destroy();
      } catch {
        /* already removed */
      }
    };
  }, [videoId]);

  return (
    <div className={className}>
      <div className="aspect-video w-full max-w-md overflow-hidden rounded-lg border border-border bg-black [&_iframe]:h-full [&_iframe]:w-full" ref={host} />
      {problem && <p role="status" className="mt-2 text-xs font-medium text-warning">{problem}</p>}
    </div>
  );
}

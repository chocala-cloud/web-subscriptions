'use client';

import createCache, { type EmotionCache } from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { useServerInsertedHTML } from 'next/navigation';
import { type ReactNode, useState } from 'react';

interface Inserted {
  name: string;
  global: boolean;
}

interface Registry {
  cache: EmotionCache;
  flush: () => Inserted[];
}

function createRegistry(): Registry {
  const cache = createCache({ key: 'css' });
  // On the server, compat keeps each rule in cache.inserted instead of a <style> beside its component
  cache.compat = true;
  const insert = cache.insert;
  let inserted: Inserted[] = [];
  cache.insert = (...args) => {
    const [selector, serialized] = args;
    if (cache.inserted[serialized.name] === undefined) {
      inserted.push({ name: serialized.name, global: selector === '' });
    }
    return insert(...args);
  };
  return {
    cache,
    flush: () => {
      const flushed = inserted;
      inserted = [];
      return flushed;
    },
  };
}

export interface StyleRegistryProps {
  children: ReactNode;
}

// Emotion's <style> tags go to the <head> through Next's server-inserted HTML: inlined in the <body>,
// they sat where the client expected other nodes and broke hydration in development
export function StyleRegistry({ children }: StyleRegistryProps) {
  const [{ cache, flush }] = useState(createRegistry);

  useServerInsertedHTML(() => {
    const globals: { name: string; rules: string }[] = [];
    let names = '';
    let rules = '';
    for (const { name, global } of flush()) {
      const css = cache.inserted[name];
      if (typeof css !== 'string') {
        continue;
      }
      if (global) {
        globals.push({ name, rules: css });
      } else {
        names += ` ${name}`;
        rules += css;
      }
    }
    if (globals.length === 0 && rules === '') {
      return null;
    }
    // The attributes Emotion's client reads to adopt these tags instead of inserting them again
    return (
      <>
        {globals.map((style) => (
          <style
            key={style.name}
            data-emotion={`${cache.key}-global ${style.name}`}
            // biome-ignore lint/security/noDangerouslySetInnerHtml: Emotion's own serialized CSS
            dangerouslySetInnerHTML={{ __html: style.rules }}
          />
        ))}
        {rules !== '' && (
          <style
            data-emotion={`${cache.key}${names}`}
            // biome-ignore lint/security/noDangerouslySetInnerHtml: Emotion's own serialized CSS
            dangerouslySetInnerHTML={{ __html: rules }}
          />
        )}
      </>
    );
  });

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}

'use client';

import { createElement, useEffect, useRef, useState } from 'react';

type Props = {
  src?: string | null;
  poster: string;
  title: string;
};

export default function AssetModelViewer({ src, poster, title }: Props) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const viewerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    import('@google/model-viewer')
      .then(() => { if (active) setReady(true); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const handleLoad = () => setFailed(false);
    const handleError = () => setFailed(true);
    viewer.addEventListener('load', handleLoad);
    viewer.addEventListener('error', handleError);
    return () => {
      viewer.removeEventListener('load', handleLoad);
      viewer.removeEventListener('error', handleError);
    };
  }, [ready, src]);

  if (!src || failed) {
    return <div className="model-viewer-fallback">
      <img src={poster} alt={`Preview of ${title}`} />
      <span>{src ? 'Interactive preview could not be loaded.' : 'No interactive preview is available for this asset.'}</span>
    </div>;
  }

  return <div className="model-viewer-frame">
    {ready ? createElement('model-viewer' as any, {
      ref: viewerRef,
      src,
      poster,
      alt: `${title} 3D model`,
      'camera-controls': true,
      'touch-action': 'pan-y',
      'shadow-intensity': '0.8',
      exposure: '0.9',
      loading: 'eager',
      reveal: 'auto',
    }) : <img className="model-viewer-poster" src={poster} alt={`Loading ${title} 3D preview`} />}
    <span className="model-viewer-help">Drag to rotate · Scroll to zoom · Right-drag to pan</span>
  </div>;
}

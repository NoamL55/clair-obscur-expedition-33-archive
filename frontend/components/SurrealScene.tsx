import {useI18n} from '../i18n';
import {useEffect, useRef, useState} from 'react';
import type {WorldOptions, WorldHandle} from './world-engine';

export default function SurrealScene(options: WorldOptions) {const {tr}=useI18n();
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<WorldHandle | null>(null);
  const latest = useRef(options);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    latest.current = options;
    engine.current?.update(options);
  }, [options.motion, options.moon, options.burst, options.zoom]);
  useEffect(() => {
    let stopped = false;
    import('./world-engine').then(({createWorld}) => {
      if (stopped || !host.current) return;
      try {
        engine.current = createWorld(host.current, latest.current);
        setReady(true);
      } catch { setReady(false); }
    }).catch(() => setReady(false));
    return () => { stopped = true; engine.current?.dispose(); engine.current = null; };
  }, []);
  return <><div className="world-backdrop" aria-hidden="true"><img src="/images/surreal-cathedral.webp" alt={tr("")}/><div className="world-vignette"/><div className="world-depth world-depth-one"/><div className="world-depth world-depth-two"/></div><div className="world-scene" ref={host} aria-hidden="true" data-renderer={ready?'webgl':'image'}/></>;
}

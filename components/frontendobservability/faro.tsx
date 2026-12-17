// app/faro.tsx
'use client';

import { getWebInstrumentations, initializeFaro, LogLevel } from '@grafana/faro-web-sdk';
import { TracingInstrumentation } from '@grafana/faro-web-tracing';
import { useEffect } from 'react';

export default function Faro({ collectorUrl }: { collectorUrl?: string }) {
  useEffect(() => {
    try {
      if (window.location.hostname !== 'localhost') {
        initializeFaro({
          url: collectorUrl || 'https://telemetry.nav.no/collect',
          app: {
            name: 'innsyn',
            namespace: 'aap',
          },
          instrumentations: [
            ...getWebInstrumentations(),
            new TracingInstrumentation({
              instrumentationOptions: {
                propagateTraceHeaderCorsUrls: [/https:\/\/[^/]+\.nav\.no\/.*/],
              },
            }),
          ],
          consoleInstrumentation: {
            disabledLevels: [LogLevel.DEBUG, LogLevel.TRACE], // capture log, info, warn, error
          },
        });
      }
    } catch (e) {
      console.warn('Faro initialization failed', e);
    }
  }, [collectorUrl]);

  return null;
}

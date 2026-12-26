import {
  ApplicationConfig,
  DOCUMENT,
  inject,
  mergeApplicationConfig,
  provideEnvironmentInitializer,
} from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { PHASES, lightWall } from './lighting';

/** Writes the light into the page itself, so the wall never flashes the wrong one. */
function lightBeforeFirstPaint() {
  const { documentElement, head } = inject(DOCUMENT);
  // For visitors without JavaScript: a morning, with the clock stopped at ten past ten.
  lightWall(documentElement, PHASES, new Date(2026, 0, 1, 10, 10));

  const script = documentElement.ownerDocument.createElement('script');
  script.textContent = `(${lightWall})(document.documentElement,${JSON.stringify(PHASES)},new Date())`;
  head.insertBefore(script, head.querySelector('link'));
}

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    provideEnvironmentInitializer(lightBeforeFirstPaint),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);

import 'server-only';
import { logError, logWarning } from 'lib/server/logger';
import { isLocal } from 'lib/utils/environments';
import { type Context, Unleash } from 'unleash-client';
import { FLAGS, type FlagNames, type Flags, mockedFlags } from './unleashToggles';

export interface IUnleash {
  isEnabled(flagName: FlagNames, context?: Context): boolean;
}

const mockedUnleash: IUnleash = {
  isEnabled: (flagName) => mockedFlags[flagName],
};

let client: Unleash | undefined;

function requireEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) {
    const error = new Error(`${name} is required for Unleash outside local development`);
    logError('Missing Unleash configuration', error);
    throw error;
  }
  return value;
}

function getUnleashService(): IUnleash {
  if (isLocal() || process.env.NODE_ENV === 'development') {
    return mockedUnleash;
  }

  if (!client) {
    const url = requireEnvironmentVariable('UNLEASH_SERVER_API_URL');
    const environment = requireEnvironmentVariable('UNLEASH_SERVER_API_ENV');
    const token = requireEnvironmentVariable('UNLEASH_SERVER_API_TOKEN');

    client = new Unleash({
      url: `${url}/api`,
      environment,
      appName: 'aap-innsyn',
      customHeaders: {
        Authorization: token,
      },
    });
    client.on('error', (error: unknown) => logError('Unleash client error', error));
    client.on('warn', (warning: unknown) => {
      if (typeof warning === 'string') {
        logWarning(warning);
      } else {
        logWarning('Unleash client warning', warning);
      }
    });
  }

  return client;
}

export const unleashService: IUnleash = {
  isEnabled: (flagName, context) => getUnleashService().isEnabled(flagName, context),
};

export function getAllFlags(): Flags {
  const flags: Flags = { ...mockedFlags };
  for (const name of FLAGS) {
    flags[name] = unleashService.isEnabled(name);
  }
  return flags;
}

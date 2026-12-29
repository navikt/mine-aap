export const FLAGS = ['StatusISak', 'StatusISakLansering', 'MineAapEttersending'] as const;

export type FlagNames = (typeof FLAGS)[number];
export type Flags = Record<FlagNames, boolean>;

export const mockedFlags: Flags = {
  StatusISak: true,
  StatusISakLansering: false,
  MineAapEttersending: true,
};

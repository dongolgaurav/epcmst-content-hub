// Brand tokens as a Tailwind preset. STUB: the real token values come from
// config/workspaces/<workspace>.brand.yaml in the design-system step.
// Components must use token names (bg-primary), never hard-coded colours.
export const preset = {
  theme: {
    extend: {
      colors: {},
    },
  },
} as const;

export default preset;

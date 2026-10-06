# Design system

The hub and the dashboard both use brand tokens. No colour is typed into a component. Components read token names such as `bg-primary`.

## Where the values live

- `config/workspaces/epcmst.brand.yaml`: the EPCMst values. Gitignored.
- `config/workspaces/example.yaml`: fictional brand values for development.
- `packages/design-tokens`: turns the brand values into a Tailwind preset. Both apps import it.

Changing a brand value means editing the brand file, not the components.

## Tokens (EPCMst)

| Token | Value | Use |
|---|---|---|
| primary | `#1271b9` | Buttons, accent words, eyebrows, card tops |
| charcoal | `#1a1a1a` | Hero and dark sections |
| surface-light | `#f8fafc` | Alternating section background |
| surface-white | `#ffffff` | Cards, page background |
| tan-accent | `#a39378` (approximate) | Small badges only |
| slate-navy | `#2b4c7e` (approximate) | Secondary card label |

The two approximate values are isolated tokens and must be checked against the live site.

## Type

- Font: system sans stack, `ui-sans-serif, system-ui, sans-serif`.
- Headings: weight 700, tracking about -0.025em, tight leading.
- Hero heading: about 75px on desktop, scaling down on mobile. Ends with a full stop. One or two accent words in primary blue.
- Eyebrow: small, uppercase, bold, wide tracking, primary blue.

## Components

- **Buttons**: primary is a solid blue button with white uppercase bold text and an icon on the left, about 7.5px radius. Secondary is a 2px outline: white on dark, dark on light.
- **Cards**: white or surface-light, 1px hairline border, 3px top border in a category colour, small radius, light shadow. Uppercase category label, bold title, grey description, "READ ARTICLE →" link in blue.
- **Header**: white, sticky, subtle shadow on scroll.
- **Section pattern**: dark hero, then a light section with eyebrow and H2 over a card grid. An optional full-width blue band for key callouts.

## Logo

A text wordmark placeholder everywhere. The real EPCMst logo is never used in this repository.

## Tone

Direct, action-oriented, plain. B2B, but accessible.

## Dashboard

Same brand, calmer and shorter: a white sticky header with a wordmark and simple navigation, a short charcoal title band instead of a tall hero, a light work area, and white cards with blue top borders.

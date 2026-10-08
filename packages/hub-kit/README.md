# Hub kit

## Purpose
Shared page parts for the public hub: header, footer, card, button, badge and hero. The demo hub and the layout used in exported files both use these.

## Who uses it
A developer, and the hub app.

## Inputs
- Text and links passed in by the page. No client data is built in.

## Outputs
- Components that render the same way in the hub and in exported pages.

## How it works
1. Each component takes its content as props.
2. Each component reads colours and type from the design tokens only.
3. No client names, keywords or copy are kept here. This package is client-neutral.

## Data touched
None. Components do not read the database.

## States
- Empty, loading and failed: handled by the page that uses each component.

## Status
working (docs/DESIGN.md). Header, Tabs, Button, Pill, Chip, Panel, StageStrip, Scorecard, SignalRow, ReviewChecklist, PostListItem, PerspectiveCallout, EmptyState, Flash and CtaBand. Plain React, rendered by the hub through @astrojs/react with no client:* directive, and used directly by the dashboard. Colours come only from the brand tokens.

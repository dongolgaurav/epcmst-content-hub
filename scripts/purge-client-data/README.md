# Purge client data

## Purpose
Removes all client data from this repository's working folders when the project ends, and reports what it removed.

## Who uses it
A developer, at the end of the project, after the owner agrees.

## Inputs
- The `clients/` folder.
- Real client workspace files in `config/workspaces/`: every `.yaml` except `_template.yaml` and `example.yaml`.

## Outputs
- A list of what was found and what was removed.
- Dry run only for now: the list, and nothing is deleted.

## How it works
1. Lists the `clients/` folder and the real workspace files.
2. Prints the list.
3. Deletion is not built yet.
4. Does not touch the database. Client rows in the database must be removed separately.

## Data touched
- `clients/` and the real workspace files (delete: not built yet).

## States
- Empty: nothing to remove. The script says so.
- Loading: not applicable.
- Failed: a file that cannot be removed is listed, and the script stops.

## Status
stubbed. Dry run only. Deletion is not implemented.

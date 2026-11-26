---
title: "ADR-0020: `views` also shows the back of a sheet"
status: accepted
owner: SMTCB
last_reviewed: 2026-11-26
review_cycle: none
related:
  - ART_GUIDE.md
  - docs/decisions/0019-artwork-views.md
---

# ADR-0020: `views` also shows the back of a sheet

- **Status:** Accepted
- **Date raised:** 2026-11-26
- **Decided:** 2026-11-26, SMTCB (asked to incorporate the back of a work; approved the proposal)

## Context

[ADR-0019](0019-artwork-views.md) added the optional `views` field for 3D pieces only. Miguel's
*As Abóboras do Miguel* is a flat sheet whose back is part of the work: a text about Yayoi Kusama
and a printed montage of photographs of the artist and her pumpkins, glued there. The montage is
third-party material, and both the site and the repository are public.

## Options

### Option A — Leave the back out
No change. What the child looked at while working is lost.

### Option B — Use `views` for the back, labelled "Frente" and "Verso"
No code or schema change. Widens where an existing field may be used.

### Option C — A flip animation as the piece's `anim`
A page turn works on any sheet, so it fails the swapped-drawing test (ART_GUIDE §5b), and it
takes the place of the piece's own animation.

## Decision

Option B: `views` may also show the back of a sheet when the back is part of the work. For this
piece the whole back is published, third-party photographs included.

## Consequences

- Easier: a work with a collage or notes on the back can show them, with their own dots.
- Harder: a back can carry third-party material or personal data (a school, a teacher, a
  surname). Look at it before publishing. For this piece the owner was told that the printed
  photographs belong to others and chose to publish; if a rights holder asks, remove the view
  and its photo.
- The wall, share cards, postal and printed album keep using the front only.
- Everything else in ADR-0019 stands.

## Revisit when

The museum becomes a public product (ADR-0011 reopened), or anyone objects to the photographs.

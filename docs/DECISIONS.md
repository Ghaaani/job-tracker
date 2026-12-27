# Decisions

Short records of choices that are easy to undo by accident.

## Bearer tokens only, no cookie session

The dashboard may live on another host than the API, and a token works in both cases. The earlier setup also switched on Sanctum's cookie mode, which rejected logins with status 419 when both shared one address. *Alternative:* cookies only, which are safer against injected scripts but tie the two hosts together.

## Someone else's record is "not found"

A 403 would confirm that the record exists. Queries start from `$user->jobApplications()`, so a forgotten check cannot expose a record.

## Custom stages stay allowed

The board has four standard stages, and the API accepts other names, as it did before. Known names get one spelling on the server. *Alternative:* reject every other name, which would hide or break records that other clients created.

## Moving a card uses PATCH

The board used to send the whole record back when a card moved, which could overwrite notes edited on another device. It now sends the stage alone.

## Dates are plain days

`date_applied` has no time or zone. The model trims older rows that were saved with a time, so no migration has to touch existing data.

## Browser tests run against the real API

`@playwright/test` and `@axe-core/playwright` are development packages only. They cost about a minute per push, and they cover what separate tests miss: CORS, the login flow and two accounts at once.

## No new runtime packages

The dialog is the browser's own `<dialog>`, and the font file is in the repository.

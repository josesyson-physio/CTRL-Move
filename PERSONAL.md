# Ctrl+Move Personal

This branch is an adult desk wellness edition. It has a dedicated router and storage namespace. Older study, camera, clinical, game and booking modules remain in source history or in the tree for comparison, but are not entry points for this build. The original README describes the broader prototype.

## Content

The self-care library contains 24 original guides. Each entry in src/data/guides.js has a category, purpose, action steps, limits, related Learn Anywhere identifier and public references. The first eight entries also support optional guided timers. Durations are interface choices. The sequence is chosen by the user. There is no generated exercise prescription. Scores and self-reports do not grant treatment clearance.

The topic index points to 23 identifiers across six files in [Learn Anywhere](https://github.com/josesyson-physio/learn-anywhere/tree/bc02dd80c792e53ef322ce27c1a9838520c44a59). Learn Anywhere contributors distinguish [CC BY-NC-SA educational material](https://github.com/josesyson-physio/learn-anywhere/blob/bc02dd80c792e53ef322ce27c1a9838520c44a59/CONTENT-LICENSE.md) from MIT software. No lesson text, answer bank, quiz items or textbook excerpts were imported. Topic identifiers and bibliography leads support traceability. Use the public references in each guide to review its content.

## Review before public release

A qualified clinician should review the wording, exclusions, timings and emergency guidance for the intended population. The safety prompts are examples and the adapted check-in is not a validated screening instrument. A self-reported rating of seven or more pauses a session as a product precaution. A higher paired rating also pauses further breaks. Safety records are local and may disappear if storage is cleared.

## Privacy and testing

Session storage is the default. Browser restore can preserve a tab. The profile offers optional persistent local storage, JSON export and reset. Keep exported files private. Reset does not remove exports, copies in separate sessions, or earlier editions. Source links use an external browser request without an app-added journal payload. Browser voices, reminders and speech availability vary.

Use npm run build for the static site. Run node tools/check-personal.mjs to check topic mapping, citations and timer associations. Browser review should include swipe and button navigation, high ratings, warning signs, saved guides, workspace checks, opt-in storage, reset and sharing previews.

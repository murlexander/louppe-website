Read DESIGN-SYSTEM.md before UI changes.

Work on `main` unless Alex requests another branch. Commit finished, verified work locally; push only when Alex asks or a skill or schedule he authorized says so, because a push publishes louppe.eu.

Public copy answers one question: how does this help someone with too many photos and videos choose the right ones quickly? Say that first, name the feature second, and leave out what doesn’t help. Write it as Alex, in the first person, never “we”. Ask for support only after naming the help: “if it saves you time, you can support my work”. Never claim a time saving that wasn’t measured. DESIGN-SYSTEM.md § Voice has the site’s details.

Keep public copy and internal docs short, concrete, and free of slogans or filler. Preserve factual disclosures, technical rules, and the blog author's voice. Use Oxford commas in lists of three or more items, including captions and metadata. Louppe reviews photos **and** video: public copy leads with photos (see README.md on search wording) but never calls it photo-only, and listings and directories name both.

After replacing homepage or app media, load the page at 1440 and 390 px wide and confirm the stage keeps one size across the Gallery, Grid, and Demo tabs (24:13) before committing. Start SEO or publicity work from `analytics/summary.md` in the parent workspace and the publicity section of BACKLOG.md; read MEASUREMENT.md or BLOG.md in full only when editing them.

Add no test by default. A test belongs here only when a break would be silent and costly, or when a real bug could come back; today's cover tracking without consent, statistics saved wrong for good, and a blog build that publishes a draft or a broken page. Don't test copy, markup details, styling, or parsers whose output is rebuilt from raw files.

## Project location

Standalone website clones contain their own development instructions. In Alex's
shared local workspace, optional parent `AGENTS.md` and `README.md` describe the
layout; app work belongs in the adjacent app checkout. Keep engineering docs
with each repository; personal notes and CAS logs stay in Obsidian.

Problem: A volunteer coordinator at a 36-plot community garden keeps the plot map on a hand-drawn poster board in the tool shed. When a plot changes hands or a raised bed is set aside for a member with limited mobility, the board gets scribbled on, and the photocopy emailed to new members is already out of date, so people water the wrong bed or arrive to find their assigned plot is actually someone else's.

Who: Volunteer coordinators of small community and allotment gardens (roughly 20-80 plots) who run the site on a shoestring and have no budget for plot-management subscriptions.

Today: They draw the layout by hand on poster board or a whiteboard, photograph it for email or a group chat, and keep assignments in a separate spreadsheet. The map and roster drift apart, every change means redrawing, and there is no clean way to show which beds are accessible.

Alternatives: 1) Allotment/garden management SaaS such as MyAllotments or Garden Planner - accurate but subscription-based, account/cloud dependent, not print-first, and overkill for a volunteer committee. 2) A shared spreadsheet plus a scanned hand-drawn layout image - free, but it has no spatial map, cannot flag accessible beds or watering groups, prints poorly, and map edits never match the sheet.

Why this wins: One plain-JS data file drives an SVG plot map, an assignment table, a watering rota, and an accessible-bed list. It needs no build step, no CDN, and no account; it works offline; the dedicated print stylesheet produces a clean paper map for the shed wall; and the page is keyboard- and screen-reader-friendly so the whole committee can use it.

VERDICT: BUILD

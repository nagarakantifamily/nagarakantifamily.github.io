# Nagarakanti family tree

A descendant tree for the family of N P Rangiah Shetty and N Varalakshamma, intended to be published as a static website on GitHub Pages.

## Project setup and status

For GitHub Pages, upload **`index.html`, `family-data.json`, the entire `assets/` folder and the entire `data/` folder** to the root of your publishing branch. Keep the folders intact; do not put everything inside another `familyTree/` folder. Include `README.md` if you want this guide in GitHub. Include `.gitignore` if using Git locally; `.project` is only for Eclipse.

This is a static site: no build step, Java application, database or Tomcat server is required. On the repository's **Settings → Pages**, select **Deploy from a branch**, your publishing branch, and **/ (root)**.

- `index.html`: Website entry point. `assets/tree.css` and `assets/tree.js` provide the responsive layout, family diagram and profiles without external libraries.
- `family-data.json`: Live source of family names and relationships. Edit this file, not the HTML.
- `data/profiles.json`: Search by permanent ID. To add a profile, copy Vivek’s blank `p0029` entry and change the key to the new person’s ID.
- `assets/photos/`: Name portraits with the ID and readable name, for example `p0027-n-sai-prem.jpg`. The matching profile stores the relative path.
- `README.md`: Maintenance guide and design decisions. Update it when the site changes.

**Writing preference:** Use headings and bullet lists in documentation and replies. Avoid the vertical bar character and Markdown tables.

## Preview inside Eclipse

1. Start the preview server. In Eclipse's local Terminal view, run `jwebserver -b 127.0.0.1 -p 8173 -d "C:\Users\nsaiprem\OneDrive - Sopra Steria\personal\familyTree"`. This JDK tool is available on this machine. Keep the server running; stop it with Ctrl+C. If the preview is already running, skip this step.
2. Select **Window → Show View → Other…**, search for **Internal Web Browser**, and open `http://127.0.0.1:8173/`. If that view isn't installed, the same address works in Edge or Chrome.
3. Save edits and refresh the browser. Narrow the browser pane to try the phone layout. Opening the HTML directly as a local file does not serve the JSON requests.

## How to edit a family branch

### Generations for display, permanent IDs for people

- The founding couple is Generation 1. Children belong to the next generation; partners share a generation. The website calculates this from the tree.
- The founders' seven children are Generation 2. Their order in `children` sets display order, not identity.
- To add anyone, including a spouse, use `nextPersonId` from the top of `family-data.json` for their `id`, then advance `nextPersonId` in the same edit. For example, after assigning `p0033`, set it to `p0034`.
- Never decrease the counter, reuse a retired ID, or renumber people after moving, reordering or deleting a branch. Relationships come from nesting, not the numbers.

Start at `familyTree` in the JSON file, or search for the person's ID. Keep the ID unchanged even if the spelling of a name changes. A `spouse` is one person (curly braces); `children` is an ordered list (square brackets). Each child can have their own `spouse` and `children`. A person can also have children without a listed spouse.

### Worked example: the branch from the founding couple to Aditya

The initial 32 IDs were assigned generation by generation. The gaps below belong to relatives outside this branch.

- Generation 1: N P Rangiah Shetty (`p0001`) and N Varalakshamma (`p0002`).
- Generation 2: Their son N Raghuram (`p0013`) and his spouse N Usha Raghuram (`p0014`).
- Generation 3: Their son N Sai Prem (`p0027`) and his spouse A Sai Harshitha (`p0028`). Prem's brother N Vivek (`p0029`) is another child of Raghuram and Usha.
- Generation 4: Aditya Ram (`p0032`) is the child of Prem and Harshitha.

After import, simply take the next unused number. Adding someone to Generation 2 must never renumber Aditya or anyone else.

### Example: add a spouse and child to Vivek

Find N Vivek (`p0029`) inside N Raghuram’s `children` list. This example shows only Vivek’s entry. The spouse and child are placeholders; use the live `nextPersonId` when adding real people.

```json
{
  "id": "p0029",
  "name": "N Vivek",
  "role": "2nd Son",
  "gender": "male",
  "description": "Second son of N Raghuram and N Usha Raghuram",
  "spouse": {
    "id": "p0033",
    "name": "Example spouse"
  },
  "children": [
    {
      "id": "p0034",
      "name": "Example child"
    }
  ]
}
```

- **Only adding a spouse?** Add just the `spouse` field. No empty `children` list is needed.
- **Adding a sibling?** Append another object to the same `children` list, separated by a comma. Enter each child once, not once per parent.
- **Adding the following generation?** Find `p0034` in the example and add `spouse` or `children` inside that object using the same pattern.
- **Removing someone?** Removing `spouse` leaves the children in place. Removing a child object also removes everything nested under that child; move any records you want to keep first.
- **Before committing:** Give every new person a unique ID and a name. Role, gender and description are optional in the proposed design. Use double quotes and no trailing commas; check the editor for JSON syntax errors and review the Git diff for unintended deletions.

## Why JSON?

Nested JSON matches how this family is maintained: find one person and edit one branch. It works directly in a browser without a converter. Keep this format while each branch needs at most one spouse. If children need to be linked to different partners, revisit the model and represent each parental relationship separately. If editing punctuation becomes the main difficulty, a form that exports the same JSON would be more useful than changing the file format.

### Option: maintain the family in Excel instead of editing JSON

Use one workbook with one row per person. Suggested columns: `PersonID`, `Name`, `RelatedToID`, `Relationship` (Child or Spouse), then optional profile fields. Leave the two relationship cells blank for the founding ancestor only. Use stable IDs, not row numbers, so sorting the sheet never changes a relationship.

For example, to add Vivek's spouse, append a row with a new ID, the spouse's name, `p0029` as `RelatedToID`, and `Spouse` as `Relationship`. For their child, append another row pointing to `p0029` with `Child`. Nothing changes on Vivek's row. Keep photos in `assets/photos/` and enter their filenames rather than embedding images.

If adopted, import the existing records once. Then edit **only the workbook**. On upload to GitHub, a small converter in a GitHub Actions Pages workflow would validate the rows, generate the tree and profile JSON, and publish the static site. Duplicate IDs, unknown relatives or circular links should stop publication and report the affected rows. Publish the site files, not the workbook, and never store private fields in a public repository. This option is not implemented.

## Current site behavior

On each page load, the browser requests fresh tree and profile JSON; data-only edits need just a refresh. When changing `tree.js` or `tree.css`, increment that file's `?v=` number in `index.html` and publish both files together so visitors get the updated asset.

1. The tree loads permanent IDs from `family-data.json`; it does not generate them when rendering.
2. Each card opens its own profile by ID. A description in `data/profiles.json` overrides the existing tree description. Escape or Close dismisses the profile.
3. The overview shows the founding couple, their children and listed partners. Open individual branches or expand all. The tree switches from generation rows to a vertical outline at 700 pixels, preserving branch state.
4. On short phone landscape displays, the header is compact. Swipe up to scroll the header and toolbar out of view, then swipe sideways within the tree to see branches that extend beyond the screen.

### Connector design and acceptance check

Draw connectors in an SVG layer behind the cards, in the same scrolling container. Join partners at their facing edges. Start descendant lines at the midpoint of that join (or at the parent card if no spouse is listed). End each line on the actual child's card, not the midpoint of the child's couple. Measure visible card anchors after layout; on narrow screens route lines through a side gutter rather than through stacked cards. Recalculate after resizing, font or image loading, and expanding or collapsing a branch.

Check on phone, tablet and desktop widths: Raghuram and Usha connect to both Prem and Vivek; Prem and Harshitha connect to Aditya. Rotate or resize, then close and reopen Prem's branch. No line should float in a gap, attach to the wrong spouse, or remain visible for a hidden child.

### Profile and photo workflow

To find Sai Prem’s portrait, search for his name in the tree, find `p0027` in `data/profiles.json`, and follow `photo` to `assets/photos/p0027-n-sai-prem.jpg`. Enter only a birth date, never the age: the card calculates completed years from the visitor’s local date. The heart shows the couple’s anniversary when known. Blank dates stay hidden.

Example entry for `data/profiles.json` (fictional ID and values):

```json
{
  "p0033": {
    "dateOfBirth": "1970-06-15",
    "description": "Enjoys gardening and collecting family stories.",
    "photo": "assets/photos/p0033-example-spouse.jpg",
    "socialLinks": {
      "Instagram": "https://www.instagram.com/example/",
      "Personal website": "https://example.com/"
    }
  }
}
```

- For social links, use the platform name as the label and its full web URL as the value. Omit unknown links or leave them blank. If there are no usable links, the whole section stays hidden. Links open in a new tab; add only accounts intended for the site's audience.
- For a portrait, use a filename starting with the permanent ID followed by the lowercase, hyphenated name. If a name later changes, the ID stays the same. Renaming the photo is optional; if you do, update its profile path too. Use forward slashes, no leading slash, and match the filename's case for GitHub Pages.
- Store a wedding date **once per couple**: put an optional `anniversary` field (e.g. `"2000-09-24"`) beside `spouse` in the tree record that links them. Show it when either partner's profile opens. Use `YYYY-MM-DD` for known full dates; omit unknown dates rather than guessing.
- Keep the tree card compact: a small portrait beside the name, or initials if no photo is available. Clicking or tapping the card opens the larger portrait above that person's details. Omit missing fields; someone without a profile still gets a usable card.
- On a public site, opening a profile is not an access restriction. Publish photos and exact dates of birth only with permission; leaving them out is fine. Strip photo location metadata before uploading.

## Under discussion (not implemented)

### Remembering family members

- Keep the person's name, portrait, relationships and place in the tree unchanged. Only mark a passing when the family confirms it. Let the family choose whether the profile says “In loving memory.”
- Preserve the birth date. If the necessary dates are known and approved for publication, show completed years at passing (“Lived to age 78”) rather than a current age. Otherwise show the known birth information without an age. Do not put private dates in the public JSON.
- Preserve the couple's wedding date and heart. Freeze years together at the first partner's passing in both profiles; if that duration is uncertain, show only the wedding date. The surviving partner's own age continues normally.

### Upcoming birthdays and anniversaries

- Suggested placement: a small “Coming up” block with the people and generation counts, rather than beside the family title. Use the same row when there is room; stack the events below the counts on phones so the tree controls remain easy to reach.
- Show the nearest eligible birthday and the nearest eligible wedding anniversary, each with the name or couple and the month and year of its **next occurrence**, not the original birth or wedding year. Put the sooner event first. For example: “Next birthday: [name] · January 2027.”
- Use the visitor's local date and the full recorded month and day to find each next occurrence. Include today, roll past dates into next year, and list all ties rather than choosing a relative arbitrarily. Omit a category when it has no eligible dates.
- Suggested default: leave confirmed deceased relatives and couples where either partner has passed out of celebration reminders, while retaining their historical dates in their profiles. Revisit with the family whether to offer separate remembrances and whether showing the day would make reminders more useful than month and year alone.

## Publishing and next decisions

- For a branch-based GitHub Pages site, place the site files in the publishing branch, then choose **Settings → Pages → Deploy from a branch → that branch → / (root)**. GitHub provides the site URL there. Only publish family details intended for the site's audience; the JSON is downloadable even if a branch is collapsed.
- Publish the entry point, `assets/`, `data/` and `family-data.json` together; relative paths work under a GitHub Pages project URL. No Excel workflow or upload is required.
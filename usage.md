# How to update the family tree

**Start by finding the person by name in `family-data.json`.** In Eclipse, open the file, press **Ctrl+F**, and search for `N Sai Prem`. His record has the ID `p0027`. Use the name to find him and the ID to match his details across files.

- **Names, spouses, children and wedding anniversaries:** edit `family-data.json`.
- **Birthdays, biographies, photo paths and social links:** edit `data/profiles.json`.
- **Photo files:** put them in `assets/photos/`.

You do not need to edit HTML, CSS or JavaScript. Before starting, make a backup or commit your current version so you can undo an edit.

## 1. Add a new person as someone's child

Example: adding a child to **N Vivek** (`p0029`). The new people below are **fictional examples**. Use real names and the next available ID from your own file.

1. Open `family-data.json`. Near the top, find `nextPersonId`. If it says `p0033`, use `p0033` for the new child and change `nextPersonId` to `p0034` in the same edit. Never reuse an ID or change another person's ID.
2. Search for `N Vivek`. Make sure you are in the record whose `id` is `p0029`.
3. If Vivek has no `children` field, add a comma after his last field, then add a `children` list **inside Vivek's braces**. Here is what his complete record would look like after this example edit:

   ```json
   {
     "id": "p0029",
     "name": "N Vivek",
     "role": "2nd Son",
     "gender": "male",
     "description": "Second son of N Raghuram and N Usha Raghuram",
     "children": [
       { "id": "p0033", "name": "Example Child" }
     ]
   }
   ```

4. If `children` **already exists**, do not add a second list or replace the first one. Add a comma after the last child, then add the new child's record before the closing `]`. For example, when adding another child to Sai Prem, **keep Aditya Ram** in Prem's existing list.
5. Save with **Ctrl+S**. The child's position under their parent determines the generation automatically. If that child later has children, repeat these steps inside their own record.

## 2. Add a person's spouse

1. In `family-data.json`, find the person who is getting a partner. Check that they do not already have a `spouse`. For example, **Sai Prem already has A Sai Harshitha**; do not overwrite her. The current tree supports one spouse per person.
2. Take the next ID and advance `nextPersonId` again. Continuing the example above, the spouse gets `p0034` and the counter becomes `p0035`. If you skipped the child example, use the actual counter instead.
3. Add `spouse` **inside Vivek's record, beside `children`**, not inside the child or the list. This shortened example shows the placement; **keep Vivek's existing role, gender and description** when editing:

   ```json
   {
     "id": "p0029",
     "name": "N Vivek",
     "spouse": { "id": "p0034", "name": "Example Partner" },
     "children": [
       { "id": "p0033", "name": "Example Child" }
     ]
   }
   ```

4. If you know the wedding date, put `anniversary` beside `spouse` in that same record. For a real example, search for `2021-08-20` in Sai Prem's record. Enter it **once per couple**, not once per person. Leave it out if unknown.
5. Save. The partner should appear beside Vivek with a heart between them. Enter their shared children only once, in Vivek's `children` list.

## 3. Add a birthday or biography

1. Find the person's ID in `family-data.json`, then open `data/profiles.json` and search for that ID. A spouse uses **their own** permanent ID too.
2. If the ID is already there, edit that entry without removing its other fields. If it is missing, add an entry inside the file's outer braces. Separate it from the previous entry with a comma. For example, a profile file containing **only the fictional child** would look like this (do not replace your whole file):

   ```json
   {
     "p0033": {
       "dateOfBirth": "2018-03-09",
       "description": "Enjoys drawing and playing cricket."
     }
   }
   ```

3. Write full dates as **year-month-day**. For example, Sai Prem's birthday is `1994-12-07`, meaning **7 December 1994**. Do not enter his age: the card calculates it from the birthday. A profile description appears when the card is opened.
4. Save. If you do not know a value, leave it out or use an empty string (`""`). Do not guess a date.

## 4. Add or replace a photo

1. Choose a JPG, PNG or WebP portrait that the person is happy to publish. A square, centered face works well because the display is circular. Remove any location metadata before uploading.
2. Copy the photo into `assets/photos/`. Name it with the person's ID and a readable name, for example **`p0027-n-sai-prem.jpg`**. Keep the actual file extension; use lowercase names with hyphens instead of spaces.
3. In `data/profiles.json`, find the person's entry and set its `photo` field to the **relative website path**. Sai Prem's value is `assets/photos/p0027-n-sai-prem.jpg`. Match capital letters exactly. Do not paste a Windows path starting with `C:`.
4. Save. Check both the small card portrait and the larger profile portrait. To replace the picture later, replace the image file under the same name; no JSON change is needed. If there is no image, leave `photo` blank and the card shows initials.

## 5. Add LinkedIn, Facebook, Instagram or another link

1. In `data/profiles.json`, find the person's ID. Look for `socialLinks`. If it exists, edit it; otherwise add it beside `photo` or `description`.
2. Use the platform name as the label and the person's **full profile URL** as the value. Here is Sai Prem's profile entry as an example (the outer braces represent the file; keep all other people's entries):

   ```json
   {
     "p0027": {
       "dateOfBirth": "1994-12-07",
       "photo": "assets/photos/p0027-n-sai-prem.jpg",
       "socialLinks": {
         "LinkedIn": "https://www.linkedin.com/in/nagarakantisaiprem/",
         "Facebook": "https://www.facebook.com/nagarakanti.saiprem"
       }
     }
   }
   ```

3. To add Instagram, add a comma after the Facebook value, then add an `"Instagram"` field inside the **same** `socialLinks` braces with the person's full Instagram URL. Other labels, such as `Personal website`, work the same way. Leave unknown accounts out.
4. Save and click the person's card. Only populated web links appear. If there are none, the entire Social links section stays hidden.

## 6. Check and publish

1. Save all edited files. JSON uses double quotes, `{ }` for a record, and `[ ]` for a list. Put commas **between** entries, never after the final entry. Fix any JSON errors your editor shows before publishing.
2. Refresh the [local preview](http://127.0.0.1:8173/) and choose **Expand all**. If the server is stopped, follow **Preview inside Eclipse** in [README.md](./README.md).
3. Check that the new card connects to the correct parent or partner. Open the card to check details and links, and click the heart to check the anniversary. If a portrait is missing, compare the profile path and filename exactly.
4. Once it looks right, upload the changed JSON files and any new photos to the **same paths** in your GitHub Pages publishing branch. For example, upload a new portrait **and** the updated `data/profiles.json` together. For a first upload of the whole site, use the checklist in [README.md](./README.md).

**Privacy:** On a public site, the JSON and photos are public too, even when a branch is collapsed. Only add information intended for that audience.
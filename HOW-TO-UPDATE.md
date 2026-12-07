# How to Update Your Portfolio Website (No HTML Needed!)

Everything shown on your website comes directly from the spreadsheet (`.csv`) files inside the `content/` folder. You never need to edit `index.html`, `css/styles.css`, or `js/app.js`.

---

## Which CSV File Controls What?

| File | What It Controls |
| --- | --- |
| `content/profile.csv` | Your name, headline, intro bio, status badge, portrait award badge, section titles, and footer name |
| `content/summary.csv` | The 4 quick-scan highlight cards, your "About" paragraphs, and your Resume Highlights checklist |
| `content/experience.csv` | Your work & volunteer experience timeline, filter buttons, bullet points, and skill tags |
| `content/education.csv` | Your featured certificate program, degrees, coursework/details, and awards |
| `content/skills.csv` | Your skill categories and skill pills |
| `content/contact.csv` | Your email, phone number, location, LinkedIn (optional), portrait photo filename, and PDF resume filename |

---

## How to Edit a CSV File

### Option 1: Directly on GitHub (Easiest for Live Site Updates)
1. Open your repository on GitHub and click into the `content/` folder.
2. Click the CSV file you want to change (for example, `experience.csv`).
3. Click the **pencil icon** (Edit this file).
4. Make your text changes and click **Commit changes**.
5. Wait ~1 minute and refresh your live GitHub Pages site — your updates will appear automatically!

### Option 2: In Excel, Google Sheets, or Apple Numbers
1. Open any `.csv` file in the `content/` folder.
2. Edit the cells (keep the **first header row** unchanged).
3. Save / Export back as **CSV (UTF-8)** with the exact same filename inside `content/`.

---

## Quick Formatting Tips

- **Multiple bullet points or tags in one cell:** Separate items with a vertical bar `|` (for example: `Epic EHR|Record Auditing|Scheduling`) **or** put each item on a new line inside the cell (`Alt+Enter` / `Option+Enter` in Excel or Sheets).
- **Commas inside text:** Excel, Numbers, and Google Sheets automatically wrap cells containing commas in quotes `"like, this"`. If editing as plain text on GitHub, put `"quotes"` around any value that has a comma.
- **Dates:** Write date ranges like `8/2026 - 11/2026` — the website automatically formats the dash nicely.
- **Replacing your PDF Resume, Portrait Photo, or Hero Background:**
  1. Drop the new file into the main `yuerong-li/` folder (next to `index.html`).
  2. Update `resume_pdf` or `photo_file` in `content/contact.csv` (or `background_file` in `content/profile.csv` for the faded landing-page background photo; leave it blank to remove the background photo).
- **Adding LinkedIn (optional):** Add a row `linkedin,https://www.linkedin.com/in/your-profile` to `content/contact.csv`.
- **Available Icon Names** (for the `icon` column in `summary.csv` and `skills.csv`):
  `activity`, `graduation`, `message`, `card`, `shield`, `globe`, `heart`, `briefcase`, `star`, `book`

---

## Previewing Your Changes on Your Mac

Browsers block automatic local CSV reading if you double-click `index.html` directly (`file://`). You have two easy ways to preview locally:

1. **Double-click `preview.command`** — This opens your live portfolio in your browser automatically. Whenever you save a CSV edit, just refresh the browser tab!
2. **Or open `index.html` directly** — Click the **"Choose content Folder"** button on the banner that appears and select the `content` folder to preview immediately.

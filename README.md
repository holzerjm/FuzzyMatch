# FuzzyMatch
Use 'fuzzy' to identify matches between given columns with likewise names
### Adding the script to your Google sheet

Step 1: Add the script
In your Google Sheet menu, click Extensions > Apps Script.
Delete any code there and paste this exact code:

Step 2: Use the Formula
Go to your spreadsheet, clear out Column E, and paste this single formula into E2:

`=MATCH_AGAINST_TRUTH(D2:D, A2:A, B2:B)`

This script is specifically engineered to handle messy corporate data—like different spellings, missing spaces, and random punctuation—without crashing Google Sheets. 

Instead of doing incredibly complex mathematical calculations on every single letter (which makes spreadsheets freeze), it uses a technique called **Data Normalization combined with Substring Matching**.

Here is a step-by-step breakdown of exactly how the script works under the hood:

### 1. The "Aggressive Cleaner" (Data Normalization)
Before the script even attempts to compare two company names, it runs them through a custom `clean(str)` function. This is the secret to why it catches so many matches.

When it looks at a name like `"Tech Mahindra, LLC."` or `" TechMahindra "`:
* **Lowercase:** It forces everything to lowercase (`tech mahindra, llc.`).
* **Suffix Removal:** It looks for a specific list of corporate suffixes (`inc`, `llc`, `ltd`, `corp`, `company`) at the end of words and completely deletes them.
* **Punctuation & Space Wipe:** It strips out every single character that isn't a letter or a number. 
* **The Result:** Both of those messy strings are instantly reduced to a perfectly clean core ID: `"techmahindra"`.

### 2. Building the "Truth Set" (For Speed)
If the script checked every row in Column D against every row in Columns A and B one by one, it would have to do thousands of calculations. 

Instead, it reads Columns A and B *once*. It cleans every name in those columns and stores them inside a JavaScript `Set`. 
* A `Set` is a special type of list that automatically removes duplicates and allows for lightning-fast lookups. 
* This becomes the script's "Source of Truth" dictionary.

### 3. The Matching Logic (Exact vs. Fuzzy)
Next, the script loops down Column D row by row, cleans the target name, and runs it through a two-part test:

#### Test 1: The "Clean" Exact Match
It first checks if the cleaned Column D name exists exactly in the Truth Set. 
Because we aggressively cleaned the data in Step 1, this acts like a highly resilient match. It confidently flags `"Red Hat, Inc."` and `"redhat"` as a **Match** because they both cleanly resolve to `"redhat"`.

#### Test 2: The "Fuzzy" Substring Match
If the exact clean match fails, the script moves to its fuzzy matching fallback. It takes the cleaned Column D name and checks it against every item in the Truth Set to see if one string is hiding inside the other.

It uses a `.includes()` check in both directions:
1. **Is the Truth inside the Target?** (e.g., Truth is `"ibm"`, Target is `"ibmcorporation"`). It finds "ibm" inside the target and calls it a Match.
2. **Is the Target inside the Truth?** (e.g., Truth is `"techmahindraglobal"`, Target is `"techmahindra"`). It finds the target inside the truth and calls it a Match.

**The Safeguard:**
To prevent accidental false positives, there is a strict rule built into the fuzzy checker: `if (truthVal.length > 3 && cleanD.length > 3)`. 
* This ensures the script won't take a tiny acronym like `"IT"` and accidentally match it because it found those two letters hiding inside the word `"Sm**it**h"`. Both the truth value and the target value must be at least 4 letters long to qualify for fuzzy matching.

### 4. The Array Output
Finally, rather than forcing you to paste a formula into 1,000 different cells (which triggers 1,000 separate calls to Google's servers), the script compiles every single "Match" or "No match" answer into a single, vertical JavaScript array. 

It passes this entire block of answers back to Google Sheets all at once. This is what allows you to type the formula in cell `E2` and watch it instantly spill down the entire column.

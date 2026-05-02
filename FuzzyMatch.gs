/**
 * Checks Column D against Source of Truth in Columns A and B.
 * @customfunction
 */
function MATCH_AGAINST_TRUTH(rangeD, rangeA, rangeB) {
  // 1. Helper to aggressively clean strings (removes inc, llc, spaces, punctuation)
  function clean(str) {
    if (!str) return "";
    return str.toString().toLowerCase()
              .replace(/\b(inc|llc|ltd|corp|corporation|company|co)\b/g, "")
              .replace(/[^a-z0-9]/g, ""); // strip all non-alphanumerics
  }

  // 2. Build the Source of Truth Set (Pre-cleaned for lightning-fast matching)
  let truthSet = new Set();
  let maxTruthRows = Math.max(rangeA.length, rangeB.length);

  for (let i = 0; i < maxTruthRows; i++) {
    if (rangeA[i] && rangeA[i][0]) truthSet.add(clean(rangeA[i][0]));
    if (rangeB[i] && rangeB[i][0]) truthSet.add(clean(rangeB[i][0]));
  }

  // 3. Loop through Column D and check against the Truth Set
  let results = [];
  for (let r = 0; r < rangeD.length; r++) {
    let valD = rangeD[r] ? rangeD[r][0] : "";

    if (!valD) {
      results.push([""]); // Skip blank rows
      continue;
    }

    let cleanD = clean(valD);
    if (!cleanD) {
      results.push(["No match"]);
      continue;
    }

    // Check 1: Exact match on cleaned strings (handles cases, punctuation, LLCs)
    if (truthSet.has(cleanD)) {
      results.push(["Match"]);
      continue;
    }

    // Check 2: Fuzzy/Substring check (If D is inside Truth, or Truth inside D)
    let foundFuzzy = false;
    for (let truthVal of truthSet) {
      if (truthVal.length > 3 && cleanD.length > 3) {
        // Example: Catches "techmahindra" matching with "techmahindraglobal"
        if (truthVal.includes(cleanD) || cleanD.includes(truthVal)) {
          foundFuzzy = true;
          break;
        }
      }
    }

    if (foundFuzzy) {
      results.push(["Match"]);
    } else {
      results.push(["No match"]);
    }
  }

  // 4. Output the entire column at once
  return results;
}

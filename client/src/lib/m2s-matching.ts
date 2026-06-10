// M2S (Move to Subscription) product family matching logic.
// Used to determine which existing subscriptions (non-Flex assets) and Flex
// candidates are eligible to be "absorbed" by a proposed M2S subscription.

const COLLECTION_MEMBERS: Record<string, string[]> = {
  "AEC Collection": [
    "aec collection",
    "architecture, engineering",
    "architecture engineering",
    "revit",
    "civil 3d",
    "civil3d",
    "infraworks",
    "navisworks",
    "3ds max",
    "advance steel",
    "robot structural",
    "vehicle tracking",
    "structural bridge",
    "recap",
    "formit",
    "insight",
  ],
  "PDMC Collection": [
    "pdmc collection",
    "product design",
    "manufacturing collection",
    "inventor",
    "vault",
    "fusion 360",
    "navisworks",
    "3ds max",
    "recap",
    "factory design",
    "nastran",
    "tolerance analysis",
    "fusion 360 manage",
  ],
};

function isAutoCadBase(name: string): boolean {
  const n = name.toLowerCase();
  return n.includes("autocad") && !n.includes("autocad lt") && !n.includes("autocad web");
}

/**
 * Returns true if the given offering / product name should be considered a
 * match for the chosen M2S subscription. Matching uses keyword inclusion
 * (case-insensitive) and is forgiving of suffixes/variants.
 */
export function nameMatchesM2S(name: string | undefined | null, m2sSubscription: string): boolean {
  if (!name) return false;
  const n = name.toLowerCase();

  if (m2sSubscription === "AEC Collection" || m2sSubscription === "PDMC Collection") {
    if (isAutoCadBase(n)) return true;
    const members = COLLECTION_MEMBERS[m2sSubscription] || [];
    return members.some((kw) => n.includes(kw));
  }

  if (m2sSubscription === "AutoCAD") {
    return isAutoCadBase(n);
  }

  // Single-product subscriptions (Civil 3D, Map 3D, Revit, Inventor, etc.)
  return n.includes(m2sSubscription.toLowerCase());
}

/**
 * Standalone premium subscriptions that share a keyword with a collection's
 * member list but are NOT actually seats of that collection. For example
 * "Vault Professional" contains "vault" (a PDMC member keyword used to match a
 * candidate's Vault *tool* usage), but a standalone Vault Professional
 * subscription is its own product — its seats must not be counted against a
 * collection's M2S seat pool. (Collections bundle Vault *Basic*, not Pro.)
 */
function isStandaloneNonCollection(name: string): boolean {
  const n = name.toLowerCase();
  return n.includes("vault") && n.includes("professional");
}

/**
 * Returns true if an existing *subscription* offering should be counted as a
 * seat belonging to the chosen M2S product family. This is stricter than
 * `nameMatchesM2S`: when the M2S target is a collection, standalone premium
 * subscriptions (e.g. Vault Professional) are excluded so their seats don't
 * inflate the collection's occupied-seat count. Candidate *usage* eligibility
 * is unaffected — it still uses `candidateMatchesM2S` / `nameMatchesM2S`.
 */
export function subscriptionMatchesM2S(
  offeringName: string | undefined | null,
  m2sSubscription: string,
): boolean {
  const isCollection =
    m2sSubscription === "AEC Collection" || m2sSubscription === "PDMC Collection";
  if (isCollection && offeringName && isStandaloneNonCollection(offeringName)) {
    return false;
  }
  return nameMatchesM2S(offeringName, m2sSubscription);
}

/**
 * Returns true if a Flex candidate's actual product usage contains at least
 * one product covered by the M2S subscription. The `product` field is a
 * summary like "AutoCAD (10d), Revit (5d)".
 *
 * Eligibility is product-usage driven: we match on the product summary first.
 * `currentSubscription` is only used as a guarded fallback when the product
 * summary is empty/missing — a user on an AEC subscription who only uses
 * non-AEC products should NOT be considered an AEC M2S candidate.
 */
export function candidateMatchesM2S(
  productSummary: string | undefined,
  currentSubscription: string | undefined,
  m2sSubscription: string,
): boolean {
  const hasProductSummary = !!(productSummary && productSummary.trim().length > 0);
  if (hasProductSummary) {
    return nameMatchesM2S(productSummary, m2sSubscription);
  }
  // Fallback only when product usage info is missing.
  return nameMatchesM2S(currentSubscription, m2sSubscription);
}

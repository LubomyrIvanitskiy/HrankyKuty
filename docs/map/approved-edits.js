// Corrections to an approved plan are scoped to its exact Firestore publication.
// A later approval must always load on its own. Never mutate the stored plan.
const edits = new Map()
export function workingPlan(id, entry, published, plan, registry=edits) {
  const apply = registry.get(JSON.stringify([String(id), entry, published]))
  if (!apply) return plan
  const copy = structuredClone(plan)
  apply(copy)
  HouseGeometry.validate(copy)
  HouseTime.read(id, copy)
  return copy
}

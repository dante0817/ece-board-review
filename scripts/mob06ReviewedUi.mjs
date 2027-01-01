/** Exact source hashes for approved mobile changes relative to the MOB-04 baseline. */
import fs from 'node:fs';
import crypto from 'node:crypto';

export const reviewedSource = JSON.parse(fs.readFileSync('scripts/MOB06_UI_APPROVED_SHA256.json','utf8'));
export const reviewedMath = JSON.parse(fs.readFileSync('scripts/MOB07_RESTORED_SOURCE_SHA256.json','utf8'));
export const reviewFixes = {
  ...JSON.parse(fs.readFileSync('scripts/MOBILE_REVIEW_FIXES_SHA256.json','utf8')),
  // Source integrity for the Shared ECE Mathematics feature. Editorial status is stored separately.
  ...JSON.parse(fs.readFileSync('scripts/MOBILE_SHARED_MATH_SHA256.json','utf8')),
  ...JSON.parse(fs.readFileSync('scripts/MOBILE_CORE_MATH_TOS_SHA256.json','utf8')),
  ...JSON.parse(fs.readFileSync('scripts/MOBILE_MATH_HELD_OUT_MOCK_SHA256.json','utf8')),
  ...JSON.parse(fs.readFileSync('scripts/MOBILE_MATHEMATICS_REVIEW_SHA256.json','utf8')),
};
export const shaFile = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

export function reviewedAdditions(baseline) {
  return Object.entries({ ...reviewedMath, ...reviewFixes }).filter(([file]) => !Object.hasOwn(baseline, file));
}
/** Do not accept edits that are not both explicitly listed and an exact hash match. */
export function matchesOriginalOrReviewed(file, originalHash) {
  const actual = shaFile(file);
  return actual === originalHash || actual === reviewedSource[file] || actual === reviewedMath[file] || actual === reviewFixes[file];
}
export function isReviewedChange(file) {
  const actual = shaFile(file);
  return actual === reviewedSource[file] || actual === reviewFixes[file];
}

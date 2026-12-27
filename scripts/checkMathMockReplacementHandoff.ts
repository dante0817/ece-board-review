import { readFileSync } from 'node:fs';
import { verifyReplacementHandoff } from '../src/domain/exam/mathMockReplacementDrafts';

const file = process.argv[2];
if (!file) throw new Error('Provide a replacement handoff JSON file.');
const handoff = await verifyReplacementHandoff(JSON.parse(readFileSync(file, 'utf8')));
console.log(`Passed answer check for ${handoff.original.questionId} in ${handoff.original.revision}.`);
console.log('The candidate is a draft. Scoring requires approval of a new complete form revision.');

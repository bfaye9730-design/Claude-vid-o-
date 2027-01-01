import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkStory } from '../story.js';
import { characterPrompt, locationPrompt, framePrompt, videoPrompt, thumbnailPrompt } from '../public/prompts.js';
const load = () => JSON.parse(fs.readFileSync(new URL('../data/mariage.json', import.meta.url)));

test("l'histoire fournie est valide", () => assert.deepEqual(checkStory(load(), { scenes: 10, duration: 10 }), []));
test('une histoire cassée est refusée', () => {
  const s = load(); s.scenes.pop(); s.scenes[0].shots[0].speaker = 'INCONNU'; s.scenes[1].location_id = 'x';
  assert.equal(checkStory(s, { scenes: 10, duration: 10 }).length, 3);
});
test('tous les prompts sont complets', () => {
  const s = load(), all = [...s.characters.map(characterPrompt), ...s.locations.map(locationPrompt), thumbnailPrompt(s, { episode: 1, code: 'fr' })];
  s.scenes.forEach((x, i) => { x.shots.forEach((_, k) => all.push(framePrompt(s, i, k))); all.push(videoPrompt(s, i, { duration: 10, langue: 'French from France' })); });
  for (const p of all) { assert.doesNotMatch(p, /undefined|null|NaN|\[object/); assert.ok(p.length < 30000); }
  assert.match(all.at(-1), /SHOT 4 \(7\.5-10s\)/);
});

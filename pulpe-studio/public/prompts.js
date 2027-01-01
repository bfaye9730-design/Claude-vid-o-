// Construit les prompts d'images et de vidéos à partir de l'histoire.
const STYLE = 'Original high-end stylized 3D animated series look, humanized fruit characters, detailed skin and hair, large expressive eyes, rich saturated colors, warm cinematic lighting';
const WORD = { fr: 'ÉPISODE', pt: 'EPISÓDIO', es: 'EPISODIO', en: 'EPISODE' };
const end = (t) => t.replace(/[.\s]+$/, '');
const who = (st, n) => st.characters.find((c) => c.name === n);
const noun = (c) => `${c.name}, the ${c.species_en} ${c.gender}`;
export const place = (st, id) => st.locations.find((l) => l.id === id);

export const characterPrompt = (c) => `Character reference sheet of ${c.name}, a humanized ${c.species_en} ${c.gender}. The name "${c.name}" is written once at the top of the sheet in large, clean, bold black capital letters, on the plain grey background, not touching the character. Same character shown three times: full body front view, full body side view, full body back view, plus one face close-up, neutral pose, plain light grey background, even studio light. ${end(c.description_en)}. ${STYLE}. No other text, no logo, no watermark`;

export const locationPrompt = (l) => `Environment reference sheet, one single location shown from several camera angles, 4 equal vertical panels in a 2x2 grid, vertical 9:16 image, thin clean borders between panels, completely empty location, no people, no characters, no animals.
LOCATION: ${end(l.description_en)}.
${l.panels_en.map((p, i) => `PANEL ${i + 1}: ${p}`).join('\n')}
Same location, same furniture, same props, same light direction and same colors in every panel. Original high-end stylized 3D animated series environment, detailed textures, rich saturated colors, warm cinematic lighting, no text, no numbers, no logo, no watermark`;

export function framePrompt(st, i, k) {
  const s = st.scenes[i], h = s.shots[k], l = place(st, s.location_id), cast = h.characters;
  return `Single full-frame cinematic image, vertical 9:16, one moment from a 3D animated series.
REFERENCES: ${cast.map((n, j) => `Image ${j + 1} is ${n}, the sheet labeled "${n}": ${end(who(st, n).look_en)}.`).join(' ')} Image ${cast.length + 1} is the location sheet of the empty set, shown from several angles: keep the same place, furniture and light.
SHOT: ${h.frame_en}
LOCATION: ${end(l.short_en)}.
IDENTITY: Keep the exact face, fruit, skin color, hair and outfit of each sheet. Never swap or mix them. ${cast.length ? `Only ${cast.join(', ')} may be visible, each one only once.` : 'No character is visible.'} No human skin, no extra characters.
ACTING: extreme, readable emotion, caught in the middle of the action, not a pose.
STYLE: ${STYLE}.
Never show a grid, panels, borders, split screen or a character sheet. No text, no name labels, no speech bubbles, no logo, no watermark`;
}

export function videoPrompt(st, i, { duration, langue }) {
  const s = st.scenes[i], l = place(st, s.location_id), step = duration / s.shots.length;
  const cast = s.characters.map((c) => who(st, c.name)), t = (n) => String(Math.round(n * 10) / 10);
  const speakers = [...new Set(s.shots.filter((h) => h.line).map((h) => h.speaker))];
  return `SCENE ${i + 1} - ${duration} seconds - vertical 9:16 - multi-shot sequence
The video starts exactly on the starting image, already in full action from the first frame.
KEY FRAMES: ${s.shots.map((_, k) => `${k ? `The pinned frame at ${t(step * k)}s` : 'The starting image'} is the opening frame of SHOT ${k + 1}.`).join(' ')} Cut cleanly to each pinned frame, never morph between shots.
REFERENCES: ${cast.map((c) => `The sheet labeled "${c.name}" is ${c.name}: ${end(c.look_en)}.`).join(' ')}
LOCATION: ${end(l.short_en)}.
IDENTITY: Match each name to its labeled sheet. Never swap or mix faces, fruits, skin colors, hair, outfits or voices between characters. The name labels are only for identification and must never appear in the video.
IMPORTANT: Use the character sheets only as references. Never show a grid, panels, borders, split screen or a character sheet. Every shot is one full-frame cinematic image. Each character appears only once.
POSITIONS: ${s.characters.map((c) => `${noun(who(st, c.name))}: ${c.position_en}.`).join(' ')} ${s.props_en}
${s.shots.map((h, k) => `SHOT ${k + 1} (${t(step * k)}-${t(step * (k + 1))}s): ${h.action_en}${h.line ? ` ${noun(who(st, h.speaker))}, says, ${h.emotion_en}, in ${langue}: "${h.line}"` : ' No dialogue.'}${h.transition_en ? `\nTRANSITION: ${h.transition_en}` : ''}`).join('\n')}
VOICES: ${speakers.map((n) => `${n}: ${end(who(st, n).voice_en)}.`).join(' ') || 'Nobody speaks.'}
DICTION: All characters speak only ${langue}. They say only the words written between quotation marks, word for word, with strong emotion.
AUDIO: character voices, realistic sound effects (footsteps, objects, fabric, doors) and quiet natural ambience only. Absolutely no background music, no soundtrack, no score, no singing, no musical stings.
ACTING: natural blinking, breathing, clenched jaw, shifting eyes, moving hair and clothes.
END FRAME: ${s.end_frame_en}
STYLE: ${STYLE}.
RULES: No music. No voice-over, no narrator. On-screen character dialogue only, one speaker at a time, accurate lip sync, listeners stay silent and react. Same faces, hair, outfits, props and location in every shot. No subtitles, no text, no name labels, no extra characters.`;
}

export const thumbnailPrompt = (st, { episode, code }) => `Vertical 9:16 poster, one single image without panels, for a 3D animated series. ${st.thumbnail.characters.map((n, j) => `Image ${j + 1} is ${n}: ${end(who(st, n).look_en)}.`).join(' ')}
SCENE: ${end(st.thumbnail.scene_en)}. Extreme expressions.
Large bold 3D title in the lower third, bright yellow letters with thick black outline, exact text: "${st.thumbnail.title}". Directly below, smaller white letters on a red banner, exact text: "${WORD[code] || 'EPISODE'} ${episode}". Spell the text exactly as written, with correct accents. Text is sharp, fully visible, away from the edges and never covers a face. No other text.
STYLE: ${STYLE}. No character name labels, no logo, no watermark`;

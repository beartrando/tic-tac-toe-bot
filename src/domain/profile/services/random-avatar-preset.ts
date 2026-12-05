/** Источник случайности: число в [0, 1). Передаётся снаружи для детерминированных тестов. */
export type RandomSource = () => number;

/** Количество стандартных аватарок (совпадает с profile и front). */
export const AVATAR_PRESET_COUNT = 4;

/** Случайная стандартная аватарка: `preset:<1..4>`. */
export function randomAvatarPreset(random: RandomSource = Math.random): string {
    const index = Math.min(Math.floor(random() * AVATAR_PRESET_COUNT), AVATAR_PRESET_COUNT - 1);

    return `preset:${Math.max(index, 0) + 1}`;
}

export default randomAvatarPreset;

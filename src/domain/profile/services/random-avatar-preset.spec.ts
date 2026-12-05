import randomAvatarPreset, {AVATAR_PRESET_COUNT} from './random-avatar-preset';

describe('randomAvatarPreset', () => {
    it.each([
        [0, 'preset:1'],
        [0.26, 'preset:2'],
        [0.5, 'preset:3'],
        [0.999999, 'preset:4'],
        [1, 'preset:4'],
    ])('random %s -> %s', (random, expected) => {
        expect(randomAvatarPreset(() => random)).toBe(expected);
    });

    it('always returns a valid preset', () => {
        for (let i = 0; i < 100; i++) {
            expect(randomAvatarPreset()).toMatch(new RegExp(`^preset:[1-${AVATAR_PRESET_COUNT}]$`));
        }
    });
});

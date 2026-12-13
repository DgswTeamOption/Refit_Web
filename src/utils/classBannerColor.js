const BANNER_COLORS = ['peach', 'lavender', 'yellow', 'mint'];

export function getClassBannerColor(classId, color) {
    if (BANNER_COLORS.includes(color)) return color;

    const id = String(classId ?? '');
    const numericId = Number(id);
    if (Number.isSafeInteger(numericId) && numericId >= 0) {
        return BANNER_COLORS[numericId % BANNER_COLORS.length];
    }

    // 문자열 ID도 목록에서의 위치와 상관없이 같은 색을 사용한다.
    let colorIndex = 0;
    for (const character of id) {
        colorIndex = (colorIndex * 31 + character.codePointAt(0)) % BANNER_COLORS.length;
    }
    return BANNER_COLORS[colorIndex];
}

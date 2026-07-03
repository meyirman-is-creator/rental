// Максимум damage-фото на один photo-step (exterior/interior, before/after).
// Совпадает с лимитом на бэке в `pipeline.py::MAX_DAMAGE_PHOTOS_PER_STEP` —
// изменение только на фронте отломает upload с 7-го кадра.
export const DAMAGE_PHOTO_LIMIT = 6;

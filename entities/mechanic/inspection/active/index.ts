// Агрегатор entity-слоя для overview-страницы `/mechanic/inspection/{id}`.
// Содержит два независимых endpoint'а: тяжёлый `/overview` (всё для
// карточки) и lite `/my-active` (только id, для middleware/bottom-nav).
export * from "./overview";
export * from "./my-active";

// Единый тип «какой из договоров подписываем/скачиваем».
// Совпадает с ключами файлов на бэке (см. rental_main_contract.html и
// appendix_7_1.html / appendix_7_2.html). Модули flow/ и list/detail/
// ре-экспортируют это под своими именами для читаемости.
export type InspectionContractType =
  | "rental_main_contract"
  | "appendix_7_1"
  | "appendix_7_2";

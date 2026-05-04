// Глобальные типы для Forte BeGateway iframe-виджета
// (загружается через <Script src="https://js.bepaid.by/widget/be_gateway.js"/>)
export {};

declare global {
  interface Window {
    BeGateway?: new (params: Record<string, unknown>) => {
      createWidget: () => void;
    };
  }
}

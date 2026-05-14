import currency from "currency.js";

export const numberFormat = (value: string | number, decimals = true) =>
  currency(value, {
    symbol: "",
    separator: ".",
    decimal: decimals ? "," : "",
    precision: decimals ? 2 : 0,
  }).format();

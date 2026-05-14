export const onChangeRutFormat = (
  value: string,
  maxLength = 12,
  withoutPoint = false,
  disabledDv = false,
) => {
  if (!value) return "";
  const clean = value.replace(/[^0-9kK]/g, "");

  if (clean.length <= 1) return clean;
  if (clean.length > maxLength) {
    return onChangeRutFormat(
      clean.substring(0, maxLength),
      maxLength,
      withoutPoint,
      disabledDv,
    );
  }

  let body = "";
  let dv = "";

  if (disabledDv) {
    body = clean;
  } else {
    body = clean.slice(0, -1);
    dv = clean.slice(-1).toUpperCase();
  }

  let formattedBody = body;
  if (!withoutPoint) {
    formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  if (disabledDv) return formattedBody;
  return `${formattedBody}-${dv}`;
};

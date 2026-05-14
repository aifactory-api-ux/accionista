export const passwordLength = (securityLevel: string) => {
  if (securityLevel === "media") {
    return {
      message: "Debe tener al menos 8 caracteres",
      minLength: 8,
    };
  } else if (securityLevel === "alta") {
    return {
      message: "Debe tener al menos 12 caracteres",
      minLength: 12,
    };
  } else if (securityLevel === "maximo") {
    return {
      message: "Debe tener al menos 16 caracteres",
      minLength: 16,
    };
  } else {
    return {
      message: "Nivel de seguridad no válido",
      minLength: 9,
    };
  }
};

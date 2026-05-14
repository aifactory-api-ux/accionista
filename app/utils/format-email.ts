export const formatEmail = (email: string): string => {
  if (!email || typeof email !== "string") {
    return email;
  }

  return email.includes("+")
    ? email.split("@").reduce((prev, curr, index) => {
        if (index === 0) {
          return curr.split("+")[0];
        } else {
          return `${prev}@${curr}`;
        }
      }, "")
    : email;
};

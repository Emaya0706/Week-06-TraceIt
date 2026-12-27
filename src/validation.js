export function textRules(min, max) {
  return {
    required: "This field is required.",
    validate: (value) => value.trim().length >= min || "Enter at least " + min + " characters.",
    maxLength: { value: max, message: "Use no more than " + max + " characters." },
  };
}

export const emailRules = {
  required: "Enter your email address.",
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address." },
};

export const usernameRules = {
  required: "Choose a username.",
  pattern: { value: /^[a-zA-Z0-9_]{3,24}$/, message: "Use 3–24 letters, numbers or underscores." },
};

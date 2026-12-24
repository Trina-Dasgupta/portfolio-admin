export const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const EMPTY = {
  switch: false,
  tags: [],
  list: [],
  images: [],
  pairs: [],
  languages: [],
};

export const fieldsOf = (tabs) => tabs.flatMap((tab) => tab.fields ?? []);

// The form values for an item, or for a new one when there is no item yet
export const toForm = (tabs, item = {}) =>
  Object.fromEntries(
    fieldsOf(tabs).map(({ name, type }) => [name, item[name] ?? EMPTY[type] ?? ""])
  );

// What gets saved: trimmed text, without the bullet points left empty
export const cleanForm = (tabs, form) =>
  Object.fromEntries(
    fieldsOf(tabs).map(({ name, type }) => {
      const value = form[name];
      if (typeof value === "string") return [name, value.trim()];
      if (type === "list") return [name, value.map((text) => text.trim()).filter(Boolean)];
      return [name, value];
    })
  );

const isUrl = (value) => /^https?:\/\//.test(value) && URL.canParse(value);

export const findErrors = (tabs, values) => {
  const errors = {};
  for (const { name, label, type, optional } of fieldsOf(tabs)) {
    const value = values[name];
    if (type === "switch") continue;
    if (!optional && value.length === 0) errors[name] = `${label} is needed`;
    if (type === "url" && value && !isUrl(value)) {
      errors[name] = "Enter a full link, starting with https://";
    }
  }
  return errors;
};

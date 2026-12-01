// Shared helpers for authoring lessons.
// Keeping them small makes the lesson files read like notes.

export const ex = (title, code, output = "") => ({ title, code, output });

export const sc = (title, situation, takeaway = "") => ({
  title,
  situation,
  takeaway,
});

export const flow = (title, nodes) => ({ title, nodes });

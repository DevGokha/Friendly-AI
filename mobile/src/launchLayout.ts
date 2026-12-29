export function launchLayout(width: number, height: number) {
  const wide = width >= height * 1.25 && width >= 450;
  const available = Math.max(1, height - 60);
  const size = Math.max(
    1,
    Math.floor(
      Math.min(
        360,
        wide ? width * 0.43 : width * 0.88,
        available * (wide ? 0.94 : 0.58),
      ),
    ),
  );
  const textWidth = wide ? width * 0.49 : width * 0.92;
  const title = Math.max(
    1,
    Math.floor(
      Math.min(46, textWidth / 5.9, available * (wide ? 0.16 : 0.092)),
    ),
  );
  const caption = Math.max(
    1,
    Math.min(16, Math.floor(textWidth / 17), Math.floor(available * 0.05)),
  );
  return { wide, size, title, caption, textWidth };
}

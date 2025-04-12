// emojiReplacer.js
export function replaceEmojisWithImages(text, emojis) {
  let result = text;

  // Minden egyedi emoji keresése és cseréje
  emojis.forEach((emoji) => {
    const emojiCode = `:${emoji.name}:`;
    const imgTag = `<img src="${emoji.url}" alt="${emoji.name}" class="inline w-8 h-8 object-contain" />`;
    result = result.split(emojiCode).join(imgTag);
  });

  return result;
}

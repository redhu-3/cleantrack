// src/utils/translate.js
export async function translateText(text, targetLang) {
  // If the language is English, no need to translate
  if (targetLang === "en") return text;

  try {
    const res = await fetch("https://libretranslate.de/translate", {
      method: "POST",
      body: JSON.stringify({
        q: text,
        source: "en", // our original UI text is in English
        target: targetLang,
        format: "text"
      }),
      headers: { "Content-Type": "application/json" }
    });

    const data = await res.json();
    return data.translatedText || text; // fallback to original text if API fails
  } catch (err) {
    console.error("Translation error:", err);
    return text; // fallback to original if error
  }
}

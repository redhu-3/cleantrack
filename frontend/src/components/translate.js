
export async function translateText(text, targetLang) {
  
  if (targetLang === "en") return text;

  try {
    const res = await fetch("https://libretranslate.de/translate", {
      method: "POST",
      body: JSON.stringify({
        q: text,
        source: "en", 
        target: targetLang,
        format: "text"
      }),
      headers: { "Content-Type": "application/json" }
    });

    const data = await res.json();
    return data.translatedText || text; 
  } catch (err) {
    console.error("Translation error:", err);
    return text; 
  }
}

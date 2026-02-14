export const wrapKeywords = (text: string, words: { word: string }[]) => {
    let processedText = text;
    // Sort words by length descending to avoid partial matching (e.g., "book" before "booking")
    const sortedWords = [...words].sort((a, b) => b.word.length - a.word.length);
    
    sortedWords.forEach(({ word }) => {
        // Only wrap if not already wrapped
        // Use word boundary to avoid matching inside other words
        // Case insensitive match
        const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(?<!\\*\\*)\\b(${escapedWord})\\b(?!\\*\\*)`, 'gi');
        processedText = processedText.replace(regex, '**$1**');
    });
    return processedText;
};

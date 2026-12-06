// Built-in fetch used (Node.js 18+)

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}/api`;

const sampleDocs = [
    { text: "Artificial Intelligence (AI) is intelligence demonstrated by machines, as opposed to the natural intelligence displayed by animals including humans.", metadata: { category: "tech" } },
    { text: "Paris is the capital and most populous city of France.", metadata: { category: "geography" } },
    { text: "The Great Barrier Reef is the world's largest coral reef system.", metadata: { category: "nature" } },
    { text: "Stray dogs are common in many large cities.", metadata: { category: "animals" } },
    { text: "The quick brown fox jumps over the lazy dog.", metadata: { category: "animals" } },
    { text: "The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris, France.", metadata: { category: "geography" } },
    { text: "Machine learning is a subset of AI that focuses on building systems that learn from data.", metadata: { category: "tech" } }
];

async function populate() {
    console.log('--- Starting Data Population ---');
    for (const doc of sampleDocs) {
        try {
            const response = await fetch(`${BASE_URL}/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(doc),
            });
            const data = await response.json();
            console.log(`✅ Added: "${doc.text.substring(0, 40)}..."`);
        } catch (error) {
            console.error(`❌ Error adding document: ${error.message}`);
        }
    }
}

async function search() {
    const query = "animal in city";
    console.log(`\n--- Searching for: "${query}" ---`);
    try {
        const response = await fetch(`${BASE_URL}/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, limit: 3 }),
        });
        const data = await response.json();
        console.log('Results:');
        data.results.forEach((res, i) => {
            console.log(`${i + 1}. [Score: ${res._distance?.toFixed(4)}] ${res.text}`);
        });
    } catch (error) {
        console.error(`❌ Error searching: ${error.message}`);
    }
}

// Check if server is running before executing
async function main() {
    try {
        await fetch(`${BASE_URL}/health`);
        await populate();
        await search();
    } catch (error) {
        console.log('Error: Server is not running. Please start the server first with `npm run dev`.');
    }
}

main();

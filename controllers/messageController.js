const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI("AIzaSyDldw9xQfXAInjU9pQ3jFG164y5gewvap4");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

exports.renderMessagePage = (req, res) => {
    res.render('message', { botResponse: null });
};

exports.chatWithGemini = async (req, res) => {
    try {
        const userMessage = req.body.message;
        const chat = model.startChat({
            history: [
                { role: "user", parts: [{ text: "You are a stock market advisor. Provide insights on stocks, market trends, and investment strategies." }] },
                { role: "model", parts: [{ text: "Got it! I will provide stock market insights based on real data and trends. Ask me anything about stocks! remove * symbols" }] }
            ],
        });

        let result = await chat.sendMessage(userMessage);
        let botResponse = result.response.text();

        res.render('message', { botResponse });
    } catch (error) {
        console.error("Gemini API Error:", error);
        res.status(500).send("Error processing request.");
    }
};

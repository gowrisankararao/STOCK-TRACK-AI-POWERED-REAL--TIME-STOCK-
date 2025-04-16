const fetch = require('node-fetch');

const predictController = async (req, res) => {
    const stockSymbol = req.query.symbol;
    if (!stockSymbol) {
        return res.render('predict', { stockData: null, details: [], error: "Please enter a stock symbol." });
    }

    const url = `https://yahoo-finance127.p.rapidapi.com/finance-analytics/${stockSymbol.toUpperCase()}`;

    const options = {
        method: 'GET',
        headers: {
            'x-rapidapi-key': 'b6250e939dmsh2873d3d3148a07ep1e56f0jsn73e01dde31f6', // Replace with your actual API key
            'x-rapidapi-host': 'yahoo-finance127.p.rapidapi.com'
        }
    };

    try {
        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`API request failed with status ${response.status}`);

        const result = await response.json();

        console.log("Stock API Response:", JSON.stringify(result, null, 2));

        const stockData = {
          symbol: result.symbol || stockSymbol.toUpperCase(),
          name: result.name || "Unknown",
          marketPrice: result.currentPrice?.fmt || result.currentPrice?.raw || "N/A",
          financialCurrency: result.financialCurrency || "N/A",  // ✅ Fix here
          targetHighPrice: result.targetHighPrice?.fmt || "N/A",
          targetLowPrice: result.targetLowPrice?.fmt || "N/A",
          targetMeanPrice: result.targetMeanPrice?.fmt || "N/A",
          targetMedianPrice: result.targetMedianPrice?.fmt || "N/A",
          recommendationMean: result.recommendationMean?.fmt || "N/A",
          recommendationKey: result.recommendationKey || "N/A",
          analystOpinions: result.numberOfAnalystOpinions?.fmt || "N/A",
          totalCash: result.totalCash?.fmt || "N/A",
          totalDebt: result.totalDebt?.fmt || "N/A",
          returnOnAssets: result.returnOnAssets?.fmt || "N/A",
          returnOnEquity: result.returnOnEquity?.fmt || "N/A",
          ebitda: result.ebitda?.fmt || "N/A",
          totalRevenue: result.totalRevenue?.fmt || "N/A",
          debtToEquity: result.debtToEquity?.fmt || "N/A",
          profitMargins: result.profitMargins?.fmt || "N/A",
      };
      
      

        // 🔹 Define details array with labels and keys
        const details = [
            { label: "Market Price", key: "marketPrice" },
            { label: "Target High Price", key: "targetHighPrice" },
            { label: "Target Low Price", key: "targetLowPrice" },
            { label: "Target Mean Price", key: "targetMeanPrice" },
            { label: "Target Median Price", key: "targetMedianPrice" },
            { label: "Recommendation Mean", key: "recommendationMean" },
            { label: "Recommendation Key", key: "recommendationKey" },
            { label: "Analyst Opinions", key: "analystOpinions" },
            { label: "Total Cash", key: "totalCash" },
            { label: "Total Debt", key: "totalDebt" },
            { label: "Return on Assets", key: "returnOnAssets" },
            { label: "Return on Equity", key: "returnOnEquity" },
            { label: "EBITDA", key: "ebitda" },
            { label: "Total Revenue", key: "totalRevenue" },
            { label: "Debt to Equity Ratio", key: "debtToEquity" },
            { label: "Profit Margins", key: "profitMargins" },
        ];

        res.render('predict', { stockData, details, error: null });
    } catch (error) {
        console.error('Error fetching stock prediction data:', error);
        res.render('predict', { stockData: null, details: [], error: "Failed to fetch stock data. Please try again." });
    }
};

module.exports = predictController;

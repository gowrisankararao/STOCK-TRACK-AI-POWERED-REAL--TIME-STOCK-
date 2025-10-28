# STOCK TRACK:AI-POWERED REAL- TIME STOCK 
 Stock marketing
# STOCK-TRACK  
**AI-Powered Real-Time Stock Price Predictor**

## 🚀 Project Overview  
**STOCK-TRACK** is a full-stack web application built with React.js,Node.js, Express, MySQL, and WebSockets (front-end using EJS templating) that delivers **real-time stock data**, **paper-trading simulation**, and an **AI-powered investment advisor**.  
The goal is to enable users to monitor stock price movements live, simulate trades without risk, and receive AI-driven insights for smarter decision-making.

### Key Features  
- Real-time stock price retrieval via external API and WebSocket push updates.  
- Dashboard layout with widgets (charts, market summaries, user portfolio, open orders).  
- Paper-trading simulator: fake buy/sell orders, virtual portfolio, performance stats.  
- AI-Investment Advisor: uses historical data + machine-learning / generative language model to provide personalised trade suggestions.  
- User authentication & session management (JWT tokens).  
- Persistent database (MySQL) storing users, portfolios, trades, layout preferences.  
- Layout management: Users can customise dashboard grid/matrix of widgets, save & restore positions.  
- Export portfolio or trade history as Excel via `openpyxl`/`pandas` (if relevant).  
- Responsive UI: mobile + desktop friendly.

## 🧩 Tech Stack  
- **Backend**: Node.js + Express.js  
- **Real-time**: WebSockets (e.g., `socket.io`)  
- **Database**: MySQL (users, trades, portfolios, layouts)  
- **Frontend**: EJS templates, HTML, CSS, JavaScript  
- **AI / ML**: Integration with Google Gemini API (Generative Language API) for trade suggestions  
- **External APIs**: Stock price data feed (via RapidAPI or other provider)  
- **Excel export**: Pandas + OpenPyXL (if using Python) or an equivalent Node.js library  
- **Authentication**: JWT (JSON Web Tokens)  
- **Hosting**: (Include if you have a deployment target — e.g., Heroku, AWS, Google Cloud)

## 📂 Project Structure  

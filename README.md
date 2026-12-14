# 📈 Quant Finance Engineering: Learning Path

An interactive, self-paced website for learning **quantitative finance engineering from scratch**, with no finance background needed.

The site is being built **one topic at a time, as I learn**. Each topic has a beginner-friendly lesson, hands-on interactive activities, and a quiz.

## 🚀 How to use

No installation or server is needed. It's plain HTML, CSS and JavaScript.

1. Clone or download this repository.
2. Open `index.html` in any modern browser.
3. Pick an unlocked topic, work through the lesson and its **Try it** activities, then take the quiz.

Quiz scores are saved in your browser (`localStorage`). A topic is marked ✅ complete when you score **80% or more**.

## 🗺️ Curriculum

| # | Module | Topics | Status |
|---|--------|--------|--------|
| 1 | **Finance Foundations** | 1. What Is Finance? Markets, Assets & Who Trades | ✅ Done |
|   |                         | 2. Time Value of Money & Interest | ✅ Done |
|   |                         | 3. Returns & Risk | ⏳ Coming soon |
|   |                         | 4. Python for Finance | ⏳ |
| 2 | **The Math Toolkit** | 5. Probability Basics · 6. Statistics & Distributions · 7. Linear Algebra · 8. Calculus | ⏳ |
| 3 | **Financial Instruments** | 9. Bonds & Yields · 10. Stocks & Valuation · 11. Forwards & Futures · 12. Options Basics | ⏳ |
| 4 | **Pricing Derivatives** | 13. Random Walks & Brownian Motion · 14. Binomial Pricing · 15. Black–Scholes · 16. The Greeks & Hedging · 17. Monte Carlo Simulation | ⏳ |
| 5 | **Portfolios & Risk** | 18. Portfolio Theory · 19. CAPM & Factor Models · 20. Risk Measures (VaR, ES) | ⏳ |
| 6 | **Quant Trading & Engineering** | 21. Time Series · 22. Backtesting · 23. Market Microstructure · 24. Building Quant Systems · 25. ML in Finance | ⏳ |

## 🎮 What's inside Topic 1

- **Lesson:** what finance is, asset classes, how exchanges and order books work, who trades, and where quants fit in
- **Interactive activities:**
  - 🎲 Risk vs return coin-flip game (risk premium)
  - 🏭 Stockholder vs bondholder scenario simulator
  - 📒 Live order book where you place market orders and see slippage
  - 🧮 Bid–ask spread calculator
  - 🧭 "Hedger or speculator?" classification game
  - 🃏 Glossary flashcards
- **Practice Lab** (15 more activities, opened with the *More activities* button): asset-class sorter, compounding growth chart, clearing-price auction, market-maker simulator, market vs limit orders, liquid vs illiquid order books, bankruptcy waterfall, total-return calculator, diversification simulator, currency hedging, participant and quant-role matching, trading-cost calculator, "predict the next move" game, and a 60-second speed round
- **Quiz:** 12 questions with an explanation for every answer

## 🎮 What's inside Topic 2

- **Lesson:** why money has a time value, simple vs compound interest, compounding frequency and continuous compounding, present value and discount factors, inflation and real returns, NPV, IRR, SIPs and EMIs, and where quants use all this
- **Interactive activities:**
  - ⏳ "Today or later?" offer comparison
  - 🏁 Simple vs compound interest race chart
  - 🔁 Compounding frequency table with effective annual rates
  - ⏪ Present value and discount factor calculator
  - 🍛 Inflation and purchasing power simulator
  - 🏠 EMI calculator with an interest vs principal breakdown
  - 🃏 Glossary flashcards
- **Practice Lab** (15 more activities): formula picker, Rule of 72 challenge, lottery lump sum vs payments, start-early SIP comparison, NPV project chooser, IRR hunter, discount factor curve, credit-card debt trap, first bond pricer, FD vs inflation and tax, mental-math quiz, discovering e, home-loan prepayment, goal planner, and a 60-second speed round
- **Quiz:** 12 questions with an explanation for every answer

## 📁 Project structure

```
├── index.html          # Learning path home page with progress tracking
├── assets/
│   ├── style.css       # Shared dark theme and component styles
│   ├── quiz.js         # Shared quiz engine, progress saving, confetti
│   ├── lab.js          # Shared helpers for activities: charts, games, lab progress, speed round
│   └── ui.js           # Sidebar menu, reading progress, back-to-top, scroll animations
└── topics/
    ├── 01-what-is-finance.html       # Lesson + quiz
    ├── 01-what-is-finance-lab.html   # Practice Lab: 15 extra activities
    ├── 02-time-value-of-money.html
    └── 02-time-value-of-money-lab.html
```

## ➕ Adding a new topic

1. Create `topics/NN-topic-name.html`, using an existing topic page as a template.
2. On that page, set `window.TOPIC_ID = "tNN"` and define the questions in `window.QUIZ`, then include `../assets/quiz.js` and `../assets/ui.js`.
3. Unlock the topic in `index.html` by adding `href: "topics/NN-topic-name.html"` to its entry in the `CURRICULUM` list.
4. Create `topics/NN-topic-name-lab.html` with 10–15 extra activities (`<body class="lab">`, each wrapped in `<section class="lab-act" data-act="aN">`) and link it from the lesson's *More activities* card.
5. Update the curriculum table in this README.

## 🛠️ Built with

Plain HTML, CSS and vanilla JavaScript, with the Inter and JetBrains Mono fonts. There are no frameworks and no build step.

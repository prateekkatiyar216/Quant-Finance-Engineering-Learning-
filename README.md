# 📈 Quant Finance Engineering: Learning Path

An interactive, self-paced website for learning **quantitative finance engineering from scratch**, with no finance background needed.

The site is being built **one topic at a time, as I learn**. Each topic has a beginner-friendly lesson, hands-on interactive activities, and a quiz.

## 🚀 How to use

No installation or server is needed. It's plain HTML, CSS and JavaScript.

1. Clone or download this repository.
2. Open `index.html` in any modern browser.
3. Pick an unlocked topic, work through the lesson and its **Try it** activities, then take the quiz.

Quiz scores are saved in your browser (`localStorage`). A topic is marked ✅ complete when you score **80% or more**. The home page shows your topics, scores, lab activities and modules completed.

## 🔄 Sync across devices (optional)

Sign in with Google from the settings menu (⚙️) to see the same scores and lab progress on every device. Best scores win when devices are combined. Unfinished assessment answers and the theme stay on each device. To turn sync on:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com) and register a web app in it.
2. Under **Authentication**, enable **Google** sign-in and add your site's address to **Authorized domains**.
3. Create a **Firestore** database and publish the rules from `firestore.rules`.
4. Replace `null` in `assets/firebase-config.js` with your app's `firebaseConfig` values.

## 🗺️ Curriculum

| # | Module | Topics | Status |
|---|--------|--------|--------|
| 1 | **Finance Foundations** | 1. What Is Finance? Markets, Assets & Who Trades | ✅ Done |
|   |                         | 2. Time Value of Money & Interest | ✅ Done |
|   |                         | 3. Returns & Risk | ✅ Done |
|   |                         | 4. Python for Finance | ✅ Done |
|   |                         | 🎓 Module 1 Assessment (50 questions) | ✅ Done |
| 2 | **The Math Toolkit** | 5. Probability Basics | ✅ Done |
|   |                      | 6. Statistics & Distributions | ✅ Done |
|   |                      | 7. Linear Algebra Essentials | ✅ Done |
|   |                      | 8. Calculus Essentials | ✅ Done |
|   |                      | 🎓 Module 2 Assessment (50 questions) | ✅ Done |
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

## 🎮 What's inside Topic 3

- **Lesson:** simple and annualised returns, why losses hurt more than gains, simple vs log returns, arithmetic mean vs CAGR, volatility and the √time rule, the risk–return trade-off, Sharpe ratio, drawdowns and fat tails, and where quants use all this
- **Interactive activities:**
  - 🧾 Total and annualised return calculator
  - 🕳️ Loss recovery chart
  - ➕ Simple vs log return adder
  - 🔬 Volatility calculated step by step
  - 🌊 Simulated price paths with adjustable return and volatility
  - ⚖️ Sharpe ratio comparison
  - 🃏 Glossary flashcards
- **Practice Lab** (15 more activities): risk-measure picker, guess the volatility, volatility drag, misleading fund brochure, maximum drawdown hunter, bell curve vs fat tails, √time scaling, pick the best Sharpe ratio, leverage dial, holding period vs chance of loss, two-asset mixer, simple vs log gap, market crash survival game, lucky fund managers, and a 60-second speed round
- **Quiz:** 12 questions with an explanation for every answer

## 🎮 What's inside Topic 4

- **Lesson:** Python basics, loops and functions, NumPy arrays, pandas tables, returns and risk in pandas, plotting with matplotlib, and the bugs that don't show an error
- **Live Python:** code boxes run real Python in the browser using [Pyodide](https://pyodide.org). It's downloaded the first time you press Run, so an internet connection is needed for those activities. Everything else works offline.
- **Interactive activities:** seven live code boxes (including a checked exercise), slice explorer, rolling-window explorer and glossary flashcards
- **Practice Lab** (15 more activities): predict the output, slicing game, bug hunt, writing future value, NPV, log-return and max-drawdown functions with automatic checks, loop vs NumPy race, tool picker, line-ordering puzzles, table filter builder, look-ahead bias demo, missing-data treatments, Monte Carlo simulation, and a 60-second speed round
- **Data:** `prices.csv`, two years of simulated daily prices for three made-up assets, generated in the page and downloadable from the lesson
- **Quiz:** 12 questions with an explanation for every answer

## 🎓 Module 1 Assessment

50 new questions: markets and assets (12), time value of money (12), returns and risk (12), Python (10) and combined problems (4). Unfinished answers are saved in the browser. After you submit, you get a score for each part, links to the lessons to revise, and an explanation for every question. 80% completes the module.

## 🎮 What's inside Topic 5

- **Lesson:** what probability is, the law of large numbers, the NOT / AND / OR rules, conditional probability, Bayes' rule, random variables, expected value and variance
- **Interactive activities:**
  - 🎲 Law of large numbers simulator
  - 🧮 Two stocks, four outcomes (probability rules)
  - 📊 "Does the news matter?" conditional probability table
  - 🔎 Crash-signal Bayes calculator with 1,000 months shown as dots
  - 💰 "Is this trade worth taking?" expected value simulator
  - ⚖️ Same expected value, different variance
  - 🃏 Glossary flashcards
- **Practice Lab** (15 more activities): independent or not, two-dice histogram, probability calculation game, take the bet or pass, roulette house edge, streaks in random data, the gambler's fallacy, updating twice with Bayes, at-least-one default, pricing insurance, the lottery ticket, bet sizing (Kelly), a first option payoff, building a distribution, and a 60-second speed round
- **Quiz:** 12 questions with an explanation for every answer

## 🎮 What's inside Topic 6

- **Lesson:** mean, median and outliers, variance and percentiles, skewness and fat tails, the normal distribution and z-scores, the lognormal distribution, the central limit theorem and standard error, covariance and correlation
- **Interactive activities:**
  - ☕ "A billionaire walks into a café" mean vs median
  - 🔔 Bell curve explorer with shaded probabilities
  - 🚨 "How unusual was that day?" z-score calculator
  - 🎰 Central limit theorem simulator
  - 🔗 Correlation scatter plot
  - 🃏 Glossary flashcards
- **Practice Lab** (15 more activities): pick the statistic, guess the correlation, spot the distribution's shape, the fat-finger typo, checking the 68–95–99.7 rule, z-score drill, a simple Value at Risk, lognormal prices, how long it takes to prove skill, estimating mean vs volatility, correlation or causation, correlation and diversification, why n − 1, always plot your data, and a 60-second speed round
- **Quiz:** 12 questions with an explanation for every answer

## 🎮 What's inside Topic 7

- **Lesson:** vectors, the dot product as a portfolio's return, matrix × vector stress tests, matrix multiplication, transpose and identity, the covariance matrix and wᵀΣw, solving linear systems, inverses and replicating a payoff
- **Interactive activities:**
  - ➕ Vector playground
  - 🧺 Portfolio return as a dot product
  - 🧮 Scenario stress test (matrix × holdings)
  - 🔲 Covariance matrix builder with portfolio volatility
  - 🧩 Copy any payoff with a stock and a bond
  - 🃏 Glossary flashcards
- **Practice Lab** (15 more activities): matrix shape checker, dot product drill, multiplication cell by cell, transpose and symmetry, a matrix bending space, the 2 × 2 inverse machine, valid correlation matrices, wᵀΣw term by term, the limits of diversification, the size of a covariance matrix, state prices and arbitrage, from a returns table to Σ, AB vs BA, hedging two risks at once, and a 60-second speed round
- **Quiz:** 12 questions with an explanation for every answer

## 🎮 What's inside Topic 8

- **Lesson:** slope and the derivative, derivative rules (including eˣ, ln x, product and chain rules), derivatives as sensitivities (delta, duration), the second derivative and convexity, optimisation, partial derivatives and the Greeks, integrals as area
- **Interactive activities:**
  - 📈 From secant to tangent
  - 🧭 A function and its slope, side by side
  - 🏦 Bond price change with duration and convexity
  - ⛰️ Finding the lowest-risk two-asset mix
  - 📐 Area under the bell curve with rectangles
  - 🃏 Glossary flashcards
- **Practice Lab** (15 more activities): checking derivatives, reading slopes from charts, choosing h for numerical derivatives, continuous growth, why log returns ≈ simple returns, the profit-maximising price, gradient descent, convex or concave, the product rule for a US stock in rupees, Taylor series for eˣ, naming the Greeks, rectangle methods, the PV of a continuous cash stream, bond sensitivity by maturity, and a 60-second speed round
- **Quiz:** 12 questions with an explanation for every answer

## 🎓 Module 2 Assessment

50 new questions: probability (12), statistics and distributions (12), linear algebra (12), calculus (10) and combined problems (4), with the same per-part scores, revision links and explanations as Module 1. 80% completes the module.

## 📁 Project structure

```
├── index.html          # Learning path home page with progress tracking
├── firestore.rules     # Keeps each person's synced progress private
├── assets/
│   ├── style.css       # Shared dark theme and component styles
│   ├── quiz.js         # Shared quiz engine, progress saving, confetti
│   ├── pyrun.js        # Runs Python in the page (Pyodide in a worker), code editor, answer checks, price data
│   ├── lab.js          # Shared helpers for activities: charts, games, lab progress, speed round
│   ├── firebase-config.js  # Your Firebase settings (sync is off while this is null)
│   ├── sync.js         # Google sign-in and progress sync between devices
│   └── ui.js           # Sidebar menu, reading progress, back-to-top, scroll animations
└── topics/
    ├── 01-what-is-finance.html       # Lesson + quiz
    ├── 01-what-is-finance-lab.html   # Practice Lab: 15 extra activities
    ├── 02-time-value-of-money.html
    ├── 02-time-value-of-money-lab.html
    ├── 03-returns-and-risk.html
    ├── 03-returns-and-risk-lab.html
    ├── 04-python-for-finance.html
    ├── 04-python-for-finance-lab.html
    ├── module-1-assessment.html
    ├── 05-probability-basics.html (+ -lab)
    ├── 06-statistics-and-distributions.html (+ -lab)
    ├── 07-linear-algebra-essentials.html (+ -lab)
    ├── 08-calculus-essentials.html (+ -lab)
    └── module-2-assessment.html
```

## ➕ Adding a new topic

1. Create `topics/NN-topic-name.html`, using an existing topic page as a template.
2. On that page, set `window.TOPIC_ID = "tNN"` and define the questions in `window.QUIZ`, then include `../assets/quiz.js` and `../assets/ui.js`.
3. Unlock the topic in `index.html` by adding `href: "topics/NN-topic-name.html"` to its entry in the `CURRICULUM` list.
4. Create `topics/NN-topic-name-lab.html` with 10–15 extra activities (`<body class="lab">`, each wrapped in `<section class="lab-act" data-act="aN">`) and link it from the lesson's *More activities* card.
5. Update the curriculum table in this README.

For live Python, include `../assets/pyrun.js` after `lab.js` and call `pyBox("element-id", { code, check, solution, hint })`. For a module assessment, copy `topics/module-1-assessment.html` and add an `assessment` entry to the module in `index.html`.

## 🛠️ Built with

Plain HTML, CSS and vanilla JavaScript, with the Inter and JetBrains Mono fonts. There are no frameworks and no build step.

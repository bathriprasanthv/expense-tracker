import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/asset-tracker logo.png';
import './AboutPage.css';

const trackedItems = [
  'Monthly Salary',
  'Monthly Expenses',
  'Monthly Savings',
  'Gold',
  'Silver',
  'Land',
  'House',
  'Vehicles',
  'Other Assets',
  'Investments',
];

const scatteredFinancialData = [
  'Bank accounts',
  'Savings',
  'Gold',
  'Property',
  'Vehicles',
  'Investments',
  'Monthly income',
  'Monthly expenses',
];

const trackingSteps = [
  { num: '01', title: 'Enter Income', desc: 'The user enters their monthly salary or income.' },
  { num: '02', title: 'Enter Expenses', desc: 'The user enters their regular monthly expenses.' },
  {
    num: '03',
    title: 'Track Assets',
    desc: 'The user enters the estimated value of assets such as:',
    items: ['Gold', 'Silver', 'Land', 'House', 'Vehicle', 'Savings'],
  },
  {
    num: '04',
    title: 'Track Investments',
    desc: 'The user can record or explore investment categories such as:',
    items: ['Stocks', 'Mutual Funds', 'SIP', 'Index Funds', 'Digital Gold', 'Fixed Deposits', 'Real Estate'],
  },
  {
    num: '05',
    title: 'Analyse',
    desc: 'The system calculates financial values such as:',
    items: ['Monthly Savings', 'Total Assets', 'Monthly Balance', 'Net Worth'],
  },
  { num: '06', title: 'Financial Score', desc: 'The application generates a financial score based on the information entered by the user.' },
  { num: '07', title: 'Improve', desc: 'The dashboard provides information and investment education that can help the user understand areas that may require improvement.' },
];

const scoreFactors = ['Income', 'Expenses', 'Savings', 'Savings rate', 'Assets', 'Investments'];

const scoreRanges = [
  { range: '0–39', label: 'Poor', className: 'about-score-card about-score-poor' },
  { range: '40–59', label: 'Average', className: 'about-score-card about-score-average' },
  { range: '60–79', label: 'Good', className: 'about-score-card about-score-good' },
  { range: '80–100', label: 'Excellent', className: 'about-score-card about-score-excellent' },
];

const investmentCategories = [
  'Stocks',
  'Mutual Funds',
  'SIP',
  'Index Funds',
  'Nifty 50',
  'Sensex',
  'Digital Gold',
  'Gold ETF',
  'Fixed Deposit',
  'Cryptocurrency',
  'Real Estate',
];

const investmentLimits = [
  'The application does not execute investments.',
  'The application does not hold money.',
  'The application does not provide guaranteed returns.',
];

const privacyPoints = [
  'The application does not act as a bank.',
  'The application does not transfer money.',
  'The application does not execute investments.',
  'Investment information does not constitute financial advice.',
  'Users should verify financial information before making decisions.',
];

const terms = [
  {
    title: 'Use of the Platform',
    desc: 'The platform is intended for personal financial tracking and educational purposes.',
  },
  {
    title: 'User Responsibility',
    desc: 'Users are responsible for entering accurate information.',
  },
  {
    title: 'Financial Information',
    desc: 'The calculations and score depend on the information entered by the user.',
  },
  {
    title: 'Investment Information',
    desc: 'Investment information is educational and should not be considered personalized financial advice.',
  },
  {
    title: 'External Links',
    desc: 'Some investment resources may link to external websites. Those websites have their own terms and privacy policies.',
  },
  {
    title: 'Accuracy',
    desc: 'The application should not be presented as a replacement for a qualified financial advisor.',
  },
];

const whyList = [
  { title: 'One place for financial information', desc: 'Income, expenses, assets and investments recorded together in a single organized view.' },
  { title: 'Simple asset tracking', desc: 'Record estimated values for gold, silver, land, house, vehicles and other assets.' },
  { title: 'Clear financial summaries', desc: 'Monthly savings, monthly balance, total assets and net worth are calculated automatically.' },
  { title: 'Financial health indicator', desc: 'A 0–100 financial score summarizes your financial position at a glance.' },
  { title: 'Investment education', desc: 'Learn about stocks, mutual funds, SIP, fixed deposits, digital gold and more.' },
  { title: 'Easy-to-understand dashboard', desc: 'Designed for non-experts with clear numbers and plain language.' },
];

const techStack = [
  { name: 'React', desc: 'Frontend UI' },
  { name: 'React Router', desc: 'Navigation' },
  { name: 'Axios', desc: 'API client' },
  { name: 'Node.js', desc: 'Backend runtime' },
  { name: 'Express', desc: 'Backend API' },
  { name: 'MySQL', desc: 'Database' },
];

const futureScope = [
  'More detailed financial analytics',
  'Better visualization',
  'Additional asset categories',
  'More investment education',
  'Improved personalization',
  'Historical financial tracking',
  'Better reporting',
];

function AboutPage() {
  return (
    <div className="about-page page">

      <section className="about-hero">
        <div className="container about-hero-inner">
          <span className="about-hero-eyebrow">Platform Guide</span>
          <div className="about-hero-brand">
            <img src={logoImg} alt="Asset LiveTrack logo" className="about-hero-logo" />
            <span className="about-hero-brandname">Asset LiveTrack</span>
          </div>
          <h1 className="about-hero-title">About Asset LiveTrack</h1>
          <p className="about-hero-desc">
            A single place to record your income, expenses, savings, physical assets and
            investments — and understand your overall financial position.
          </p>
          <div className="about-hero-actions">
            <Link to="/dashboard" className="btn btn-accent btn-lg">Go to Dashboard</Link>
            <Link to="/investments" className="btn btn-secondary btn-lg">Explore Investments</Link>
          </div>
        </div>
      </section>

      <div className="container about-stack">

        {/* 1. About */}
        <section className="about-card">
          <div className="about-head">
            <span className="eyebrow">Overview</span>
            <h2 className="about-section-title">About Asset LiveTrack</h2>
          </div>
          <div className="about-two-col">
            <div>
              <p className="about-text">
                Asset LiveTrack is a digital financial asset tracking platform designed to help
                users organize and understand their financial position in one place.
              </p>
              <p className="about-text">
                The platform allows users to record their income, expenses, savings, physical
                assets and investments. It then presents the information in a simple dashboard so
                users can understand their overall financial position.
              </p>
              <p className="about-text">
                Asset LiveTrack is a financial tracking and educational platform. It is not a
                banking application and it does not manage or transfer real money.
              </p>
            </div>
            <div className="about-panel">
              <div className="about-panel-title">What you can track</div>
              <div className="about-chip-grid">
                {trackedItems.map((item) => (
                  <span key={item} className="about-chip">{item}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Problem */}
        <section className="about-section">
          <div className="about-head">
            <span className="eyebrow">The Problem</span>
            <h2 className="about-section-title">What Problem Does It Solve?</h2>
            <p className="about-section-desc">
              People often keep their financial information spread across different places —
              bank accounts, savings, gold, property documents, vehicles, and day-to-day income
              and expenses.
            </p>
          </div>
          <div className="about-chip-grid about-chip-grid-wide">
            {scatteredFinancialData.map((item) => (
              <span key={item} className="about-chip">{item}</span>
            ))}
          </div>
          <p className="about-text about-text-lead">
            Asset LiveTrack brings these details together into one organized view. The purpose is
            to improve financial visibility and make financial information easier to understand.
          </p>
        </section>

        {/* 3. How it works */}
        <section className="about-card">
          <div className="about-head">
            <span className="eyebrow">The Process</span>
            <h2 className="about-section-title">How Asset Tracking Works</h2>
            <p className="about-section-desc">
              A simple seven-step flow that takes the user from entering their income to
              understanding their financial health.
            </p>
          </div>
          <div className="about-timeline">
            {trackingSteps.map((step) => (
              <div className="about-step" key={step.num}>
                <div className="about-step-rail">
                  <span className="about-step-num">{step.num}</span>
                </div>
                <div className="about-step-body">
                  <h3 className="about-step-title">{step.title}</h3>
                  <p className="about-step-desc">{step.desc}</p>
                  {step.items && (
                    <div className="about-step-tags">
                      {step.items.map((item) => (
                        <span key={item} className="about-step-tag">{item}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Financial score */}
        <section className="about-section">
          <div className="about-head">
            <span className="eyebrow">Inside the Number</span>
            <h2 className="about-section-title">How the Financial Score Works</h2>
            <p className="about-section-desc">
              The Financial Score is a 0–100 indicator used by the application to summarize the
              user's entered financial information. It is based on factors such as income,
              expenses, savings, savings rate, assets and investments.
            </p>
          </div>
          <div className="about-factor-grid">
            {scoreFactors.map((factor) => (
              <span key={factor} className="about-factor">{factor}</span>
            ))}
          </div>
          <div className="about-score-grid">
            {scoreRanges.map((card) => (
              <div key={card.range} className={card.className}>
                <div className="about-score-range">{card.range}</div>
                <div className="about-score-label">{card.label}</div>
              </div>
            ))}
          </div>
          <div className="about-callout">
            <p>
              The Financial Score is an application-generated indicator for educational and
              tracking purposes. It is not a professional financial rating, credit score, or
              investment guarantee.
            </p>
          </div>
        </section>

        {/* 5. Net worth */}
        <section className="about-card">
          <div className="about-head">
            <span className="eyebrow">Financial Position</span>
            <h2 className="about-section-title">How Net Worth Works</h2>
            <p className="about-section-desc">
              Net Worth represents the user's overall financial position based on the
              information entered into the application.
            </p>
          </div>
          <div className="about-formula">
            <span className="about-formula-line">Net Worth</span>
            <span className="about-formula-op">=</span>
            <span className="about-formula-line">Total Assets</span>
            <span className="about-formula-op">+</span>
            <span className="about-formula-line">Current Month Savings</span>
          </div>
          <div className="about-two-col">
            <div>
              <div className="about-subhead">Total Assets</div>
              <p className="about-text">
                The sum of the estimated values the user enters for gold, silver, land, house,
                vehicle, savings and other assets.
              </p>
            </div>
            <div>
              <div className="about-subhead">Current Month Savings</div>
              <p className="about-text">
                The financial balance component — calculated as monthly income minus monthly
                expenses.
              </p>
            </div>
          </div>
          <p className="about-text about-text-lead">
            Conceptually this can be read as <strong>Net Worth = Assets + applicable financial
            balance</strong>. In the current version the financial balance component is the user's
            monthly savings. No additional calculations are added by the application beyond the
            values already computed on the dashboard.
          </p>
        </section>

        {/* 6. Investment information */}
        <section className="about-section">
          <div className="about-head">
            <span className="eyebrow">Learning</span>
            <h2 className="about-section-title">Investment Information</h2>
            <p className="about-section-desc">
              The Investment page is an educational information section. It provides information
              about categories such as:
            </p>
          </div>
          <div className="about-chip-grid about-chip-grid-wide">
            {investmentCategories.map((item) => (
              <span key={item} className="about-chip">{item}</span>
            ))}
          </div>
          <div className="about-dont-grid">
            {investmentLimits.map((item) => (
              <div key={item} className="about-dont-item">
                <span className="about-dont-mark"></span>
                <span>{item}</span>
              </div>
            ))}
          </div>
          <p className="about-text about-text-lead">
            The investment information on the platform is provided for educational purposes only.
          </p>
        </section>

        {/* 7. Trust & privacy */}
        <section className="about-card">
          <div className="about-head">
            <span className="eyebrow">How Your Information Is Used</span>
            <h2 className="about-section-title">Trust & Data Privacy</h2>
            <p className="about-section-desc">
              The information entered by the user is used to generate the financial summaries and
              tracking information displayed by the application.
            </p>
          </div>
          <div className="about-list">
            {privacyPoints.map((point) => (
              <div key={point} className="about-list-item">
                <span className="about-list-mark"></span>
                <span>{point}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Terms of use */}
        <section className="about-section">
          <div className="about-head">
            <span className="eyebrow">Agreement</span>
            <h2 className="about-section-title">Terms of Use</h2>
          </div>
          <div className="about-terms-grid">
            {terms.map((term) => (
              <div key={term.title} className="about-term">
                <h3 className="about-term-title">{term.title}</h3>
                <p className="about-term-desc">{term.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Disclaimer */}
        <section className="about-card about-disclaimer">
          <div className="about-head">
            <span className="eyebrow">Important</span>
            <h2 className="about-section-title">Disclaimer</h2>
          </div>
          <div className="about-disclaimer-body">
            <p>
              Asset LiveTrack is a financial tracking and educational platform. The financial
              score, calculations, investment information and recommendations provided by the
              application are based on user-entered information and are intended for informational
              purposes only. They do not constitute professional financial, investment, tax or
              legal advice. Investment values and returns can change, and users should conduct
              their own research or consult a qualified professional before making financial
              decisions.
            </p>
          </div>
        </section>

        {/* 10. Why */}
        <section className="about-section">
          <div className="about-head">
            <span className="eyebrow">Benefits</span>
            <h2 className="about-section-title">Why Asset LiveTrack?</h2>
          </div>
          <div className="about-benefit-grid">
            {whyList.map((benefit) => (
              <div key={benefit.title} className="about-benefit">
                <h3 className="about-benefit-title">{benefit.title}</h3>
                <p className="about-benefit-desc">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 11. Technology */}
        <section className="about-card">
          <div className="about-head">
            <span className="eyebrow">Built With</span>
            <h2 className="about-section-title">Technology</h2>
          </div>
          <div className="about-tech-grid">
            {techStack.map((tech) => (
              <div key={tech.name} className="about-tech">
                <div className="about-tech-name">{tech.name}</div>
                <div className="about-tech-desc">{tech.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 12. Future scope */}
        <section className="about-section">
          <div className="about-head">
            <span className="eyebrow">Roadmap</span>
            <h2 className="about-section-title">Future Scope</h2>
          </div>
          <div className="about-chip-grid about-chip-grid-wide">
            {futureScope.map((item) => (
              <span key={item} className="about-chip">{item}</span>
            ))}
          </div>
        </section>

        {/* 13. SDG / Project context */}
        <section className="about-card">
          <div className="about-head">
            <span className="eyebrow">Project Context</span>
            <h2 className="about-section-title">SDG & Technology Readiness Level</h2>
          </div>
          <div className="about-project-grid">
            <div className="about-project-block">
              <span className="about-sdg-pill">SDG Goal 8</span>
              <h3 className="about-project-title">Decent Work and Economic Growth</h3>
              <p className="about-project-desc">
                The project contributes to United Nations Sustainable Development Goal 8 by
                helping individuals improve personal financial visibility, savings and investment
                awareness.
              </p>
            </div>
            <div className="about-project-block">
              <span className="about-trl-pill">TRL 3</span>
              <h3 className="about-project-title">Experimental Proof of Concept</h3>
              <p className="about-project-desc">
                The project is currently at Technology Readiness Level 3. Core functionality has
                been demonstrated as an experimental proof of concept and has not yet been
                validated for production deployment.
              </p>
              <div className="about-trl-track">
                <span className="about-trl-fill"></span>
              </div>
              <span className="about-trl-caption">TRL 3 of 9</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

export default AboutPage;
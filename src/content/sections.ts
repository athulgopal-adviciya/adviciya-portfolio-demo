/**
 * THE COPY CONTRACT — the only home for page copy.
 *
 * Every string is copied character-for-character from `prd/content-sheet.md`.
 * PRD §6 is binding: no rewriting, shortening, paraphrasing, merging, or invented
 * headings, labels, captions or button text.
 *
 *  - No page copy is typed inline in JSX. Import it from here.
 *  - Every line of the sheet appears EXACTLY ONCE.
 *  - Curly quotes, straight quotes, ellipses and pipes are as supplied. Note that
 *    `s02.seo` and `s02.aeo` open with a STRAIGHT quote and close with a curly one.
 *    That is how the sheet has it. Do not "fix" it.
 *  - `pending: true` marks the three items owed by the client (PRD §6 / Q5). They
 *    render verbatim and flagged — never guessed, never silently corrected.
 */

export const sections = {
  s01: {
    heading: 'Looking to list your brand in ChatGPT and other AI platforms?',
    p1: 'We know that your customers are searching for you in the AI platforms, but are you sure that your brand is becoming the answer for it?',
    p2: 'Customers have moved past the routine of searching through multiple links, and now they are asking… asking the AI chatbots.',
    queries: [
      '“What’s the best digital marketing agency in Saudi Arabia?”',
      '“Which company can help me transform my business?”',
    ],
    p3: 'Now the actual question is “Will AI recommend you?” Well, this is where Adviciya’s Answer Engine Optimisation can help you. We help businesses build their digital authority, content structure, and search visibility that they need to become the answer in the AI-powered searches.',
  },

  s02: {
    heading: 'Wait. Isn’t SEO enough?',
    p1: 'Not anymore. It is well known that SEO helps your website to be visible in the traditional search results.',
    b1: 'So, what does AEO do? It helps a bit further.',
    p2: 'AEO focuses on how your brand, expertise and content could be understandable to the AI platform to create trust. Only with trust that your brand will be recommended through AI-powered search engines and answer platforms.',
    p3: 'Still confused about the difference? We will make it simple.',
    seo: 'SEO asks, "Where does your website rank?”',
    aeo: 'AEO asks, "Does your brand become part of the answer?”',
    p4: 'This difference is actually massive in the current tech world. As we all know, search is changing rapidly. And the businesses that adapt early will have an opportunity to head-start building the visibility.',
  },

  s03: {
    heading: 'So… what happens when someone asks AI about your industry?',
    p1: 'The answer totally depends on what AI can understand about your business.',
    p2: 'If your website is difficult to interpret, your content lacks authority, or your expertise is not clearly established in your digital presence, AI may completely ignore you. It does not have any reasons to mention you.',
    p3: 'That could be changed with the right guidance.',
    p4: 'Adviciya can help you come up with an AEO strategy around the actual questions that your customers are asking.',
    acts: [
      'We identify the intent of those questions.',
      'We structure content around meaningful answers.',
      'We strengthen your website’s authority.',
    ],
    p5: 'And thus we help you make your business easier for both people and machines to understand.',
    p6: 'Because being visible starts with being understood.',
  },

  s04: {
    heading: 'Targeting Customers Across the Globe?',
    b1: "Actually, that's good.",
    b2: "The world isn't just one market to us.",
    p1: 'Every market is different.',
    p2: 'Your audience. Their language. Their search behaviour. Their culture. Their industry. Even the way they phrase a question can change from one country to another.',
    p3: 'And your AEO strategy needs to understand that.',
    p4: 'A business targeting customers in the UAE may need a different approach from one targeting audiences in Saudi Arabia, the UK, the US or anywhere else in the world.',
    b3: "Because global visibility doesn't mean saying the same thing everywhere.",
    p5: 'It means making your brand relevant wherever your audience is searching.',
    p6: 'Adviciya builds AEO strategies around the markets you want to reach. We identify the questions your audiences are asking, understand the search intent behind them, and create content that speaks to those audiences in the right context.',
    // one sentence; the emphasised span is the sheet's own bold, kept as a fragment
    // so it can be marked up without altering a word
    p7a: 'From ',
    p7b: 'English to French and beyond',
    p7c: ', we consider language, local intent and market-specific search behaviour to help your brand build visibility across borders.',
    p8: 'Because your customers may be everywhere.',
    b4: 'Your digital presence should be ready to meet them there.',
  },

  s05: {
    heading: '“Okay, but what exactly does Adviciya do?”',
    introA: 'Well, we always look at the big picture. ',
    // PENDING (PRD §6, item 3) — appears to be missing a negation. Verbatim, flagged.
    introPending: 'Creating a few FAQ pages and calling it AEO is mature work.',
    stages: [
      {
        n: '1',
        title: 'Find the Question',
        lines: [
          'What are your customers asking before contacting you?',
          'What are the problems they want to solve?',
          'What is the information they are looking for?',
        ],
        close: 'Uncovering these questions will give your opportunities for your brand to appear.',
      },
      {
        n: '2',
        title: 'Build Better Answer',
        lines: ['Because answering a question is not enough. The answer you give should be useful.'],
        marks: ['Clear.', 'Credible.', 'Structured.'],
        close:
          'We create content designed around real user intent, from informational queries to commercial questions that can influence purchase decisions.',
      },
      {
        n: '3',
        title: 'Make Your Expertise Obvious',
        lines: [
          'Why should an AI platform trust your brand as a source?',
          'Your website needs to communicate clearly to your audience with the expertise it has.',
        ],
        close:
          'We strengthen your digital authority through strategic content, entity signals, structured information and a consistent brand presence across the web.',
        rule: 'The goal isn’t to sound like an expert. It is to demonstrate expertise.',
      },
      {
        n: '4',
        title: 'Optimise for AI Discovery',
        lines: [
          'Search is becoming conversational',
          'People are asking longer, more specific questions, and they are expecting direct answers.',
          'This is not a difficult thing to crack. Adviciya will help you optimise your digital ecosystem to build strong support for these new and emerging search behaviours.',
        ],
        close: 'Make your brand become more discoverable across AI-driven search experiences.',
      },
      {
        n: '5',
        title: 'Keep Asking “What Next?”',
        lines: ['AEO is not a one-time website update.', 'One thing we are sure of is that'],
        marks: [
          'Questions will change.',
          'Search behaviour changes.',
          'AI changes.',
          'Your industry changes.',
        ],
        // the sheet puts this rule BEFORE the closing line for this stage
        rule: 'So your strategy needs to evolve too.',
        ruleFirst: true,
        close:
          'We continuously identify new opportunities, refine content and track your digital presence and its development.',
      },
    ],
  },

  s06: {
    heading: 'What does that actually mean for my business?',
    p1: 'We completely understand your concern. Your business can have visibility for the way people search today. The way they are increasingly searching tomorrow.',
    panels: [
      {
        lead: 'Imagine someone asking:',
        // PENDING (item 1) — blank service name owed by the client
        queryA: '“Who are the leading providers of ',
        queryPending: '……………',
        queryB: ' in Saudi Arabia?”',
        answer: 'Your brand should have a chance to enter that conversation.',
      },
      {
        lead: 'Some ask:',
        // PENDING (item 2) — bracketed placeholder
        queryA: '“What should businesses consider before choosing a ',
        queryPending: '[your service]',
        queryB: ' provider?”',
        answer: 'Your expertise should be there.',
      },
      {
        lead: 'Someone asks:',
        // PENDING (item 2) — bracketed placeholder
        queryA: '“What is the best solution for ',
        queryPending: '[your customer’s problem]',
        queryB: '?”',
        answer: 'Your content should help shape the answer.',
      },
    ],
    close: 'That’s the opportunity AEO creates.',
  },

  s07: {
    heading: '“Do I need AEO if my website already ranks on Google?”',
    p1: 'Maybe. And that’s precisely the point. A strong Google ranking is valuable.',
    p2: 'But search is no longer limited to traditional results. People are discovering information through AI-generated answers, conversational search and increasingly intelligent digital assistants.',
    p3: 'Your website can rank well and still be invisible in an AI-generated recommendation.',
    rule: 'Ranking gets you on the page. AEO helps you become part of the conversation.',
  },

  s08: {
    heading: '“Why should I start now?”',
    p1: 'Because the AI search landscape is more evolving and transforming than ever before.',
    p2: 'This brings the right window of opportunity to establish authority before the space becomes competitive. The businesses that start creating useful and authoritative content today are not just chasing ranks. They are building a digital knowledge base that can continue working even if the landscape changes.',
    p3: 'The question isn’t whether search is changing. It already has.',
    p4: 'The question is whether your business is changing with it.',
  },

  s09: {
    heading: 'What If The Customer Asks AI About You?',
    questions: [
      'Will your brand be mentioned?',
      'Will your expertise be visible?',
      'Will your website provide the answer?',
      'Or will someone else take that opportunity?',
    ],
  },

  s10: {
    heading: 'Be Found | Be Understood | Be Trusted | Be the Answer',
    p1: 'You do not need to panic or predict!',
    p2: 'You need to prepare your business for it.',
    // the sheet's own closing line — the header button, the mid-page CTA and the
    // form's submit all REFERENCE this constant. Reuse, not a second string.
    cta: 'Build Your AEO Strategy with Adviciya!',
  },
} as const

/**
 * UI CHROME — not page copy. The sheet contains no nav labels, form labels or menu
 * text, but PRD F2/F4/F7 require them. Rule: invent nothing that could pass as page
 * copy. Field labels use PRD F4's own wording; markets come from PRD §3.
 * Flagged for client sign-off (BUILD-PLAN §8 Q9/Q10).
 */
export const ui = {
  menu: 'Menu',
  close: 'Close menu',
  sections: 'Sections',
  skip: 'Skip to content',
  backToTop: 'Adviciya — back to top',
  pendingLabel: 'Awaiting client copy',
  // REMOVED (BUG-002 D1/D2/D3) — `slots`, `scroll`, `noAnswer` and `someoneElse` used to
  // live here. Being "chrome" was never a licence to write page copy: `slots` shortened
  // three of the sheet's own answer lines and printed them in the same row as the
  // originals, and `someoneElse` compressed the sheet's closing question. All four are
  // now carried by the drawing instead of by a word. Nothing goes back into this object
  // that a visitor would read as a sentence about the client's business.
  form: {
    name: 'Name',
    company: 'Company (optional)',
    email: 'Work email',
    market: 'Primary market',
    intent: 'What do you want to be found for?',
    markets: [
      'Saudi Arabia',
      'United Arab Emirates',
      'United Kingdom',
      'United States',
      'Europe',
      'Other',
    ],
    errors: {
      name: 'Enter your name.',
      email: 'Enter a work email address we can reply to.',
      market: 'Choose the market you want to be found in.',
      intent: 'Tell us what you want to be found for.',
    },
    sending: 'Sending',
    successTitle: 'Your enquiry has been delivered.',
    successBody:
      'We have it. Someone from Adviciya will reply to the email address you gave.',
    failTitle: 'That did not send.',
    failBody:
      'Nothing was delivered, so please do not assume we have it. Email us directly and the enquiry reaches the same place.',
  },
} as const

/** Alt text — describes the drawing's claim, so it survives a file swap (PRD E17). */
export const alts = {
  hero: 'An answer assembling from many sources, with your brand’s row drawn and empty.',
  rank: 'The same brand measured twice: strong in ranked results, barely present in AI answers.',
  crawl: 'A monochrome diagram titled "Tokenization," showing text, video, image and audio broken into a grid of tokens.',
  markets: 'A monochrome diagram titled "Multimodal Model [V3]," a denser abstract map of a model’s structure.',
  method: 'The five stages as one continuous route.',
  window: 'A monochrome diagram titled "Multimodal Model [V2]," an abstract map of a model’s structure.',
  resolved: 'The completed path: your brand inside the answer.',
  // §07's own two plates (task 09 follow-up) — the shared art-rank/art-resolved photos
  // used to sit here at a forced 3:4 crop built for other ratios; these two are
  // dedicated, purpose-built images, so they get their own alt text rather than
  // reusing `rank`/`resolved`'s wording, which describes a different photo.
  rankingTrophy: 'A single trophy on a podium: ranking well, on its own.',
  rankingConversation: 'A microphone switching on: becoming part of the conversation.',
  video: 'Adviciya brand film.',
  // §03's pipeline drawing. It was typed inline in Understood.tsx; with the drawing's
  // own labels removed (BUG-002 C2) this is now the ONLY description a screen reader
  // gets of it, so it belongs here with the rest of them rather than in the JSX.
  pipeline:
    'A question passes through three operations and leaves as an answer that names your brand',
} as const

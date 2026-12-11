# ProtectLah

Product failure protection for beauty and health purchases, offered at checkout. If a sunscreen, lipstick or supplement gives you a reaction, you claim treatment costs online instead of fighting the shop.

**2nd place in its category (16 teams) at Hackinsan 2024**, a 24-hour hackathon at Universiti Sains Islam Malaysia. The brief was a digital insurance product for Gen Z.

**Live demo:** https://amirulhakimi646.github.io/Syntium/

## What's in the prototype

| Page | What it shows |
| --- | --- |
| [Partner checkout](html/payment.html) | A fictional beauty shop offering ProtectLah next to the order total. The price scales with the bag, and the total and instalments update when you add it. |
| [Sign in](login.html) | Sign-in and account creation for the claims portal. Any details work. |
| [My claims](html/status.html) | Claims with their status, and which purchases are still covered. |
| [File a claim](html/selection.html) | Two steps: choose a covered product and what happened, then add your details and documents, with validation. Submitted claims appear on My claims. |

It's a static front end in HTML, CSS and plain JavaScript, with no build step and no backend. Nothing you type is sent anywhere: new claims are kept in `sessionStorage` for the current tab only.

```
index.html            landing page
login.html            sign in / create account
html/                 checkout, claims and claim-filing pages
javascript/app.js     shared header, demo data and page behaviour
style/protectlah.css  all styles
images/products/      product illustrations
fonts/                Bricolage Grotesque (SIL Open Font License)
```

To run it locally, open `index.html` in a browser.

## Team

| | Built during the hackathon |
| --- | --- |
| [@Amirulhakimi646](https://github.com/Amirulhakimi646) | Partner checkout with the protection add-on |
| [@ftinamni](https://github.com/ftinamni) | Sign-in page |
| [@MikailJazli7](https://github.com/MikailJazli7) (Mikail Jazli) | Claim status pages |
| [@khairulimtiaz](https://github.com/khairulimtiaz) | Filing a claim: product selection and the claim details form |

## History

- **July 2024:** built in 24 hours. That version is kept as the [`hackathon-2024`](https://github.com/Amirulhakimi646/Syntium/tree/hackathon-2024) tag.
- **December 2026:** cleaned up after the event, with an AI coding assistant. Commit messages were rewritten to describe each change (authors and dates kept), and the pages were redesigned into one consistent flow with a shared stylesheet and script. Real brand logos and product photos were replaced with a fictional shop and illustrations, and broken links and duplicate pages were removed.

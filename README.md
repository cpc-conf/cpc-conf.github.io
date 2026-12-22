# CPC Conf 2027 website

Source for the CPC Conf 2027 website (Conference on Collective Predictive Coding and Symbol Emergence Systems, March 26–27, 2027, Kyoto University).

Built with React, Vite and Tailwind CSS. Pushing to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).

## Edit the text

Almost all page text is in `src/App.tsx`. Each text is written as a Japanese/English pair: `tr('日本語', 'English')`. Selected readings are in `src/conference.ts`.

## Run locally

```sh
npm install
npm run dev      # preview at http://localhost:5173/
npm run build    # output in dist/
```

The English page is `?lang=en` or `/en.html`.

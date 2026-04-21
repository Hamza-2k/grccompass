# GRC Compass
This is a web application developed for Secured Approach which provides GRC Matrix Recommendations through filters, gap analysis and RAG Chatbot.
This is an app router next.js project so routes in the website are based on folder structure within the app folder.
Folders that contain a page.tsx will generate a route based on folder name to that page.tsx file.
So to look at code relevant to a certain page, such as chatbot page for example, you just need to navigate to /app/dashboard/chabot to see relevant code.

## Getting Started

The website is currently [deployed](https://grccompass.vercel.app) or here: https://grccompass.vercel.app

To run the local development server:
- You'll first need to create a .env.local file in the root directory and copy/paste keys found in account credential google doc.
- Or you can generate new keys for supabase / AI key.
- NOTE: If new keys are generated you need to update them on the vercel deployment. Log into vercel with grccompass github account to do so.
- It should like this but keys will be set to these env variables:
```bash
# Public URL / KEY
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Direct connection url
DATABASE_URL=

GOOGLE_GENERATIVE_AI_API_KEY=
GOOGLE_PROJECT_ID=
GOOGLE_GEMINI_MODEL=
```
- Once you have .env.local file in the root directory you can run the server like so:
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Learn More

To learn more about Next.js, take a look at the following resources:
- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- Check out [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

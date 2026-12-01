# La Grâce Apartments — Frontend

React and Vite frontend for La Grâce Apartments.

## Deploy to Vercel

1. Import this repository into Vercel with the repository root as the project root.
2. Set `VITE_API_URL` to the backend deployment URL followed by `/api`, for example `https://your-backend.vercel.app/api`.
3. Deploy or redeploy after setting the environment variable.

The included `vercel.json` configures the Vite build and client-side routes. Keep `VITE_API_URL` set for Production and Preview deployments.

## Local development

Run `npm install` and `npm run dev`. The Vite development server proxies `/api` requests to `http://localhost:3000`; run the backend locally on that port.

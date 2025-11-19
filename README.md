# Curlit AI Hair Quiz

A single-page React application that uses AI to recommend personalized hair care products based on user quiz responses.

## Features

- 8-question hair type quiz
- Contact information collection
- AI-powered product recommendations via Supabase Edge Functions
- Loading animations
- Product results display with upsell messaging

## Tech Stack

- React with Vite
- Tailwind CSS
- Supabase (Database + Edge Functions)
- OpenAI API

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Set up Supabase:
   - Run the migration: `supabase/migrations/001_create_quiz_responses.sql`
   - Deploy the Edge Function: `supabase/functions/analyze-hair-quiz`
   - Set environment variables in Supabase:
     - `OPENAI_API_KEY` (for Edge Function)

4. Run the development server:
```bash
npm run dev
```

## Supabase Edge Function Setup

1. Install Supabase CLI if you haven't already
2. Link your project: `supabase link`
3. Deploy the function: `supabase functions deploy analyze-hair-quiz`
4. Set secrets:
   - `supabase secrets set OPENAI_API_KEY=your_openai_api_key`

## Project Structure

```
src/
  ├── App.jsx              # Main app component with state management
  ├── components/
  │   ├── Quiz.jsx         # Quiz component with 8 questions
  │   ├── ContactForm.jsx  # Contact information form
  │   ├── Loading.jsx      # Loading animation component
  │   └── Results.jsx      # Results display component
  └── lib/
      └── supabase.js      # Supabase client configuration

supabase/
  ├── migrations/
  │   └── 001_create_quiz_responses.sql
  └── functions/
      └── analyze-hair-quiz/
          └── index.ts     # Edge Function with OpenAI integration
```

## Usage

1. User answers 8 questions about their hair
2. User provides contact information
3. Answers are sent to Supabase Edge Function
4. Edge Function analyzes responses and calls OpenAI API
5. AI recommends 1-2 products with personalized upsell message
6. Results are displayed to the user
7. All data is saved to Supabase database


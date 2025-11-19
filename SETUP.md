# Setup Instructions

## Prerequisites
- Node.js (v18 or higher)
- Supabase account and project
- OpenAI API key (for AI recommendations)

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment Variables

Create a `.env` file in the root directory:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

You can find these values in your Supabase project settings under API.

## Step 3: Set Up Supabase Database

Run the migration to create the `quiz_responses` table:

1. Open your Supabase dashboard
2. Go to SQL Editor
3. Run the SQL from `supabase/migrations/001_create_quiz_responses.sql`

Or use Supabase CLI:
```bash
supabase db push
```

## Step 4: Deploy Supabase Edge Function

1. Install Supabase CLI if you haven't:
```bash
npm install -g supabase
```

2. Login to Supabase:
```bash
supabase login
```

3. Link your project:
```bash
supabase link --project-ref your-project-ref
```

4. Set the required secrets:
```bash
# Set OpenAI API key
supabase secrets set OPENAI_API_KEY=your_openai_api_key_here

# Set Supabase service role key (for database writes)
# You can find this in your Supabase project settings under API
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Set Supabase URL (if not automatically available)
supabase secrets set SUPABASE_URL=https://your-project.supabase.co
```

5. Deploy the Edge Function:
```bash
supabase functions deploy analyze-hair-quiz
```

## Step 5: Configure Loading Images (Optional)

If you want to use custom loading images, you can modify the `loadingImages` state in `src/App.jsx`:

```javascript
const [loadingImages, setLoadingImages] = useState([
  'https://your-image-url-1.jpg',
  'https://your-image-url-2.jpg',
  'https://your-image-url-3.jpg'
])
```

## Step 6: Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Step 7: Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Troubleshooting

### Edge Function Not Working
- Make sure you've set the `OPENAI_API_KEY` secret
- Check that the function is deployed: `supabase functions list`
- Check function logs: `supabase functions logs analyze-hair-quiz`

### Database Connection Issues
- Verify your `.env` file has the correct Supabase URL and anon key
- Check that the migration has been run successfully
- Verify table exists in Supabase dashboard

### OpenAI API Errors
- Verify your OpenAI API key is valid and has credits
- Check Edge Function logs for specific error messages
- The function will fall back to default recommendations if OpenAI fails


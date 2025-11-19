import { useState, useEffect } from 'react'
import Quiz from './components/Quiz'
import ContactForm from './components/ContactForm'
import Loading from './components/Loading'
import Results from './components/Results'
import { supabase } from './lib/supabase'

const STEPS = {
  QUIZ: 'quiz',
  CONTACT: 'contact',
  LOADING: 'loading',
  RESULTS: 'results'
}

export default function App() {
  const [step, setStep] = useState(STEPS.QUIZ)
  const [answers, setAnswers] = useState({})
  const [userInfo, setUserInfo] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [upsellMessage, setUpsellMessage] = useState('')
  const [loadingImages, setLoadingImages] = useState([])
  const [source, setSource] = useState(null)
  const [hairTypeName, setHairTypeName] = useState('')
  const [hairTypeDescription, setHairTypeDescription] = useState('')
  const [routineSteps, setRoutineSteps] = useState([])
  const [productInstructions, setProductInstructions] = useState({})

  // Initialize anonymous auth and check for existing session on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Detect source from URL parameter
      const urlParams = new URLSearchParams(window.location.search)
      const sourceParam = urlParams.get('source')
      if (sourceParam) {
        setSource(sourceParam)
      }

      // Check localStorage for existing session
      const storedSession = localStorage.getItem('curlit_quiz_session')
      const storedResults = localStorage.getItem('curlit_quiz_results')
      
      if (storedSession && storedResults) {
        try {
          const session = JSON.parse(storedSession)
          const results = JSON.parse(storedResults)
          
          // Restore session
          const { data: { session: restoredSession }, error: sessionError } = await supabase.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token
          })
          
          if (!sessionError && restoredSession) {
            // Try to fetch latest results from Supabase
            const { data: quizData, error: fetchError } = await supabase
              .from('quiz_responses')
              .select('*')
              .eq('user_id', restoredSession.user.id)
              .order('created_at', { ascending: false })
              .limit(1)
              .single()
            
            if (!fetchError && quizData) {
              // Use data from database
              setRecommendations(quizData.recommended_products || [])
              setUpsellMessage(quizData.upsell_message || '')
              setHairTypeName(quizData.hair_type_name || '')
              setHairTypeDescription(quizData.hair_type_description || '')
              setRoutineSteps(quizData.routine_steps || [])
              setProductInstructions(quizData.product_instructions || {})
              setStep(STEPS.RESULTS)
              return
            } else if (results) {
              // Fallback to localStorage results
              setRecommendations(results.recommendations || [])
              setUpsellMessage(results.upsellMessage || '')
              setHairTypeName(results.hairTypeName || '')
              setHairTypeDescription(results.hairTypeDescription || '')
              setRoutineSteps(results.routineSteps || [])
              setProductInstructions(results.productInstructions || {})
              setStep(STEPS.RESULTS)
              return
            }
          }
        } catch (error) {
          console.error('Error restoring session:', error)
          // Clear invalid session data
          localStorage.removeItem('curlit_quiz_session')
          localStorage.removeItem('curlit_quiz_results')
        }
      }

      // Sign in anonymously if no session exists
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        const { data: { session: anonSession }, error: anonError } = await supabase.auth.signInAnonymously()
        if (!anonError && anonSession) {
          localStorage.setItem('curlit_quiz_session', JSON.stringify({
            access_token: anonSession.access_token,
            refresh_token: anonSession.refresh_token
          }))
        }
      }
    }

    initializeAuth()
  }, [])

  const handleQuizComplete = () => {
    setStep(STEPS.CONTACT)
  }

  const handleContactSubmit = async (formData) => {
    setUserInfo(formData)
    setStep(STEPS.LOADING)

    try {
      // Ensure we have an anonymous session
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        const { data: { session: anonSession }, error: anonError } = await supabase.auth.signInAnonymously()
        if (anonError) {
          console.error('Error signing in anonymously:', anonError)
          alert('An error occurred. Please try again.')
          setStep(STEPS.CONTACT)
          return
        }
        if (anonSession) {
          localStorage.setItem('curlit_quiz_session', JSON.stringify({
            access_token: anonSession.access_token,
            refresh_token: anonSession.refresh_token
          }))
        }
      }

      // Get current session (either existing or newly created)
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      
      // Call Supabase Edge Function with auth header
      const { data, error } = await supabase.functions.invoke('analyze-hair-quiz', {
        body: {
          answers,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          source: source
        },
        headers: currentSession ? {
          Authorization: `Bearer ${currentSession.access_token}`
        } : {}
      })

      if (error) {
        console.error('Error calling edge function:', error)
        alert('An error occurred. Please try again.')
        setStep(STEPS.CONTACT)
        return
      }

      if (data) {
        setRecommendations(data.recommendedProducts || [])
        setUpsellMessage(data.upsellMessage || '')
        setHairTypeName(data.hairTypeName || '')
        setHairTypeDescription(data.hairTypeDescription || '')
        setRoutineSteps(data.routineSteps || [])
        setProductInstructions(data.productInstructions || {})
        
        // Save results to localStorage as backup
        localStorage.setItem('curlit_quiz_results', JSON.stringify({
          recommendations: data.recommendedProducts || [],
          upsellMessage: data.upsellMessage || '',
          hairTypeName: data.hairTypeName || '',
          hairTypeDescription: data.hairTypeDescription || '',
          routineSteps: data.routineSteps || [],
          productInstructions: data.productInstructions || {}
        }))
        
        setStep(STEPS.RESULTS)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('An error occurred. Please try again.')
      setStep(STEPS.CONTACT)
    }
  }

  const handleBackToContact = () => {
    setStep(STEPS.CONTACT)
  }

  return (
    <>
      {step === STEPS.QUIZ ? (
        <Quiz
          answers={answers}
          onAnswerChange={setAnswers}
          onComplete={handleQuizComplete}
        />
      ) : step === STEPS.CONTACT ? (
        <ContactForm
          onSubmit={handleContactSubmit}
          onBack={() => setStep(STEPS.QUIZ)}
        />
      ) : step === STEPS.RESULTS ? (
        <Results
          recommendations={recommendations}
          upsellMessage={upsellMessage}
          source={source}
          hairTypeName={hairTypeName}
          hairTypeDescription={hairTypeDescription}
          routineSteps={routineSteps}
          productInstructions={productInstructions}
          onStartOver={() => {
            // Clear localStorage
            localStorage.removeItem('curlit_quiz_session')
            localStorage.removeItem('curlit_quiz_results')
            // Reset all state
            setStep(STEPS.QUIZ)
            setAnswers({})
            setUserInfo(null)
            setRecommendations([])
            setUpsellMessage('')
            setHairTypeName('')
            setHairTypeDescription('')
            setRoutineSteps([])
            setProductInstructions({})
          }}
        />
      ) : (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
          <div className="container mx-auto py-8">
            <header className="text-center mb-8">
              <h1 className="text-5xl font-bold text-primary mb-2">
                Find Your Perfect Curl Match
              </h1>
              <p className="text-gray-700 text-lg">
                Discover your personalized hair care routine with AI
              </p>
            </header>

            <main>
              {step === STEPS.LOADING && (
                <Loading imageUrls={loadingImages} />
              )}
            </main>
          </div>
        </div>
      )}
    </>
  )
}


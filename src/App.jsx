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

  // Detect source from URL parameter on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const sourceParam = urlParams.get('source')
    if (sourceParam) {
      setSource(sourceParam)
    }
  }, [])

  const handleQuizComplete = () => {
    setStep(STEPS.CONTACT)
  }

  const handleContactSubmit = async (formData) => {
    setUserInfo(formData)
    setStep(STEPS.LOADING)

    try {
      // Call Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('analyze-hair-quiz', {
        body: {
          answers,
          name: formData.name,
          email: formData.email,
          phone: formData.phone
        }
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


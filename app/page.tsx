'use client'

import { useState, useCallback, useEffect } from 'react'

type Operator = '+' | '-' | '×' | '÷'
type GameState = 'name' | 'operator' | 'digits' | 'playing' | 'results' | 'leaderboard'

interface Problem {
  num1: number
  num2: number
  operator: Operator
  correctAnswer: number
}

interface Result {
  problem: string
  userAnswer: number
  correctAnswer: number
  isCorrect: boolean
}

interface LeaderboardEntry {
  id: string
  name: string
  score: number
  percentage: number
  totalProblems: number
  correctAnswers: number
  operator: Operator
  difficulty: string
  date: string
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('name')
  const [userName, setUserName] = useState('')
  const [selectedOperator, setSelectedOperator] = useState<Operator>('+')
  const [digits1, setDigits1] = useState(1)
  const [digits2, setDigits2] = useState(1)
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null)
  const [userAnswer, setUserAnswer] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [showFeedback, setShowFeedback] = useState(false)
  const [lastResult, setLastResult] = useState<Result | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [showNewRecord, setShowNewRecord] = useState(false)

  const generateNumber = useCallback((digits: number): number => {
    const min = Math.pow(10, digits - 1)
    const max = Math.pow(10, digits) - 1
    return Math.floor(Math.random() * (max - min + 1)) + min
  }, [])

  const generateProblem = useCallback((): Problem => {
    const num1 = generateNumber(digits1)
    const num2 = generateNumber(digits2)
    
    let correctAnswer: number
    let finalNum1 = num1
    let finalNum2 = num2
    
    switch (selectedOperator) {
      case '+':
        correctAnswer = num1 + num2
        break
      case '-':
        // Ensure positive result
        if (num1 < num2) {
          finalNum1 = num2
          finalNum2 = num1
        }
        correctAnswer = finalNum1 - finalNum2
        break
      case '×':
        correctAnswer = num1 * num2
        break
      case '÷':
        // Ensure clean division with proper digit constraints
        // Generate divisor and quotient first, then calculate dividend
        const divisor = generateNumber(digits2)
        const maxQuotient = Math.floor(Math.pow(10, digits1) / divisor) // Ensure dividend doesn't exceed digits1
        const minQuotient = Math.max(1, Math.floor(Math.pow(10, digits1 - 1) / divisor)) // Ensure dividend has at least digits1
        const quotient = Math.floor(Math.random() * (maxQuotient - minQuotient + 1)) + minQuotient
        correctAnswer = quotient
        finalNum1 = quotient * divisor // This becomes our dividend
        finalNum2 = divisor
        break
      default:
        correctAnswer = 0
    }
    
    return {
      num1: finalNum1,
      num2: finalNum2,
      operator: selectedOperator,
      correctAnswer
    }
  }, [selectedOperator, digits1, digits2, generateNumber])

  // Leaderboard functions
  const loadLeaderboard = useCallback((): LeaderboardEntry[] => {
    if (typeof window === 'undefined') return []
    const stored = localStorage.getItem('mathmode-leaderboard')
    return stored ? JSON.parse(stored) : []
  }, [])

  const saveToLeaderboard = useCallback((entry: LeaderboardEntry) => {
    if (typeof window === 'undefined') return false
    const currentBoard = loadLeaderboard()
    currentBoard.push(entry)
    
    // Sort by score descending
    currentBoard.sort((a, b) => b.score - a.score)
    
    // Keep top 5 for each operator (total max: 20 entries)
    const operators: Operator[] = ['+', '-', '×', '÷']
    const balancedBoard: LeaderboardEntry[] = []
    
    operators.forEach(op => {
      const operatorEntries = currentBoard.filter(e => e.operator === op).slice(0, 5)
      balancedBoard.push(...operatorEntries)
    })
    
    localStorage.setItem('mathmode-leaderboard', JSON.stringify(balancedBoard))
    setLeaderboard(balancedBoard)
    
    // Check if this is a new record (top 3 in their operator category)
    const operatorEntries = balancedBoard.filter(e => e.operator === entry.operator)
    const newRecordPosition = operatorEntries.findIndex(e => e.id === entry.id)
    return newRecordPosition < 3 && newRecordPosition !== -1
  }, [loadLeaderboard])

  const calculateScore = useCallback((correct: number, total: number, percentage: number): number => {
    // Score formula: percentage * total problems * difficulty multiplier
    const difficultyMultiplier = digits1 + digits2 // Higher digits = higher multiplier
    const operatorMultiplier = selectedOperator === '÷' ? 1.5 : selectedOperator === '×' ? 1.3 : 1.0
    return Math.round(percentage * total * difficultyMultiplier * operatorMultiplier)
  }, [digits1, digits2, selectedOperator])

  const getDifficultyString = useCallback((): string => {
    return `${digits1}×${digits2} digits`
  }, [digits1, digits2])

  const startNewProblem = useCallback(() => {
    const problem = generateProblem()
    setCurrentProblem(problem)
    setUserAnswer('')
    setShowFeedback(false)
    setLastResult(null)
  }, [generateProblem])

  const submitAnswer = useCallback(() => {
    if (!currentProblem || userAnswer === '') return

    const userNum = parseInt(userAnswer)
    const isCorrect = userNum === currentProblem.correctAnswer
    
    const result: Result = {
      problem: `${currentProblem.num1} ${currentProblem.operator} ${currentProblem.num2}`,
      userAnswer: userNum,
      correctAnswer: currentProblem.correctAnswer,
      isCorrect
    }
    
    setResults(prev => [...prev, result])
    setLastResult(result)
    setShowFeedback(true)
  }, [currentProblem, userAnswer])

  const nextProblem = useCallback(() => {
    startNewProblem()
  }, [startNewProblem])

  const finishSession = useCallback(() => {
    if (results.length > 0) {
      const correctCount = results.filter(r => r.isCorrect).length
      const totalCount = results.length
      const percentage = Math.round((correctCount / totalCount) * 100)
      const score = calculateScore(correctCount, totalCount, percentage)
      
      const entry: LeaderboardEntry = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: userName,
        score,
        percentage,
        totalProblems: totalCount,
        correctAnswers: correctCount,
        operator: selectedOperator,
        difficulty: getDifficultyString(),
        date: new Date().toLocaleDateString()
      }
      
      const isNewRecord = saveToLeaderboard(entry)
      setShowNewRecord(isNewRecord)
    }
    setGameState('results')
  }, [results, userName, selectedOperator, calculateScore, getDifficultyString, saveToLeaderboard])

  const resetGame = useCallback(() => {
    setGameState('name')
    setUserName('')
    setSelectedOperator('+')
    setDigits1(1)
    setDigits2(1)
    setCurrentProblem(null)
    setUserAnswer('')
    setResults([])
    setShowFeedback(false)
    setLastResult(null)
    setShowNewRecord(false)
  }, [])

  const playAgain = useCallback(() => {
    // Reset to operator selection but keep the user's name
    setGameState('operator')
    setCurrentProblem(null)
    setUserAnswer('')
    setResults([])
    setShowFeedback(false)
    setLastResult(null)
    setShowNewRecord(false)
  }, [])

  useEffect(() => {
    if (gameState === 'playing' && !currentProblem) {
      startNewProblem()
    }
  }, [gameState, currentProblem, startNewProblem])

  useEffect(() => {
    // Clear session data when entering digits or operator states (starting a new session)
    if (gameState === 'digits' || gameState === 'operator') {
      setCurrentProblem(null)
      setUserAnswer('')
      setResults([])
      setShowFeedback(false)
      setLastResult(null)
      setShowNewRecord(false)
    }
  }, [gameState])

  useEffect(() => {
    // Load leaderboard on component mount
    setLeaderboard(loadLeaderboard())
  }, [loadLeaderboard])

  const correctCount = results.filter(r => r.isCorrect).length
  const totalCount = results.length
  const percentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0

  return (
    <div className="w-full max-w-2xl mx-auto">
      {gameState === 'name' && (
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Welcome to MathMode!</h2>
          <p className="text-gray-600 mb-6">Let's start by getting to know you</p>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="input-field text-center"
              onKeyPress={(e) => e.key === 'Enter' && userName.trim() && setGameState('operator')}
            />
            <div className="flex gap-4">
              <button
                onClick={() => setGameState('leaderboard')}
                className="btn-secondary flex-1"
              >
                🏆 Leaderboard
              </button>
              <button
                onClick={() => setGameState('operator')}
                disabled={!userName.trim()}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Let's Go!
              </button>
            </div>
          </div>
        </div>
      )}

      {gameState === 'operator' && (
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Hi {userName}! 👋</h2>
          <p className="text-gray-600 mb-6">Which operation would you like to practice?</p>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              { op: '+' as Operator, name: 'Addition', icon: '➕' },
              { op: '-' as Operator, name: 'Subtraction', icon: '➖' },
              { op: '×' as Operator, name: 'Multiplication', icon: '✖️' },
              { op: '÷' as Operator, name: 'Division', icon: '➗' }
            ].map(({ op, name, icon }) => (
              <button
                key={op}
                onClick={() => setSelectedOperator(op)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedOperator === op
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-primary-300 hover:bg-primary-25'
                }`}
              >
                <div className="text-2xl mb-2">{icon}</div>
                <div className="font-medium">{name}</div>
              </button>
            ))}
          </div>
          <button
            onClick={() => setGameState('digits')}
            className="btn-primary"
          >
            Continue
          </button>
        </div>
      )}

      {gameState === 'digits' && (
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Problem Difficulty</h2>
          <p className="text-gray-600 mb-6">Choose how many digits for each number</p>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                First number digits: {digits1}
              </label>
              <input
                type="range"
                min="1"
                max="4"
                value={digits1}
                onChange={(e) => setDigits1(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 digit</span>
                <span>4 digits</span>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Second number digits: {digits2}
              </label>
              <input
                type="range"
                min="1"
                max="4"
                value={digits2}
                onChange={(e) => setDigits2(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 digit</span>
                <span>4 digits</span>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">
                Preview: {generateNumber(digits1)} {selectedOperator} {generateNumber(digits2)} = ?
              </p>
            </div>
          </div>
          
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setGameState('operator')}
              className="btn-secondary flex-1"
            >
              Back
            </button>
            <button
              onClick={() => setGameState('playing')}
              className="btn-primary flex-1"
            >
              Start Practicing!
            </button>
          </div>
        </div>
      )}

      {gameState === 'playing' && currentProblem && (
        <div className="card text-center">
          <div className="mb-6">
            <div className="text-sm text-gray-500 mb-2">
              Problem {results.length + 1} • {correctCount}/{totalCount} correct
            </div>
            <div className="text-4xl font-bold text-gray-800 mb-6">
              {currentProblem.num1} {currentProblem.operator} {currentProblem.num2} = ?
            </div>
          </div>

          {!showFeedback ? (
            <div className="space-y-4">
              <input
                type="number"
                placeholder="Your answer"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                className="input-field text-center text-xl"
                onKeyPress={(e) => e.key === 'Enter' && submitAnswer()}
                autoFocus
              />
              <div className="flex gap-4">
                <button
                  onClick={finishSession}
                  className="btn-secondary flex-1"
                >
                  Finish Session
                </button>
                <button
                  onClick={submitAnswer}
                  disabled={userAnswer === ''}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${lastResult?.isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className={`text-lg font-bold ${lastResult?.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                  {lastResult?.isCorrect ? '🎉 Correct!' : '❌ Incorrect'}
                </div>
                {!lastResult?.isCorrect && (
                  <div className="text-sm text-gray-600 mt-2">
                    The correct answer was {lastResult?.correctAnswer}
                  </div>
                )}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={finishSession}
                  className="btn-secondary flex-1"
                >
                  Finish Session
                </button>
                <button
                  onClick={nextProblem}
                  className="btn-primary flex-1"
                >
                  Next Problem
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {gameState === 'results' && (
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Great job, {userName}! 🎉</h2>
          <p className="text-gray-600 mb-4">Here are your results:</p>
          
          {showNewRecord && (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-4">
              <div className="text-yellow-700 font-bold flex items-center gap-2">
                🏆 New High Score! You made it to the top 3 in {selectedOperator === '+' ? 'Addition' : selectedOperator === '-' ? 'Subtraction' : selectedOperator === '×' ? 'Multiplication' : 'Division'}!
              </div>
            </div>
          )}
          
          <div className="bg-primary-50 p-6 rounded-lg mb-6">
            <div className="text-3xl font-bold text-primary-600 mb-2">{percentage}%</div>
            <div className="text-lg text-gray-700">{correctCount} out of {totalCount} correct</div>
          </div>

          {results.length > 0 && (
            <div className="space-y-2 mb-6 max-h-60 overflow-y-auto">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`flex justify-between items-center p-3 rounded text-sm ${
                    result.isCorrect ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}
                >
                  <span>{result.problem} = {result.userAnswer}</span>
                  <span>{result.isCorrect ? '✓' : `✗ (${result.correctAnswer})`}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={() => setGameState('leaderboard')}
              className="btn-secondary flex-1"
            >
              🏆 Leaderboard
            </button>
            <button
              onClick={playAgain}
              className="btn-primary flex-1"
            >
              Practice Again
            </button>
          </div>
        </div>
      )}

      {gameState === 'leaderboard' && (
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🏆 Leaderboard</h2>
          
          {leaderboard.length > 0 ? (
            <div className="space-y-6 mb-6">
              {[
                { op: '+' as Operator, name: 'Addition', icon: '➕', color: 'blue' },
                { op: '-' as Operator, name: 'Subtraction', icon: '➖', color: 'red' },
                { op: '×' as Operator, name: 'Multiplication', icon: '✖️', color: 'green' },
                { op: '÷' as Operator, name: 'Division', icon: '➗', color: 'purple' }
              ].map(({ op, name, icon, color }) => {
                const operatorEntries = leaderboard
                  .filter(entry => entry.operator === op)
                  .slice(0, 5) // Top 5 for each operator
                
                return (
                  <div key={op} className="text-left">
                    <h3 className={`text-lg font-bold mb-3 flex items-center gap-2 text-${color}-600`}>
                      <span className="text-xl">{icon}</span>
                      {name}
                    </h3>
                    
                    {operatorEntries.length > 0 ? (
                      <div className="space-y-2">
                        {operatorEntries.map((entry, index) => (
                          <div
                            key={entry.id}
                            className={`flex items-center justify-between p-3 rounded-lg border ${
                              index === 0 
                                ? 'bg-yellow-50 border-yellow-200' 
                                : index < 3 
                                  ? 'bg-gray-50 border-gray-200'
                                  : 'bg-white border-gray-100'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                                index === 0 
                                  ? 'bg-yellow-400 text-yellow-900'
                                  : index === 1
                                    ? 'bg-gray-300 text-gray-700'
                                    : index === 2
                                      ? 'bg-orange-300 text-orange-900'
                                      : 'bg-primary-100 text-primary-700'
                              }`}>
                                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                              </div>
                              <div className="text-left">
                                <div className="font-medium text-gray-800 text-sm">{entry.name}</div>
                                <div className="text-xs text-gray-500">
                                  {entry.difficulty} • {entry.date}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-primary-600 text-sm">{entry.score.toLocaleString()}</div>
                              <div className="text-xs text-gray-500">
                                {entry.percentage}% ({entry.correctAnswers}/{entry.totalProblems})
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-400 text-sm italic py-2">
                        No scores yet for {name.toLowerCase()}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-gray-500 mb-6 py-8">
              <div className="text-4xl mb-2">🎯</div>
              <p>No scores yet! Be the first to set a record.</p>
            </div>
          )}
          
          <div className="bg-primary-50 p-4 rounded-lg mb-6 text-sm text-gray-600">
            <p><strong>Scoring:</strong> Percentage × Problems Solved × Difficulty × Operator Bonus</p>
            <p>Division problems get 1.5× bonus, Multiplication gets 1.3× bonus</p>
          </div>
          
          <button
            onClick={() => setGameState('name')}
            className="btn-primary w-full"
          >
            Back to Game
          </button>
        </div>
      )}
    </div>
  )
}

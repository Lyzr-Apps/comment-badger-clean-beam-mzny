'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FaYoutube, FaFire, FaGamepad, FaStar, FaUser, FaTrophy, FaLightbulb, FaBolt, FaCrown, FaInfoCircle, FaCheck } from 'react-icons/fa'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import DailyChallenge from './sections/DailyChallenge'
import ScoreComment from './sections/ScoreComment'
import ProfileStats from './sections/ProfileStats'
import LeaderboardTips from './sections/LeaderboardTips'

const AGENT_ID = '69a1ec7ea88179f302efa049'

// ---- Sample Data ----
const SAMPLE_CHALLENGE = {
  title: 'The Thought Provoker',
  description: 'Write a comment that asks a thought-provoking question related to the video topic. Your question should encourage the creator and other viewers to think deeper about the subject matter. Bonus points for referencing a specific point made in the video!',
  difficulty: 'medium',
  bonus_xp: '150',
  video_topic: 'AI & Machine Learning',
  time_limit: '5 minutes',
  hints: 'Reference a specific timestamp, Ask an open-ended question, Connect the topic to a real-world scenario, Show genuine curiosity',
}

const SAMPLE_SCORE = {
  originality: '21',
  relevance: '23',
  engagement_potential: '19',
  creativity: '22',
  total_xp: '85',
  streak_multiplier: '1.5',
  final_xp: '128',
  feedback: 'Great comment! Your question about the ethical implications of AI in healthcare was **highly relevant** and **thought-provoking**. The reference to the 3:45 timestamp showed you were paying close attention. To improve engagement potential, try adding a personal anecdote or experience related to the topic.',
  badges_earned: 'Thought Leader, Deep Diver',
}

const SAMPLE_STATS = {
  username: 'TubeStreaker42',
  level: 'Contributor',
  total_xp: '2450',
  current_streak: '7',
  longest_streak: '12',
  total_comments: '34',
  average_score: '78',
  badges: 'First Comment, Streak Starter, Thought Leader, Deep Diver, Consistent Contributor',
  next_level_xp: '5000',
  rank: '15',
}

const SAMPLE_LEADERBOARD = [
  { rank: '1', username: 'CommentKing99', xp: '12500', level: 'Legend', streak: '45' },
  { rank: '2', username: 'EngageMaster', xp: '9800', level: 'Influencer', streak: '30' },
  { rank: '3', username: 'TubeStreaker42', xp: '2450', level: 'Contributor', streak: '7' },
  { rank: '4', username: 'VidVibes', xp: '2100', level: 'Contributor', streak: '5' },
  { rank: '5', username: 'ClickCommentor', xp: '1800', level: 'Commenter', streak: '3' },
]

const SAMPLE_TIPS = {
  weak_areas: 'Engagement Potential, Creativity',
  tip_list: JSON.stringify([
    { area: 'Engagement Potential', tip: 'Ask questions that invite other viewers to share their opinions. Comments that start conversations get more engagement.' },
    { area: 'Creativity', tip: 'Try using analogies or metaphors to make your points more memorable and unique.' },
    { area: 'General', tip: 'Watch the video at least twice before commenting. The second viewing often reveals details you can reference for higher relevance scores.' },
  ]),
  motivation: 'You\'re on a 7-day streak! That kind of consistency is what separates **Lurkers** from **Legends**. Keep pushing and you\'ll hit Influencer level before you know it!',
  next_goal: 'Score above 90 on your next 3 comments to unlock the "Perfectionist" badge and gain a 2x streak multiplier.',
}

// ---- Types ----
interface ChallengeData {
  title?: string
  description?: string
  difficulty?: string
  bonus_xp?: string
  video_topic?: string
  time_limit?: string
  hints?: string
}

interface ScoreData {
  originality?: string
  relevance?: string
  engagement_potential?: string
  creativity?: string
  total_xp?: string
  streak_multiplier?: string
  final_xp?: string
  feedback?: string
  badges_earned?: string
}

interface StatsData {
  username?: string
  level?: string
  total_xp?: string
  current_streak?: string
  longest_streak?: string
  total_comments?: string
  average_score?: string
  badges?: string
  next_level_xp?: string
  rank?: string
}

interface LeaderboardEntry {
  rank?: string | number
  username?: string
  xp?: string | number
  level?: string
  streak?: string | number
}

interface TipsData {
  weak_areas?: string
  tip_list?: string
  motivation?: string
  next_goal?: string
}

// ---- Tabs ----
type TabKey = 'challenge' | 'score' | 'profile' | 'leaderboard' | 'tips'

const TABS: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
  { key: 'challenge', label: 'Daily Challenge', icon: <FaGamepad /> },
  { key: 'score', label: 'Score Comment', icon: <FaStar /> },
  { key: 'profile', label: 'My Profile', icon: <FaUser /> },
  { key: 'leaderboard', label: 'Leaderboard', icon: <FaTrophy /> },
  { key: 'tips', label: 'Tips', icon: <FaLightbulb /> },
]

// ---- Error Boundary ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-500 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Main Page ----
export default function Page() {
  // State
  const [activeTab, setActiveTab] = useState<TabKey>('challenge')
  const [username, setUsername] = useState('')
  const [usernameInput, setUsernameInput] = useState('')
  const [showUsernameModal, setShowUsernameModal] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Tab-specific loading & error states
  const [challengeLoading, setChallengeLoading] = useState(false)
  const [scoreLoading, setScoreLoading] = useState(false)
  const [statsLoading, setStatsLoading] = useState(false)
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)
  const [tipsLoading, setTipsLoading] = useState(false)

  const [challengeError, setChallengeError] = useState('')
  const [scoreError, setScoreError] = useState('')
  const [statsError, setStatsError] = useState('')
  const [leaderboardError, setLeaderboardError] = useState('')
  const [tipsError, setTipsError] = useState('')

  // Data states
  const [challengeData, setChallengeData] = useState<ChallengeData | null>(null)
  const [scoreData, setScoreData] = useState<ScoreData | null>(null)
  const [statsData, setStatsData] = useState<StatsData | null>(null)
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([])
  const [tipsData, setTipsData] = useState<TipsData | null>(null)

  // Agent messages
  const [challengeMsg, setChallengeMsg] = useState('')
  const [scoreMsg, setScoreMsg] = useState('')
  const [statsMsg, setStatsMsg] = useState('')
  const [leaderboardMsg, setLeaderboardMsg] = useState('')
  const [tipsMsg, setTipsMsg] = useState('')

  // Input fields
  const [videoTopic, setVideoTopic] = useState('')
  const [comment, setComment] = useState('')
  const [scoreTopic, setScoreTopic] = useState('')

  // Quick stats for header
  const headerLevel = statsData?.level || (showSampleData ? SAMPLE_STATS.level : '--')
  const headerXp = statsData?.total_xp || (showSampleData ? SAMPLE_STATS.total_xp : '0')
  const headerStreak = statsData?.current_streak || (showSampleData ? SAMPLE_STATS.current_streak : '0')
  const headerRank = statsData?.rank || (showSampleData ? SAMPLE_STATS.rank : '--')

  // Load username from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('tubestreak_username')
      if (stored) {
        setUsername(stored)
      } else {
        setShowUsernameModal(true)
      }
    } catch {
      setShowUsernameModal(true)
    }
  }, [])

  // Sample data toggle effect
  useEffect(() => {
    if (showSampleData) {
      setChallengeData(SAMPLE_CHALLENGE)
      setScoreData(SAMPLE_SCORE)
      setStatsData(SAMPLE_STATS)
      setLeaderboardData(SAMPLE_LEADERBOARD)
      setTipsData(SAMPLE_TIPS)
      setChallengeMsg('Great choice! This challenge will test your critical thinking skills.')
      setScoreMsg('Keep up the excellent work!')
      setStatsMsg('You\'re making great progress!')
      setLeaderboardMsg('You\'re climbing the ranks!')
      setTipsMsg('Focus on these areas and you\'ll level up fast!')
    } else {
      setChallengeData(null)
      setScoreData(null)
      setStatsData(null)
      setLeaderboardData([])
      setTipsData(null)
      setChallengeMsg('')
      setScoreMsg('')
      setStatsMsg('')
      setLeaderboardMsg('')
      setTipsMsg('')
    }
  }, [showSampleData])

  const handleSaveUsername = useCallback(() => {
    const trimmed = usernameInput.trim()
    if (!trimmed) return
    setUsername(trimmed)
    try {
      localStorage.setItem('tubestreak_username', trimmed)
    } catch {
      // localStorage not available
    }
    setShowUsernameModal(false)
  }, [usernameInput])

  // ---- Agent Call Handlers ----
  const handleGenerateChallenge = useCallback(async () => {
    if (showSampleData) return
    setChallengeLoading(true)
    setChallengeError('')
    setActiveAgentId(AGENT_ID)
    try {
      const topicPart = videoTopic.trim() ? ` about "${videoTopic.trim()}"` : ''
      const msg = `Generate a daily comment challenge${topicPart} for user "${username || 'Player'}". Return action_type "challenge".`
      const result = await callAIAgent(msg, AGENT_ID)
      if (result?.success) {
        const data = result?.response?.result
        if (data?.challenge) {
          setChallengeData(data.challenge)
        } else if (data?.title) {
          // fallback: response might be flat
          setChallengeData(data as ChallengeData)
        }
        setChallengeMsg(data?.message || '')
      } else {
        setChallengeError(result?.error || 'Failed to generate challenge. Please try again.')
      }
    } catch (err) {
      setChallengeError('Network error. Please try again.')
    } finally {
      setChallengeLoading(false)
      setActiveAgentId(null)
    }
  }, [videoTopic, username, showSampleData])

  const handleScoreComment = useCallback(async () => {
    if (showSampleData) return
    if (!comment.trim()) return
    setScoreLoading(true)
    setScoreError('')
    setActiveAgentId(AGENT_ID)
    try {
      const topicPart = scoreTopic.trim() ? ` The video topic is "${scoreTopic.trim()}".` : ''
      const msg = `Score this YouTube comment for user "${username || 'Player'}": "${comment.trim()}"${topicPart} Return action_type "score".`
      const result = await callAIAgent(msg, AGENT_ID)
      if (result?.success) {
        const data = result?.response?.result
        if (data?.score) {
          setScoreData(data.score)
        } else if (data?.originality) {
          setScoreData(data as ScoreData)
        }
        setScoreMsg(data?.message || '')
      } else {
        setScoreError(result?.error || 'Failed to score comment. Please try again.')
      }
    } catch (err) {
      setScoreError('Network error. Please try again.')
    } finally {
      setScoreLoading(false)
      setActiveAgentId(null)
    }
  }, [comment, scoreTopic, username, showSampleData])

  const handleRefreshStats = useCallback(async () => {
    if (showSampleData) return
    setStatsLoading(true)
    setStatsError('')
    setActiveAgentId(AGENT_ID)
    try {
      const msg = `Get stats and profile for user "${username || 'Player'}". Return action_type "stats".`
      const result = await callAIAgent(msg, AGENT_ID)
      if (result?.success) {
        const data = result?.response?.result
        if (data?.stats) {
          setStatsData(data.stats)
        } else if (data?.username || data?.level) {
          setStatsData(data as StatsData)
        }
        setStatsMsg(data?.message || '')
      } else {
        setStatsError(result?.error || 'Failed to load stats. Please try again.')
      }
    } catch (err) {
      setStatsError('Network error. Please try again.')
    } finally {
      setStatsLoading(false)
      setActiveAgentId(null)
    }
  }, [username, showSampleData])

  const handleRefreshLeaderboard = useCallback(async () => {
    if (showSampleData) return
    setLeaderboardLoading(true)
    setLeaderboardError('')
    setActiveAgentId(AGENT_ID)
    try {
      const msg = `Get the leaderboard for user "${username || 'Player'}". Return action_type "leaderboard".`
      const result = await callAIAgent(msg, AGENT_ID)
      if (result?.success) {
        const data = result?.response?.result
        let lb: LeaderboardEntry[] = []
        if (data?.leaderboard) {
          if (typeof data.leaderboard === 'string') {
            try {
              const parsed = JSON.parse(data.leaderboard)
              if (Array.isArray(parsed)) lb = parsed
            } catch {
              lb = []
            }
          } else if (Array.isArray(data.leaderboard)) {
            lb = data.leaderboard
          }
        }
        setLeaderboardData(lb)
        setLeaderboardMsg(data?.message || '')
      } else {
        setLeaderboardError(result?.error || 'Failed to load leaderboard. Please try again.')
      }
    } catch (err) {
      setLeaderboardError('Network error. Please try again.')
    } finally {
      setLeaderboardLoading(false)
      setActiveAgentId(null)
    }
  }, [username, showSampleData])

  const handleRequestTips = useCallback(async () => {
    if (showSampleData) return
    setTipsLoading(true)
    setTipsError('')
    setActiveAgentId(AGENT_ID)
    try {
      const msg = `Give personalized engagement tips and strategy for user "${username || 'Player'}". Return action_type "tips".`
      const result = await callAIAgent(msg, AGENT_ID)
      if (result?.success) {
        const data = result?.response?.result
        if (data?.tips) {
          setTipsData(data.tips)
        } else if (data?.weak_areas || data?.tip_list) {
          setTipsData(data as TipsData)
        }
        setTipsMsg(data?.message || '')
      } else {
        setTipsError(result?.error || 'Failed to get tips. Please try again.')
      }
    } catch (err) {
      setTipsError('Network error. Please try again.')
    } finally {
      setTipsLoading(false)
      setActiveAgentId(null)
    }
  }, [username, showSampleData])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
        {/* ===== Username Modal ===== */}
        <Dialog open={showUsernameModal} onOpenChange={setShowUsernameModal}>
          <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl text-slate-100 flex items-center gap-2">
                <FaYoutube className="text-red-500" /> Welcome to TubeStreak!
              </DialogTitle>
              <DialogDescription className="text-slate-400">
                Choose a username to start your comment gamification journey.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <Input
                placeholder="Enter your username..."
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSaveUsername() }}
                className="bg-slate-800 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:border-red-500"
                autoFocus
              />
              <Button
                onClick={handleSaveUsername}
                disabled={!usernameInput.trim()}
                className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-semibold"
              >
                <FaCheck className="mr-2" /> Start Streaking!
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* ===== Header ===== */}
        <header className="bg-gradient-to-r from-red-700 via-red-600 to-red-700 border-b border-red-500/30 shadow-lg shadow-red-500/10">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              {/* Brand */}
              <div className="flex items-center gap-2">
                <FaYoutube className="text-3xl text-white" />
                <h1 className="text-xl font-bold text-white tracking-tight">
                  Tube<span className="text-amber-300">Streak</span>
                </h1>
              </div>

              {/* Quick Stats */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1 text-sm backdrop-blur-sm">
                  <FaCrown className="text-amber-300 text-xs" />
                  <span className="text-white/80 text-xs">Level:</span>
                  <span className="font-semibold text-white text-xs">{headerLevel}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1 text-sm backdrop-blur-sm">
                  <FaBolt className="text-amber-300 text-xs" />
                  <span className="text-white/80 text-xs">XP:</span>
                  <span className="font-semibold text-white text-xs">{headerXp}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1 text-sm backdrop-blur-sm">
                  <FaFire className="text-orange-300 text-xs" />
                  <span className="font-semibold text-white text-xs">{headerStreak}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1 text-sm backdrop-blur-sm">
                  <FaTrophy className="text-amber-300 text-xs" />
                  <span className="text-white/80 text-xs">#</span>
                  <span className="font-semibold text-white text-xs">{headerRank}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ===== Sample Data Toggle ===== */}
        <div className="max-w-6xl mx-auto px-4 pt-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowUsernameModal(true)}
              className="text-sm text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <FaUser className="text-xs" />
              {username || 'Set Username'}
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sample Data</span>
              <Switch
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
                className="data-[state=checked]:bg-red-600"
              />
            </div>
          </div>
        </div>

        {/* ===== Tab Navigation ===== */}
        <div className="max-w-6xl mx-auto px-4 pt-4">
          <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${activeTab === tab.key ? 'bg-red-600/20 text-red-400 border border-red-500/30 shadow-lg shadow-red-500/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'}`}
              >
                <span className="text-sm">{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ===== Tab Content ===== */}
        <main className="max-w-6xl mx-auto px-4 py-6">
          <ScrollArea className="w-full">
            {activeTab === 'challenge' && (
              <DailyChallenge
                challengeData={showSampleData ? SAMPLE_CHALLENGE : challengeData}
                videoTopic={videoTopic}
                setVideoTopic={setVideoTopic}
                isLoading={challengeLoading}
                onGenerate={handleGenerateChallenge}
                agentMessage={showSampleData ? 'Great choice! This challenge will test your critical thinking skills.' : challengeMsg}
                errorMsg={challengeError}
              />
            )}

            {activeTab === 'score' && (
              <ScoreComment
                scoreData={showSampleData ? SAMPLE_SCORE : scoreData}
                comment={comment}
                setComment={setComment}
                scoreTopic={scoreTopic}
                setScoreTopic={setScoreTopic}
                isLoading={scoreLoading}
                onScore={handleScoreComment}
                agentMessage={showSampleData ? 'Keep up the excellent work!' : scoreMsg}
                errorMsg={scoreError}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileStats
                statsData={showSampleData ? SAMPLE_STATS : statsData}
                isLoading={statsLoading}
                onRefresh={handleRefreshStats}
                agentMessage={showSampleData ? 'You\'re making great progress!' : statsMsg}
                errorMsg={statsError}
                displayUsername={username}
              />
            )}

            {activeTab === 'leaderboard' && (
              <LeaderboardTips
                mode="leaderboard"
                leaderboardData={showSampleData ? SAMPLE_LEADERBOARD : leaderboardData}
                tipsData={null}
                isLoading={leaderboardLoading}
                onRefreshLeaderboard={handleRefreshLeaderboard}
                onRequestTips={() => {}}
                agentMessage={showSampleData ? 'You\'re climbing the ranks!' : leaderboardMsg}
                errorMsg={leaderboardError}
                currentUsername={username}
              />
            )}

            {activeTab === 'tips' && (
              <LeaderboardTips
                mode="tips"
                leaderboardData={[]}
                tipsData={showSampleData ? SAMPLE_TIPS : tipsData}
                isLoading={tipsLoading}
                onRefreshLeaderboard={() => {}}
                onRequestTips={handleRequestTips}
                agentMessage={showSampleData ? 'Focus on these areas and you\'ll level up fast!' : tipsMsg}
                errorMsg={tipsError}
                currentUsername={username}
              />
            )}
          </ScrollArea>
        </main>

        {/* ===== Agent Status Panel ===== */}
        <div className="max-w-6xl mx-auto px-4 pb-8">
          <Card className="bg-slate-800/40 border-slate-700/30">
            <CardContent className="py-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <FaInfoCircle className="text-slate-500 text-xs" />
                  <span className="text-xs text-slate-500">Powered by</span>
                  <Badge variant="outline" className="bg-slate-800/60 text-slate-400 border-slate-600 text-xs px-2 py-0">
                    TubeStreak Gamification Engine
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                  <span className="text-xs text-slate-500">
                    {activeAgentId ? 'Agent Active' : 'Ready'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ErrorBoundary>
  )
}

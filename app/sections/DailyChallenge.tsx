'use client'

import React from 'react'
import { FaGamepad, FaStar, FaClock, FaLightbulb, FaChevronDown, FaChevronUp } from 'react-icons/fa'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface ChallengeData {
  title?: string
  description?: string
  difficulty?: string
  bonus_xp?: string
  video_topic?: string
  time_limit?: string
  hints?: string
}

interface DailyChallengeProps {
  challengeData: ChallengeData | null
  videoTopic: string
  setVideoTopic: (val: string) => void
  isLoading: boolean
  onGenerate: () => void
  agentMessage: string
  errorMsg: string
}

function getDifficultyColor(difficulty: string): string {
  const d = (difficulty || '').toLowerCase()
  if (d === 'easy') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  if (d === 'medium') return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
  if (d === 'hard') return 'bg-red-500/20 text-red-400 border-red-500/30'
  return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
}

export default function DailyChallenge({
  challengeData,
  videoTopic,
  setVideoTopic,
  isLoading,
  onGenerate,
  agentMessage,
  errorMsg,
}: DailyChallengeProps) {
  const [hintsOpen, setHintsOpen] = React.useState(false)

  const hints = challengeData?.hints
    ? challengeData.hints.split(',').map((h: string) => h.trim()).filter(Boolean)
    : []

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-slate-100 flex items-center gap-2">
            <FaGamepad className="text-red-500" />
            Generate a Daily Challenge
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 mb-1 block">
              Video Topic or Title (optional)
            </label>
            <Input
              placeholder="e.g., React Tutorial, Cooking Show, Music Video..."
              value={videoTopic}
              onChange={(e) => setVideoTopic(e.target.value)}
              className="bg-slate-900/60 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:border-red-500 focus:ring-red-500/20"
            />
          </div>
          <Button
            onClick={onGenerate}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-semibold py-2 transition-all duration-300 shadow-lg shadow-red-500/20"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating Challenge...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FaGamepad />
                Generate Challenge
              </span>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Error Message */}
      {errorMsg && (
        <Card className="bg-red-900/30 border-red-500/40">
          <CardContent className="py-4">
            <p className="text-red-400 text-sm">{errorMsg}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading Skeleton */}
      {isLoading && !challengeData && (
        <Card className="bg-slate-800/60 border-slate-700/50">
          <CardContent className="py-6 space-y-4">
            <Skeleton className="h-6 w-3/4 bg-slate-700" />
            <Skeleton className="h-4 w-full bg-slate-700" />
            <Skeleton className="h-4 w-5/6 bg-slate-700" />
            <div className="flex gap-3 mt-4">
              <Skeleton className="h-8 w-20 bg-slate-700 rounded-full" />
              <Skeleton className="h-8 w-24 bg-slate-700 rounded-full" />
              <Skeleton className="h-8 w-20 bg-slate-700 rounded-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Challenge Display */}
      {challengeData && (
        <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm overflow-hidden">
          {/* Gradient Top Bar */}
          <div className="h-1.5 bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500" />
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <CardTitle className="text-xl text-slate-100 flex-1">
                {challengeData.title || 'Challenge'}
              </CardTitle>
              {challengeData.difficulty && (
                <Badge variant="outline" className={`${getDifficultyColor(challengeData.difficulty)} border text-xs font-semibold uppercase tracking-wider`}>
                  {challengeData.difficulty}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Description */}
            {challengeData.description && (
              <p className="text-slate-300 text-sm leading-relaxed">
                {challengeData.description}
              </p>
            )}

            {/* Meta Info Row */}
            <div className="flex flex-wrap gap-3">
              {challengeData.bonus_xp && (
                <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 rounded-full px-3 py-1.5">
                  <FaStar className="text-amber-400 text-xs" />
                  <span className="text-amber-300 text-sm font-semibold">
                    +{challengeData.bonus_xp} XP
                  </span>
                </div>
              )}
              {challengeData.time_limit && (
                <div className="flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/30 rounded-full px-3 py-1.5">
                  <FaClock className="text-blue-400 text-xs" />
                  <span className="text-blue-300 text-sm">
                    {challengeData.time_limit}
                  </span>
                </div>
              )}
              {challengeData.video_topic && (
                <div className="flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/30 rounded-full px-3 py-1.5">
                  <span className="text-purple-300 text-sm">
                    Topic: {challengeData.video_topic}
                  </span>
                </div>
              )}
            </div>

            {/* Hints Section */}
            {hints.length > 0 && (
              <div className="border border-slate-700/50 rounded-lg overflow-hidden">
                <button
                  onClick={() => setHintsOpen(!hintsOpen)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-slate-700/30 text-slate-300 text-sm hover:bg-slate-700/50 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <FaLightbulb className="text-yellow-400 text-xs" />
                    Hints ({hints.length})
                  </span>
                  {hintsOpen ? <FaChevronUp className="text-xs" /> : <FaChevronDown className="text-xs" />}
                </button>
                {hintsOpen && (
                  <div className="px-4 py-3 space-y-2 bg-slate-900/30">
                    {hints.map((hint: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 text-sm text-slate-400">
                        <span className="text-yellow-500 mt-0.5 text-xs">
                          <FaLightbulb />
                        </span>
                        <span>{hint}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Agent Message */}
            {agentMessage && (
              <div className="bg-slate-900/40 border border-slate-700/30 rounded-lg p-3">
                <p className="text-slate-400 text-sm italic">{agentMessage}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

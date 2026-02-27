'use client'

import React from 'react'
import { FaStar, FaMedal, FaBolt, FaArrowUp } from 'react-icons/fa'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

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

interface ScoreCommentProps {
  scoreData: ScoreData | null
  comment: string
  setComment: (val: string) => void
  scoreTopic: string
  setScoreTopic: (val: string) => void
  isLoading: boolean
  onScore: () => void
  agentMessage: string
  errorMsg: string
}

function ScoreBar({ label, value, maxVal, color }: { label: string; value: number; maxVal: number; color: string }) {
  const pct = Math.min(100, Math.max(0, (value / maxVal) * 100))
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-300 font-medium">{label}</span>
        <span className="text-sm text-slate-400 font-semibold">{value}/{maxVal}</span>
      </div>
      <div className="w-full h-3 bg-slate-700/50 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-slate-200">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-slate-200">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-slate-100">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{formatInlineText(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-slate-300">{formatInlineText(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-slate-300">{formatInlineText(line)}</p>
      })}
    </div>
  )
}

function formatInlineText(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-100">{part}</strong> : part
  )
}

export default function ScoreComment({
  scoreData,
  comment,
  setComment,
  scoreTopic,
  setScoreTopic,
  isLoading,
  onScore,
  agentMessage,
  errorMsg,
}: ScoreCommentProps) {
  const origScore = parseInt(scoreData?.originality || '0', 10) || 0
  const relScore = parseInt(scoreData?.relevance || '0', 10) || 0
  const engScore = parseInt(scoreData?.engagement_potential || '0', 10) || 0
  const creScore = parseInt(scoreData?.creativity || '0', 10) || 0
  const totalXp = scoreData?.total_xp || '0'
  const streakMult = scoreData?.streak_multiplier || '1'
  const finalXp = scoreData?.final_xp || '0'
  const badges = scoreData?.badges_earned
    ? scoreData.badges_earned.split(',').map((b: string) => b.trim()).filter(Boolean)
    : []

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-slate-100 flex items-center gap-2">
            <FaStar className="text-amber-400" />
            Score Your Comment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 mb-1 block">Your YouTube Comment</label>
            <Textarea
              placeholder="Paste or type your YouTube comment here..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="bg-slate-900/60 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:border-red-500 focus:ring-red-500/20 resize-none"
            />
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1 block">Video Topic (optional)</label>
            <Input
              placeholder="e.g., Python Tutorial, Gaming Review..."
              value={scoreTopic}
              onChange={(e) => setScoreTopic(e.target.value)}
              className="bg-slate-900/60 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:border-red-500 focus:ring-red-500/20"
            />
          </div>
          <Button
            onClick={onScore}
            disabled={isLoading || !comment.trim()}
            className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-semibold py-2 transition-all duration-300 shadow-lg shadow-amber-500/20"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Scoring...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FaStar />
                Score My Comment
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
      {isLoading && !scoreData && (
        <Card className="bg-slate-800/60 border-slate-700/50">
          <CardContent className="py-6 space-y-4">
            <Skeleton className="h-5 w-1/2 bg-slate-700" />
            <Skeleton className="h-3 w-full bg-slate-700" />
            <Skeleton className="h-3 w-full bg-slate-700" />
            <Skeleton className="h-3 w-full bg-slate-700" />
            <Skeleton className="h-3 w-full bg-slate-700" />
            <Skeleton className="h-10 w-32 bg-slate-700 rounded-lg mt-4" />
          </CardContent>
        </Card>
      )}

      {/* Score Results */}
      {scoreData && (
        <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-amber-500 via-red-500 to-purple-500" />
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-slate-100">Score Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Score Bars */}
            <div className="space-y-4">
              <ScoreBar label="Originality" value={origScore} maxVal={25} color="bg-gradient-to-r from-purple-500 to-purple-400" />
              <ScoreBar label="Relevance" value={relScore} maxVal={25} color="bg-gradient-to-r from-blue-500 to-blue-400" />
              <ScoreBar label="Engagement Potential" value={engScore} maxVal={25} color="bg-gradient-to-r from-emerald-500 to-emerald-400" />
              <ScoreBar label="Creativity" value={creScore} maxVal={25} color="bg-gradient-to-r from-amber-500 to-amber-400" />
            </div>

            {/* XP Section */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-center">
                <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">Base XP</div>
                <div className="text-2xl font-bold text-slate-100">{totalXp}</div>
              </div>
              <div className="bg-slate-900/50 border border-amber-500/30 rounded-xl p-4 text-center">
                <div className="text-amber-400 text-xs uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                  <FaBolt className="text-xs" /> Multiplier
                </div>
                <div className="text-2xl font-bold text-amber-400">{streakMult}x</div>
              </div>
              <div className="bg-gradient-to-br from-red-500/20 to-amber-500/20 border border-red-500/30 rounded-xl p-4 text-center">
                <div className="text-red-400 text-xs uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                  <FaArrowUp className="text-xs" /> Final XP
                </div>
                <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-amber-400">
                  {finalXp}
                </div>
              </div>
            </div>

            {/* Feedback */}
            {scoreData.feedback && (
              <div className="bg-slate-900/40 border border-slate-700/30 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-slate-300 mb-2">Feedback</h4>
                {renderMarkdown(scoreData.feedback)}
              </div>
            )}

            {/* Badges Earned */}
            {badges.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                  <FaMedal className="text-amber-400" /> Badges Earned
                </h4>
                <div className="flex flex-wrap gap-2">
                  {badges.map((badge: string, idx: number) => (
                    <Badge key={idx} className="bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 border border-amber-500/30 px-3 py-1">
                      <FaMedal className="mr-1 text-xs" /> {badge}
                    </Badge>
                  ))}
                </div>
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

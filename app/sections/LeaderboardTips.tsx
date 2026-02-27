'use client'

import React from 'react'
import { FaTrophy, FaLightbulb, FaMedal, FaExclamationTriangle, FaQuoteLeft, FaArrowRight, FaSync, FaFire, FaCrown } from 'react-icons/fa'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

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

interface LeaderboardTipsProps {
  mode: 'leaderboard' | 'tips'
  leaderboardData: LeaderboardEntry[]
  tipsData: TipsData | null
  isLoading: boolean
  onRefreshLeaderboard: () => void
  onRequestTips: () => void
  agentMessage: string
  errorMsg: string
  currentUsername: string
}

function getRankDecoration(rank: number) {
  if (rank === 1) return { color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30', icon: <FaCrown className="text-amber-400" /> }
  if (rank === 2) return { color: 'text-slate-300', bg: 'bg-slate-400/10 border-slate-400/30', icon: <FaMedal className="text-slate-300" /> }
  if (rank === 3) return { color: 'text-amber-600', bg: 'bg-amber-700/10 border-amber-700/30', icon: <FaMedal className="text-amber-600" /> }
  return { color: 'text-slate-400', bg: 'bg-slate-800/40 border-slate-700/30', icon: null }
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

export default function LeaderboardTips({
  mode,
  leaderboardData,
  tipsData,
  isLoading,
  onRefreshLeaderboard,
  onRequestTips,
  agentMessage,
  errorMsg,
  currentUsername,
}: LeaderboardTipsProps) {
  // Parse tips
  const weakAreas = tipsData?.weak_areas
    ? tipsData.weak_areas.split(',').map((a: string) => a.trim()).filter(Boolean)
    : []

  let tipsList: Array<{ area?: string; tip?: string }> = []
  if (tipsData?.tip_list) {
    try {
      const parsed = JSON.parse(tipsData.tip_list)
      if (Array.isArray(parsed)) {
        tipsList = parsed
      }
    } catch {
      // If it's not valid JSON, try comma-separated
      tipsList = tipsData.tip_list.split(',').map((t: string) => ({ tip: t.trim() })).filter((t: { tip: string }) => t.tip)
    }
  }

  if (mode === 'leaderboard') {
    return (
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button
            onClick={onRefreshLeaderboard}
            disabled={isLoading}
            variant="outline"
            className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-slate-100"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-slate-400/30 border-t-slate-300 rounded-full animate-spin" />
                Loading...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FaSync className="text-xs" />
                Refresh Leaderboard
              </span>
            )}
          </Button>
        </div>

        {errorMsg && (
          <Card className="bg-red-900/30 border-red-500/40">
            <CardContent className="py-4">
              <p className="text-red-400 text-sm">{errorMsg}</p>
            </CardContent>
          </Card>
        )}

        {isLoading && leaderboardData.length === 0 && (
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="py-6 space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <Skeleton key={n} className="h-14 w-full bg-slate-700 rounded-lg" />
              ))}
            </CardContent>
          </Card>
        )}

        {leaderboardData.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400" />
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-slate-100 flex items-center gap-2">
                <FaTrophy className="text-amber-400" />
                Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {leaderboardData.map((entry, idx) => {
                const rank = parseInt(String(entry?.rank || idx + 1), 10) || idx + 1
                const decoration = getRankDecoration(rank)
                const isCurrentUser = (entry?.username || '').toLowerCase() === (currentUsername || '').toLowerCase()

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${isCurrentUser ? 'bg-red-500/10 border-red-500/30' : decoration.bg}`}
                  >
                    {/* Rank */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${rank <= 3 ? decoration.color : 'text-slate-500'} bg-slate-900/50`}>
                      {decoration.icon || `#${rank}`}
                    </div>

                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold text-sm truncate ${isCurrentUser ? 'text-red-400' : 'text-slate-200'}`}>
                          {entry?.username || 'Unknown'}
                        </span>
                        {isCurrentUser && (
                          <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-[10px] px-1.5 py-0">YOU</Badge>
                        )}
                      </div>
                      <span className="text-xs text-slate-500">{entry?.level || 'Lurker'}</span>
                    </div>

                    {/* XP & Streak */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-bold text-slate-200">{entry?.xp || '0'} XP</div>
                      <div className="flex items-center gap-1 justify-end text-xs text-orange-400">
                        <FaFire className="text-[10px]" />
                        <span>{entry?.streak || '0'}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        )}

        {!isLoading && leaderboardData.length === 0 && !errorMsg && (
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="py-10 text-center">
              <FaTrophy className="text-4xl text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No leaderboard data yet.</p>
              <p className="text-slate-500 text-sm">Click refresh to load the leaderboard.</p>
            </CardContent>
          </Card>
        )}

        {agentMessage && (
          <Card className="bg-slate-900/40 border-slate-700/30">
            <CardContent className="py-3">
              <p className="text-slate-400 text-sm italic">{agentMessage}</p>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // Tips Mode
  return (
    <div className="space-y-6">
      <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-slate-100 flex items-center gap-2">
            <FaLightbulb className="text-yellow-400" />
            Tips & Strategy
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            onClick={onRequestTips}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-semibold py-2 transition-all duration-300 shadow-lg shadow-emerald-500/20"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Getting Tips...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FaLightbulb />
                Get Personalized Tips
              </span>
            )}
          </Button>
        </CardContent>
      </Card>

      {errorMsg && (
        <Card className="bg-red-900/30 border-red-500/40">
          <CardContent className="py-4">
            <p className="text-red-400 text-sm">{errorMsg}</p>
          </CardContent>
        </Card>
      )}

      {isLoading && !tipsData && (
        <Card className="bg-slate-800/60 border-slate-700/50">
          <CardContent className="py-6 space-y-3">
            <Skeleton className="h-6 w-1/2 bg-slate-700" />
            <Skeleton className="h-20 w-full bg-slate-700 rounded-lg" />
            <Skeleton className="h-20 w-full bg-slate-700 rounded-lg" />
          </CardContent>
        </Card>
      )}

      {tipsData && (
        <>
          {/* Weak Areas */}
          {weakAreas.length > 0 && (
            <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-slate-300 flex items-center gap-2">
                  <FaExclamationTriangle className="text-amber-400 text-xs" />
                  Areas to Improve
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {weakAreas.map((area: string, idx: number) => (
                    <Badge key={idx} variant="outline" className="bg-amber-500/10 text-amber-300 border-amber-500/30 px-3 py-1">
                      {area}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips List */}
          {tipsList.length > 0 && (
            <div className="space-y-3">
              {tipsList.map((tipObj, idx: number) => (
                <Card key={idx} className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm">
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <FaLightbulb className="text-emerald-400 text-xs" />
                      </div>
                      <div className="flex-1 min-w-0">
                        {tipObj?.area && (
                          <Badge variant="outline" className="bg-blue-500/10 text-blue-300 border-blue-500/30 text-xs mb-2">
                            {tipObj.area}
                          </Badge>
                        )}
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {tipObj?.tip || ''}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Motivation */}
          {tipsData.motivation && (
            <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 backdrop-blur-sm">
              <CardContent className="py-5">
                <div className="flex gap-3">
                  <FaQuoteLeft className="text-purple-400 text-lg flex-shrink-0 mt-1" />
                  <div className="text-slate-300 text-sm leading-relaxed italic">
                    {renderMarkdown(tipsData.motivation)}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Next Goal */}
          {tipsData.next_goal && (
            <Card className="bg-slate-800/60 border-emerald-500/30 backdrop-blur-sm">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                    <FaArrowRight className="text-emerald-400 text-xs" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-emerald-400 mb-1">Next Goal</h4>
                    <p className="text-sm text-slate-300">{tipsData.next_goal}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {agentMessage && (
            <Card className="bg-slate-900/40 border-slate-700/30">
              <CardContent className="py-3">
                <p className="text-slate-400 text-sm italic">{agentMessage}</p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {!isLoading && !tipsData && !errorMsg && (
        <Card className="bg-slate-800/60 border-slate-700/50">
          <CardContent className="py-10 text-center">
            <FaLightbulb className="text-4xl text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">Click above to get personalized tips based on your performance.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

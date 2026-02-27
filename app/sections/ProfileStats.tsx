'use client'

import React from 'react'
import { FaFire, FaUser, FaMedal, FaChartBar, FaCrown, FaComments, FaTrophy, FaSync } from 'react-icons/fa'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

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

interface ProfileStatsProps {
  statsData: StatsData | null
  isLoading: boolean
  onRefresh: () => void
  agentMessage: string
  errorMsg: string
  displayUsername: string
}

function getLevelColor(level: string): string {
  const l = (level || '').toLowerCase()
  if (l.includes('legend')) return 'from-amber-400 to-yellow-300'
  if (l.includes('influencer')) return 'from-purple-400 to-pink-400'
  if (l.includes('contributor')) return 'from-blue-400 to-cyan-400'
  if (l.includes('commenter')) return 'from-emerald-400 to-green-400'
  return 'from-slate-400 to-slate-300'
}

function getLevelIcon(level: string) {
  const l = (level || '').toLowerCase()
  if (l.includes('legend')) return <FaCrown className="text-amber-400" />
  if (l.includes('influencer')) return <FaTrophy className="text-purple-400" />
  if (l.includes('contributor')) return <FaChartBar className="text-blue-400" />
  if (l.includes('commenter')) return <FaComments className="text-emerald-400" />
  return <FaUser className="text-slate-400" />
}

export default function ProfileStats({
  statsData,
  isLoading,
  onRefresh,
  agentMessage,
  errorMsg,
  displayUsername,
}: ProfileStatsProps) {
  const currentXp = parseInt(statsData?.total_xp || '0', 10) || 0
  const nextLevelXp = parseInt(statsData?.next_level_xp || '1000', 10) || 1000
  const xpPct = Math.min(100, Math.max(0, (currentXp / nextLevelXp) * 100))

  const badges = statsData?.badges
    ? statsData.badges.split(',').map((b: string) => b.trim()).filter(Boolean)
    : []

  return (
    <div className="space-y-6">
      {/* Refresh Button */}
      <div className="flex justify-end">
        <Button
          onClick={onRefresh}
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
              Refresh Stats
            </span>
          )}
        </Button>
      </div>

      {/* Error */}
      {errorMsg && (
        <Card className="bg-red-900/30 border-red-500/40">
          <CardContent className="py-4">
            <p className="text-red-400 text-sm">{errorMsg}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {isLoading && !statsData && (
        <div className="space-y-4">
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="py-6 space-y-4">
              <Skeleton className="h-16 w-16 bg-slate-700 rounded-full mx-auto" />
              <Skeleton className="h-6 w-40 bg-slate-700 mx-auto" />
              <Skeleton className="h-4 w-full bg-slate-700" />
              <Skeleton className="h-4 w-3/4 bg-slate-700 mx-auto" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Profile Card */}
      {(statsData || !isLoading) && (
        <>
          <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500" />
            <CardContent className="pt-6 pb-6">
              <div className="text-center space-y-4">
                {/* Avatar / Level Icon */}
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-slate-600 text-3xl">
                  {getLevelIcon(statsData?.level || '')}
                </div>

                {/* Username */}
                <div>
                  <h2 className="text-2xl font-bold text-slate-100">
                    {statsData?.username || displayUsername || 'Player'}
                  </h2>
                  {statsData?.level && (
                    <span className={`text-sm font-semibold bg-gradient-to-r ${getLevelColor(statsData.level)} bg-clip-text text-transparent`}>
                      {statsData.level}
                    </span>
                  )}
                </div>

                {/* XP Progress Bar */}
                <div className="max-w-md mx-auto w-full px-4">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>{currentXp} XP</span>
                    <span>{nextLevelXp} XP</span>
                  </div>
                  <div className="w-full h-4 bg-slate-700/50 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-500 transition-all duration-700"
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {Math.max(0, nextLevelXp - currentXp)} XP to next level
                  </p>
                </div>

                {/* Streak Display */}
                <div className="flex items-center justify-center gap-6 pt-2">
                  <div className="text-center">
                    <div className="flex items-center gap-1 justify-center text-orange-400">
                      <FaFire className="text-lg" />
                      <span className="text-2xl font-bold">{statsData?.current_streak || '0'}</span>
                    </div>
                    <span className="text-xs text-slate-500 uppercase tracking-wider">Current Streak</span>
                  </div>
                  <div className="w-px h-10 bg-slate-700" />
                  <div className="text-center">
                    <div className="flex items-center gap-1 justify-center text-amber-400">
                      <FaTrophy className="text-sm" />
                      <span className="text-2xl font-bold">{statsData?.longest_streak || '0'}</span>
                    </div>
                    <span className="text-xs text-slate-500 uppercase tracking-wider">Best Streak</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="bg-slate-800/60 border-slate-700/50">
              <CardContent className="py-4 text-center">
                <FaComments className="text-blue-400 mx-auto mb-1" />
                <div className="text-xl font-bold text-slate-100">{statsData?.total_comments || '0'}</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider">Comments</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/60 border-slate-700/50">
              <CardContent className="py-4 text-center">
                <FaChartBar className="text-emerald-400 mx-auto mb-1" />
                <div className="text-xl font-bold text-slate-100">{statsData?.average_score || '0'}</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider">Avg Score</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/60 border-slate-700/50">
              <CardContent className="py-4 text-center">
                <FaCrown className="text-amber-400 mx-auto mb-1" />
                <div className="text-xl font-bold text-slate-100">#{statsData?.rank || '?'}</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider">Rank</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/60 border-slate-700/50">
              <CardContent className="py-4 text-center">
                <FaFire className="text-orange-400 mx-auto mb-1" />
                <div className="text-xl font-bold text-slate-100">{statsData?.total_xp || '0'}</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider">Total XP</div>
              </CardContent>
            </Card>
          </div>

          {/* Badges Collection */}
          <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-slate-100 flex items-center gap-2">
                <FaMedal className="text-amber-400" />
                Badge Collection
              </CardTitle>
            </CardHeader>
            <CardContent>
              {badges.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {badges.map((badge: string, idx: number) => (
                    <Badge key={idx} className="bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 border border-amber-500/30 px-3 py-1.5">
                      <FaMedal className="mr-1.5 text-xs" />
                      {badge}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-sm text-center py-4">
                  No badges earned yet. Start scoring comments to earn your first badge!
                </p>
              )}
            </CardContent>
          </Card>

          {/* Agent Message */}
          {agentMessage && (
            <Card className="bg-slate-900/40 border-slate-700/30">
              <CardContent className="py-3">
                <p className="text-slate-400 text-sm italic">{agentMessage}</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

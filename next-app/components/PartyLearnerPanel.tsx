'use client';

import React, { useMemo } from 'react';
import { ProcessedCharacter } from '../types/adventure';
import { Party, PartySettings } from '../types/party';
import {
  PartyRecommendation,
  analyzePartyDiversity,
  analyzePartyPatterns
} from '../utils/partyLearner';

interface PartyLearnerPanelProps {
  recommendation: PartyRecommendation | null;
  diversity: ReturnType<typeof analyzePartyDiversity> | null;
  patterns: ReturnType<typeof analyzePartyPatterns> | null;
  onApplyRecommendation: () => void;
  isLoading?: boolean;
}

export default function PartyLearnerPanel({
  recommendation,
  diversity,
  patterns,
  onApplyRecommendation,
  isLoading = false
}: PartyLearnerPanelProps) {
  if (!recommendation && !diversity && !patterns) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <p className="text-gray-500 text-sm">
          📚 3개 이상의 파티를 저장하면 학습 기반 추천을 받을 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 추천 섹션 */}
      {recommendation && recommendation.confidence > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-xl">✨</span>
                학습 기반 파티 추천
              </h3>
              <p className="text-sm text-gray-600 mt-2">{recommendation.reason}</p>

              {/* 추천 캐릭터들 */}
              <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-gray-700">추천 구성:</p>
                <div className="flex flex-wrap gap-2">
                  {recommendation.recommendedCharacters.map((char, idx) => (
                    <div
                      key={`${char.name}-${idx}`}
                      className="bg-white rounded px-3 py-1 text-sm border border-purple-200"
                    >
                      <span className="font-medium text-gray-800">{char.name}</span>
                      <span className="text-xs text-gray-500 ml-1">({char.job})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 신뢰도 표시 */}
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-gray-700">신뢰도</span>
                  <span className="text-xs text-gray-600">
                    {Math.round(recommendation.confidence * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${recommendation.confidence * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 적용 버튼 */}
            <button
              onClick={onApplyRecommendation}
              disabled={isLoading}
              className="ml-4 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap font-medium"
            >
              {isLoading ? '적용 중...' : '추천 적용'}
            </button>
          </div>
        </div>
      )}

      {/* 다양성 분석 섹션 */}
      {diversity && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4 border border-blue-200">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <span className="text-xl">📊</span>
            파티 구성 분석
          </h3>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <div className="bg-white rounded p-3 border border-blue-100">
              <p className="text-xs text-gray-600">고유 직업 조합</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">
                {diversity.uniqueJobCombos}
              </p>
            </div>

            <div className="bg-white rounded p-3 border border-green-100">
              <p className="text-xs text-gray-600">고유 패턴</p>
              <p className="text-2xl font-bold text-green-600 mt-1">
                {diversity.uniquePatterns}
              </p>
            </div>

            <div className="bg-white rounded p-3 border border-purple-100">
              <p className="text-xs text-gray-600">다양성 점수</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">
                {Math.round(diversity.diversityScore * 100)}%
              </p>
            </div>
          </div>

          {/* 가장 인기 있는 패턴 */}
          {diversity.mostCommonPattern && (
            <div className="mt-3 bg-white rounded p-3 border border-blue-100">
              <p className="text-xs font-semibold text-gray-700 mb-2">
                🏆 가장 인기 있는 패턴
              </p>
              <p className="text-sm text-gray-700">
                <span className="font-medium">버퍼:</span> {diversity.mostCommonPattern.bufferJob}
                {' • '}
                <span className="font-medium">딜러:</span>{' '}
                {diversity.mostCommonPattern.dealerJobs.join(', ')}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                사용 빈도: {(diversity.mostCommonPattern.frequency * 100).toFixed(1)}%
              </p>
            </div>
          )}
        </div>
      )}

      {/* 패턴 추천 섹션 */}
      {patterns && patterns.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-4 border border-amber-200">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <span className="text-xl">🎯</span>
            인기 있는 파티 패턴 Top 3
          </h3>

          <div className="space-y-2 mt-3">
            {patterns.slice(0, 3).map((pattern, idx) => (
              <div
                key={idx}
                className="bg-white rounded p-3 border border-amber-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      #{idx + 1} 버퍼: {pattern.bufferJob}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      딜러: {pattern.dealerJobs.join(', ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-amber-600">
                      {Math.round(pattern.frequency * 100)}%
                    </p>
                    <p className="text-xs text-gray-500">
                      {pattern.count}회 사용
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

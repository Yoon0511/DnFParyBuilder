'use client';

import React, { useState } from 'react';
import { ProcessedCharacter, AdventureData } from '../types/adventure';

interface AdventureDashboardProps {
  adventureName: string;
  adventureData: AdventureData;
  onDelete?: () => void;
}

export default function AdventureDashboard({ adventureName, adventureData, onDelete }: AdventureDashboardProps) {
  const { characters, lastUpdated } = adventureData;
  const [isExpanded, setIsExpanded] = useState(false);
  
  // 통계 계산
  const stats = {
    total: characters.length,
    dealers: characters.filter(char => !char.isBuffer).length,
    buffers: characters.filter(char => char.isBuffer).length,
    avgFame: characters.length > 0 ? Math.round(characters.reduce((sum, char) => sum + char.fame, 0) / characters.length) : 0,
    topFame: characters.length > 0 ? Math.max(...characters.map(char => char.fame)) : 0,
  };

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ko-KR');
  };

  // 값 포맷팅
  const formatValue = (value: number, isBuffer: boolean) => {
    if (isBuffer) {
      return value.toLocaleString();
    } else {
      // 억 단위로 표시
      const eok = Math.floor(value / 100000000);
      const man = Math.floor((value % 100000000) / 10000);
      return `${eok}억${man > 0 ? ` ${man}만` : ''}`;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      {/* 모험단 헤더 */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{adventureName}</h2>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              {isExpanded ? '캐릭터 목록 숨기기' : '캐릭터 목록 보기'}
            </button>
          </div>
          <p className="text-sm text-gray-500">마지막 업데이트: {formatDate(lastUpdated)}</p>
        </div>
        {onDelete && (
          <button
            onClick={onDelete}
            className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
          >
            삭제
          </button>
        )}
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-xs text-blue-500">전체 캐릭터</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">{stats.dealers}</div>
          <div className="text-xs text-green-500">딜러</div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-purple-600">{stats.buffers}</div>
          <div className="text-xs text-purple-500">버퍼</div>
        </div>
        <div className="bg-yellow-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-yellow-600">{stats.avgFame.toLocaleString()}</div>
          <div className="text-xs text-yellow-500">평균 명성</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-red-600">{stats.topFame.toLocaleString()}</div>
          <div className="text-xs text-red-500">최고 명성</div>
        </div>
      </div>

      {/* 캐릭터 목록 (토글) */}
      {isExpanded && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">캐릭터 목록</h3>
          
          {characters.map((character, index) => (
            <div
              key={`${character.name}-${index}`}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {/* 캐릭터 기본 정보 */}
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div>
                    <div className="font-semibold text-gray-800">{character.name}</div>
                    <div className="text-sm text-gray-600">{character.job}</div>
                  </div>
                  <div className={`px-2 py-1 text-xs rounded-full font-semibold ${
                    character.isBuffer 
                      ? 'bg-purple-100 text-purple-700' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {character.isBuffer ? '버퍼' : '딜러'}
                  </div>
                </div>
              </div>

              {/* 캐릭터 스탯 */}
              <div className="flex items-center gap-6 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-gray-700">{character.fame.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">명성</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-700">
                    {formatValue(character.value, character.isBuffer)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {character.isBuffer ? '버프력' : '데미지'}
                  </div>
                </div>
                {character.server && (
                  <div className="text-center">
                    <div className="font-semibold text-gray-700">{character.server}</div>
                    <div className="text-xs text-gray-500">서버</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 캐릭터가 없을 때 */}
      {isExpanded && characters.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-lg mb-2">📭</div>
          <div>캐릭터 데이터가 없습니다</div>
        </div>
      )}
    </div>
  );
}

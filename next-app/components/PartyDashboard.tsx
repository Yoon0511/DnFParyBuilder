'use client';

import React, { useState } from 'react';
import { Party, PartySettings } from '../types/party';
import PartySlot from './PartySlot';

interface PartyDashboardProps {
  party: Party;
  onAutoFill: () => void;
  onAutoFillAdvanced?: () => void;
  onDelete: () => void;
  onUpdateSlot: (slotId: string, character: any) => void;
  onRemoveCharacter: (slotId: string) => void;
  isSelected?: boolean;
  onSelect?: () => void;
  onAutoFillWithLearning?: () => void;
}

export default function PartyDashboard({ 
  party, 
  onAutoFill, 
  onAutoFillAdvanced,
  onDelete, 
  onUpdateSlot, 
  onRemoveCharacter,
  isSelected = false,
  onSelect,
  onAutoFillWithLearning
}: PartyDashboardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // 값 포맷팅
  const formatValue = (value: number) => {
    return value.toLocaleString();
  };

  // 딜량 달성률 계산
  const achievementRate = party.settings.targetDps > 0 
    ? Math.round((party.currentDps / party.settings.targetDps) * 100)
    : 0;

  // 슬롯 드롭 핸들러
  const handleSlotDrop = (slotId: string, character: any) => {
    onUpdateSlot(slotId, character);
  };

  // 슬롯 제거 핸들러
  const handleSlotRemove = (slotId: string) => {
    onRemoveCharacter(slotId);
  };

  return (
    <div className={`
      bg-white rounded-lg shadow-lg p-6 mb-6 transition-all
      ${isSelected ? 'ring-2 ring-blue-500' : ''}
    `}>
      {/* 파티 헤더 */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 
              className="text-2xl font-bold text-gray-800 cursor-pointer hover:text-blue-600"
              onClick={onSelect}
            >
              {party.name}
            </h2>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              {isExpanded ? '접기' : '펼치기'}
            </button>
          </div>
          <div className="text-sm text-gray-500 mt-1">
            생성: {new Date(party.createdAt).toLocaleString('ko-KR')}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onAutoFill}
            className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            title="기본 자동 구성"
          >
            🔧 자동 구성
          </button>
          {onAutoFillAdvanced && (
            <button
              onClick={onAutoFillAdvanced}
              className="px-3 py-1 text-sm bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
              title="게임 데이터 학습 기반 자동 구성"
            >
              🎮 게임 데이터
            </button>
          )}
          {onAutoFillWithLearning && (
            <button
              onClick={onAutoFillWithLearning}
              className="px-3 py-1 text-sm bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded hover:from-purple-600 hover:to-blue-600 transition-colors"
              title="저장된 파티 패턴 학습을 기반으로 구성"
            >
              📚 학습 기반
            </button>
          )}
          <button
            onClick={onDelete}
            className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
          >
            삭제
          </button>
        </div>
      </div>

      {/* 파티 설정 정보 */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-500">최소 명성</div>
            <div className="font-semibold">{party.settings.minFame.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-gray-500">목표 딜량</div>
            <div className="font-semibold">{formatValue(party.settings.targetDps)}</div>
          </div>
          <div>
            <div className="text-gray-500">현재 딜량</div>
            <div className="font-semibold text-blue-600">{formatValue(party.currentDps)}</div>
          </div>
          <div>
            <div className="text-gray-500">달성률</div>
            <div className="font-semibold">
              <span className={achievementRate >= 100 ? 'text-green-600' : achievementRate >= 80 ? 'text-yellow-600' : 'text-red-600'}>
                {achievementRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 파티 슬롯 */}
      {isExpanded && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">파티 구성</h3>
          
          {/* 딜량 프로그레스 바 */}
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all ${
                achievementRate >= 100 ? 'bg-green-500' : achievementRate >= 80 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(achievementRate, 100)}%` }}
            />
          </div>

          {/* 슬롯 그리드 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {party.slots.map(slot => (
              <PartySlot
                key={slot.id}
                slot={slot}
                onDrop={(character) => handleSlotDrop(slot.id, character)}
                onRemove={() => handleSlotRemove(slot.id)}
                isHighlighted={isSelected}
              />
            ))}
          </div>

          {/* 파티 통계 */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-sm text-blue-800">
              <div className="font-semibold mb-2">파티 통계</div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                <div>• 점유 슬롯: {party.slots.filter(s => !s.isEmpty).length}/4</div>
                <div>• 버퍼: {party.slots.filter(s => s.type === 'buffer' && !s.isEmpty).length}/1</div>
                <div>• 딜러: {party.slots.filter(s => s.type === 'dealer' && !s.isEmpty).length}/3</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

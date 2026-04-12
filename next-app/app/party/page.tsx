'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { useDundamStore } from '../../hooks/useDundamStore';
import { usePartyManager } from '../../hooks/usePartyManager';
import { PartySettings, PartyCompositionResult } from '../../types/party';
import { ProcessedCharacter } from '../../types/adventure';

// 컴포넌트 임포트
import PartyBuilder from '../../components/PartyBuilder';
import CharacterPool from '../../components/CharacterPool';
import PartyDashboard from '../../components/PartyDashboard';
import PartyLearnerPanel from '../../components/PartyLearnerPanel';

export default function PartyPage() {
  const { allCharacters, adventureStore } = useDundamStore();
  const {
    parties,
    selectedParty,
    selectedPartyId,
    addParty,
    deleteParty,
    autoFillParty,
    autoFillPartyAdvanced,
    handleCharacterDrop,
    removeCharacterFromSlot,
    setSelectedPartyId,
    getPartyStats,
    getAvailableCharacters,
    getLearnedRecommendation,
    getPartyDiversity,
    getPartyPatterns,
    autoFillPartyWithLearning
  } = usePartyManager(allCharacters);

  const [autoFillResult, setAutoFillResult] = useState<PartyCompositionResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isApplyingLearned, setIsApplyingLearned] = useState(false);

  // 사용된 캐릭터 집합
  const usedCharacters = new Set<string>();
  parties.forEach(party => {
    party.slots.forEach(slot => {
      if (slot.character && !slot.isEmpty) {
        usedCharacters.add(`${slot.character.name}-${slot.character.job}`);
      }
    });
  });

  // 파티 추가 핸들러
  const handleAddParty = useCallback((settings: PartySettings) => {
    addParty(settings);
  }, [addParty]);

  // 파티 자동 구성 핸들러
  const handleAutoFill = useCallback(async (partyId: string) => {
    const result = autoFillParty(partyId);
    setAutoFillResult(result);
    setShowResult(true);

    // 3초 후 결과 메시지 숨김
    setTimeout(() => setShowResult(false), 3000);
  }, [autoFillParty]);

  // 학습 기반 자동 파티 구성 핸들러
  const handleAutoFillWithLearning = useCallback(async (partyId: string) => {
    setIsApplyingLearned(true);
    try {
      const result = autoFillPartyWithLearning(partyId);
      setAutoFillResult(result);
      setShowResult(true);
      setTimeout(() => setShowResult(false), 3000);
    } finally {
      setIsApplyingLearned(false);
    }
  }, [autoFillPartyWithLearning]);

  // 게임 데이터 기반 자동 파티 구성 핸들러
  const handleAutoFillAdvanced = useCallback(async (partyId: string) => {
    const result = autoFillPartyAdvanced(partyId);
    setAutoFillResult(result);
    setShowResult(true);
    setTimeout(() => setShowResult(false), 3000);
  }, [autoFillPartyAdvanced]);

  // 슬롯 업데이트 핸들러
  const handleUpdateSlot = useCallback((partyId: string, slotId: string, character: ProcessedCharacter) => {
    handleCharacterDrop(character, partyId, slotId);
  }, [handleCharacterDrop]);

  // 슬롯에서 캐릭터 제거 핸들러
  const handleRemoveFromSlot = useCallback((partyId: string, slotId: string) => {
    removeCharacterFromSlot(partyId, slotId);
  }, [removeCharacterFromSlot]);

  // 파티 선택 핸들러
  const handleSelectParty = useCallback((partyId: string) => {
    setSelectedPartyId(partyId);
  }, [setSelectedPartyId]);

  // 통계
  const stats = getPartyStats();
  const availableCharacters = getAvailableCharacters();

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* 네비게이션 바 */}
        <nav className="mb-6">
          <div className="flex justify-center space-x-4">
            <Link 
              href="/"
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              🏠 홈
            </Link>
            <Link 
              href="/adventure"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              📥 모험단 관리
            </Link>
            <Link 
              href="/party"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              👥 파티 빌더
            </Link>
            <Link 
              href="/parties"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              📋 파티 목록
            </Link>
          </div>
        </nav>

        {/* 헤더 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">던담 파티 빌더</h1>
          <p className="text-gray-600">최적의 4인 파티를 자동으로 구성하고 직접 조정하세요</p>
        </div>

        {/* 알림 메시지 */}
        {showResult && autoFillResult && (
          <div className={`mb-6 p-4 rounded-lg ${
            autoFillResult.success 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              <span className="text-2xl mr-3">
                {autoFillResult.success ? '✅' : '❌'}
              </span>
              <div>
                <div className="font-semibold">{autoFillResult.message}</div>
                {autoFillResult.success && autoFillResult.combinations > 0 && (
                  <div className="text-sm mt-1">
                    {autoFillResult.combinations.toLocaleString()}개 조합 중 최적의 조합 선택
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 전체 통계 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📊 전체 통계</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.totalParties}</div>
              <div className="text-sm text-blue-500">전체 파티</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.validParties}</div>
              <div className="text-sm text-green-500">완성된 파티</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{allCharacters.length}</div>
              <div className="text-sm text-purple-500">전체 캐릭터</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{availableCharacters.length}</div>
              <div className="text-sm text-yellow-500">사용 가능</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-gray-600">
                {(stats.totalDps / 100000000).toFixed(0)}억
              </div>
              <div className="text-sm text-gray-500">전체 딜량</div>
            </div>
          </div>
        </div>

        {/* 학습 기반 추천 섹션 */}
        {selectedParty && (
          <div className="mb-8">
            <PartyLearnerPanel
              recommendation={getLearnedRecommendation(selectedParty.settings)}
              diversity={getPartyDiversity()}
              patterns={getPartyPatterns()}
              onApplyRecommendation={() => handleAutoFillWithLearning(selectedParty.id)}
              isLoading={isApplyingLearned}
            />
          </div>
        )}

        {/* 메인 컨텐츠 */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* 좌측: 캐릭터 풀 */}
          <div className="lg:col-span-1">
            <CharacterPool
              characters={allCharacters}
              usedCharacters={usedCharacters}
              onCharacterSelect={(character) => {
                // 드래그 시작 시 처리 (필요시 구현)
              }}
              minFame={selectedParty?.settings.minFame || 0}
            />
          </div>

          {/* 우측: 파티 대시보드 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 파티 생성기 */}
            <PartyBuilder
              onAddParty={handleAddParty}
              allCharacters={allCharacters}
            />

            {/* 파티 목록 */}
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">파티 목록</h2>
                <div className="text-sm text-gray-500">
                  {stats.validParties}/{stats.totalParties} 완성
                </div>
              </div>

              {parties.length === 0 ? (
                <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                  <div className="text-6xl mb-4">👥</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">생성된 파티가 없습니다</h3>
                  <p className="text-gray-500 mb-4">위에서 새 파티를 생성해보세요</p>
                  <div className="text-sm text-gray-400">
                      딜러 2명 + 버퍼 1명 + 공석 1명의 4인 파티를 자동 구성합니다
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {parties.map(party => (
                    <PartyDashboard
                      key={party.id}
                      party={party}
                      onAutoFill={() => handleAutoFill(party.id)}
                      onAutoFillAdvanced={() => handleAutoFillAdvanced(party.id)}
                      onAutoFillWithLearning={() => handleAutoFillWithLearning(party.id)}
                      onDelete={() => deleteParty(party.id)}
                      onUpdateSlot={(slotId, character) => handleUpdateSlot(party.id, slotId, character)}
                      onRemoveCharacter={(slotId) => handleRemoveFromSlot(party.id, slotId)}
                      isSelected={party.id === selectedPartyId}
                      onSelect={() => handleSelectParty(party.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 사용 가이드 */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📖 사용 가이드</h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">자동 파티 구성</h4>
              <ol className="list-decimal list-inside space-y-1">
                <li>파티 이름, 최소 명성, 목표 딜량 설정</li>
                <li>'자동 구성' 버튼 클릭</li>
                <li>최적의 3인 딜러 조합 + 1인 버퍼 자동 선택</li>
                <li>목표 딜량에 가장 가까운 조합 제안</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">수동 조정</h4>
              <ol className="list-decimal list-inside space-y-1">
                <li>캐릭터 풀에서 원하는 캐릭터 드래그</li>
                <li>파티 슬롯에 드롭하여 배치</li>
                <li>슬롯의 × 버튼으로 캐릭터 제거</li>
                <li>딜러/버퍼 타입에 맞게 자동 검증</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

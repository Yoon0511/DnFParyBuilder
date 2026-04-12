'use client';

import { useState, useCallback, useEffect } from 'react';
import { ProcessedCharacter } from '../types/adventure';
import { Party, PartySettings, PartyCompositionResult, DragItem } from '../types/party';
import { autoComposeParty, updatePartySlot, validatePartyComposition } from '../utils/partyOptimizer';
import { autoComposePartyAdvanced } from '../utils/partyOptimizer';
import {
  recommendPartyComposition,
  analyzePartyPatterns,
  findSimilarParties,
  analyzePartyDiversity,
  PartyRecommendation
} from '../utils/partyLearner';

const PARTIES_STORAGE_KEY = 'dnf-parties';

export function usePartyManager(allCharacters: ProcessedCharacter[]) {
  // localStorage에서 파티 데이터 로드
  const loadPartiesFromStorage = useCallback(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(PARTIES_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('파티 데이터 로드 실패:', error);
      return [];
    }
  }, []);

  // localStorage에 파티 데이터 저장
  const savePartiesToStorage = useCallback((parties: Party[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(PARTIES_STORAGE_KEY, JSON.stringify(parties));
    } catch (error) {
      console.error('파티 데이터 저장 실패:', error);
    }
  }, []);

  const [parties, setParties] = useState<Party[]>(loadPartiesFromStorage);
  const [selectedPartyId, setSelectedPartyId] = useState<string | null>(null);

  // 파티 데이터가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    savePartiesToStorage(parties);
  }, [parties, savePartiesToStorage]);

  // 파티 추가
  const addParty = useCallback((settings: PartySettings) => {
    const partyId = `party-${Date.now()}`;
    const newParty: Party = {
      id: partyId,
      name: settings.name,
      settings,
      slots: [
        { id: `${partyId}-buffer`, character: null, type: 'buffer', isEmpty: true },
        { id: `${partyId}-dealer-1`, character: null, type: 'dealer', isEmpty: true },
        { id: `${partyId}-dealer-2`, character: null, type: 'dealer', isEmpty: true },
        { id: `${partyId}-dealer-3`, character: null, type: 'dealer', isEmpty: true }
      ],
      currentDps: 0,
      createdAt: new Date().toISOString()
    };

    setParties(prev => [...prev, newParty]);
    setSelectedPartyId(partyId);
    return newParty;
  }, []);

  // 파티 삭제
  const deleteParty = useCallback((partyId: string) => {
    setParties(prev => prev.filter(party => party.id !== partyId));
    if (selectedPartyId === partyId) {
      setSelectedPartyId(null);
    }
  }, [selectedPartyId]);

  // 자동 파티 구성
  const autoFillParty = useCallback((partyId: string): PartyCompositionResult => {
    const party = parties.find(p => p.id === partyId);
    if (!party) {
      return {
        success: false,
        party: null,
        message: '파티를 찾을 수 없습니다.',
        combinations: 0
      };
    }

    const result = autoComposeParty(allCharacters, party.settings, partyId);
    
    if (result.success && result.party) {
      setParties(prev => prev.map(p => 
        p.id === partyId ? result.party! : p
      ));
    }

    return result;
  }, [parties, allCharacters]);

  // 고급 자동 파티 구성 (게임 데이터 학습 기반)
  const autoFillPartyAdvanced = useCallback((partyId: string): PartyCompositionResult => {
    const party = parties.find(p => p.id === partyId);
    if (!party) {
      return {
        success: false,
        party: null,
        message: '파티를 찾을 수 없습니다.',
        combinations: 0
      };
    }

    const result = autoComposePartyAdvanced(allCharacters, party.settings, partyId);
    
    if (result.success && result.party) {
      setParties(prev => prev.map(p => 
        p.id === partyId ? result.party! : p
      ));
    }

    return result;
  }, [parties, allCharacters]);

  // 캐릭터 드래그 앤 드랍 처리
  const handleCharacterDrop = useCallback((
    character: ProcessedCharacter,
    targetPartyId: string,
    targetSlotId: string
  ) => {
    setParties(prev => prev.map(party => {
      if (party.id === targetPartyId) {
        return updatePartySlot(party, targetSlotId, character);
      }
      return party;
    }));
  }, []);

  // 슬롯에서 캐릭터 제거
  const removeCharacterFromSlot = useCallback((partyId: string, slotId: string) => {
    setParties(prev => prev.map(party => {
      if (party.id === partyId) {
        return updatePartySlot(party, slotId, null);
      }
      return party;
    }));
  }, []);

  // 파티 유효성 검증
  const validateParty = useCallback((partyId: string) => {
    const party = parties.find(p => p.id === partyId);
    if (!party) return { isValid: false, errors: ['파티를 찾을 수 없습니다.'] };
    
    return validatePartyComposition(party);
  }, [parties]);

  // 선택된 파티
  const selectedParty = parties.find(party => party.id === selectedPartyId) || null;

  // 파티 통계
  const getPartyStats = useCallback(() => {
    return {
      totalParties: parties.length,
      validParties: parties.filter(party => validatePartyComposition(party).isValid).length,
      totalDps: parties.reduce((sum, party) => sum + party.currentDps, 0),
      averageDps: parties.length > 0 ? parties.reduce((sum, party) => sum + party.currentDps, 0) / parties.length : 0
    };
  }, [parties]);

  // 캐릭터 사용 가능 여부 확인
  const getAvailableCharacters = useCallback(() => {
    const usedCharacters = new Set<string>();
    
    parties.forEach(party => {
      party.slots.forEach(slot => {
        if (slot.character && !slot.isEmpty) {
          usedCharacters.add(`${slot.character.name}-${slot.character.job}`);
        }
      });
    });

    return allCharacters.filter(character => 
      !usedCharacters.has(`${character.name}-${character.job}`)
    );
  }, [parties, allCharacters]);

  // 학습 기능: 파티 패턴에 기반해 새 파티 추천
  const getLearnedRecommendation = useCallback((settings: PartySettings): PartyRecommendation | null => {
    return recommendPartyComposition(allCharacters, settings, parties);
  }, [parties, allCharacters]);

  // 학습 기능: 비슷한 파티 찾기
  const getLearnedSimilarParties = useCallback((partyId: string) => {
    const targetParty = parties.find(p => p.id === partyId);
    if (!targetParty) return [];
    return findSimilarParties(targetParty, parties);
  }, [parties]);

  // 학습 기능: 현재 파티 구성의 다양성 분석
  const getPartyDiversity = useCallback(() => {
    return analyzePartyDiversity(parties);
  }, [parties]);

  // 학습 기능: 현재까지의 파티 패턴 분석
  const getPartyPatterns = useCallback(() => {
    return analyzePartyPatterns(parties);
  }, [parties]);

  // 학습 기반 자동 파티 구성 (사람의 패턴을 따라)
  const autoFillPartyWithLearning = useCallback((partyId: string): PartyCompositionResult => {
    const party = parties.find(p => p.id === partyId);
    if (!party) {
      return {
        success: false,
        party: null,
        message: '파티를 찾을 수 없습니다.',
        combinations: 0
      };
    }

    // 충분한 학습 데이터가 있는지 확인
    if (parties.length < 3) {
      // 데이터 부족 시 기존 자동 구성 사용
      return autoFillParty(partyId);
    }

    // 학습된 추천 가져오기
    const recommendation = getLearnedRecommendation(party.settings);
    
    if (!recommendation) {
      // 추천 실패 시 기존 자동 구성 사용
      return autoFillParty(partyId);
    }

    // 추천된 캐릭터들로 파티 업데이트
    let updatedParty = party;
    const recommendedChars = recommendation.recommendedCharacters;

    updatedParty.slots.forEach((slot, index) => {
      if (slot.type === 'buffer') {
        // 첫 번째 캐릭터는 버퍼
        if (recommendedChars[0]) {
          updatedParty = updatePartySlot(updatedParty, slot.id, recommendedChars[0]);
        }
      } else if (slot.type === 'dealer') {
        // 나머지는 딜러
        const dealerIndex = recommendedChars.findIndex((c, i) => i > 0 && i === index);
        if (dealerIndex >= 0 && dealerIndex < recommendedChars.length) {
          updatedParty = updatePartySlot(updatedParty, slot.id, recommendedChars[dealerIndex]);
        }
      }
    });

    setParties(prev => prev.map(p => (p.id === partyId ? updatedParty : p)));

    return {
      success: true,
      party: updatedParty,
      message: `학습된 패턴 기반 추천: ${recommendation.reason}`,
      combinations: 0,
      bestCombination: {
        dealers: recommendedChars.filter((_, i) => i > 0),
        buffer: recommendedChars[0]!,
        totalDps: updatedParty.currentDps,
        difference: Math.abs(updatedParty.currentDps - party.settings.targetDps)
      }
    };
  }, [parties, autoFillParty, getLearnedRecommendation]);

  return {
    // 상태
    parties,
    selectedParty,
    selectedPartyId,
    
    // 액션
    addParty,
    deleteParty,
    autoFillParty,
    autoFillPartyAdvanced,
    handleCharacterDrop,
    removeCharacterFromSlot,
    setSelectedPartyId,
    
    // 유틸리티
    validateParty,
    getPartyStats,
    getAvailableCharacters,
    
    // 학습 기능
    getLearnedRecommendation,
    getLearnedSimilarParties,
    getPartyDiversity,
    getPartyPatterns,
    autoFillPartyWithLearning
  };
}

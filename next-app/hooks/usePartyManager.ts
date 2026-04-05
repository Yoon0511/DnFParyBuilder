'use client';

import { useState, useCallback } from 'react';
import { ProcessedCharacter } from '../types/adventure';
import { Party, PartySettings, PartyCompositionResult, DragItem } from '../types/party';
import { autoComposeParty, updatePartySlot, validatePartyComposition } from '../utils/partyOptimizer';

export function usePartyManager(allCharacters: ProcessedCharacter[]) {
  const [parties, setParties] = useState<Party[]>([]);
  const [selectedPartyId, setSelectedPartyId] = useState<string | null>(null);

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

  return {
    // 상태
    parties,
    selectedParty,
    selectedPartyId,
    
    // 액션
    addParty,
    deleteParty,
    autoFillParty,
    handleCharacterDrop,
    removeCharacterFromSlot,
    setSelectedPartyId,
    
    // 유틸리티
    validateParty,
    getPartyStats,
    getAvailableCharacters
  };
}

import { ProcessedCharacter } from '../types/adventure';
import { Party, PartySettings, PartyCompositionResult, PartySlot } from '../types/party';

/**
 * 캐릭터 필터링 - 최소 명성 기준
 */
export function filterCharacters(
  characters: ProcessedCharacter[], 
  minFame: number
): { dealers: ProcessedCharacter[], buffers: ProcessedCharacter[] } {
  const filtered = characters.filter(char => char.fame >= minFame);
  
  return {
    dealers: filtered.filter(char => !char.isBuffer),
    buffers: filtered.filter(char => char.isBuffer)
  };
}

/**
 * 최적의 3인 딜러 조합 찾기 (목표 딜량에 가장 가까운)
 */
export function findBestDealerCombination(
  dealers: ProcessedCharacter[], 
  targetDps: number
): { bestCombination: ProcessedCharacter[], totalDps: number, difference: number } {
  if (dealers.length < 3) {
    return { 
      bestCombination: [], 
      totalDps: 0, 
      difference: targetDps 
    };
  }

  let bestCombination: ProcessedCharacter[] = [];
  let bestDifference = Infinity;
  let bestTotalDps = 0;

  // 모든 3인 조합 계산 (조합 알고리즘)
  for (let i = 0; i < dealers.length - 2; i++) {
    for (let j = i + 1; j < dealers.length - 1; j++) {
      for (let k = j + 1; k < dealers.length; k++) {
        const combination = [dealers[i], dealers[j], dealers[k]];
        const totalDps = combination.reduce((sum, dealer) => sum + dealer.value, 0);
        const difference = Math.abs(totalDps - targetDps);

        if (difference < bestDifference || 
            (difference === bestDifference && totalDps > bestTotalDps)) {
          bestDifference = difference;
          bestCombination = combination;
          bestTotalDps = totalDps;
        }
      }
    }
  }

  return {
    bestCombination,
    totalDps: bestTotalDps,
    difference: bestDifference
  };
}

/**
 * 최적의 버퍼 선택 (가장 높은 버프력)
 */
export function selectBestBuffer(buffers: ProcessedCharacter[]): ProcessedCharacter | null {
  if (buffers.length === 0) return null;
  
  return buffers.reduce((best, buffer) => 
    buffer.value > best.value ? buffer : best
  );
}

/**
 * 자동 파티 구성
 */
export function autoComposeParty(
  characters: ProcessedCharacter[],
  settings: PartySettings,
  partyId: string
): PartyCompositionResult {
  const { dealers, buffers } = filterCharacters(characters, settings.minFame);

  // 최소 요구사항 검증
  if (dealers.length < 3) {
    return {
      success: false,
      party: null,
      message: `딜러가 부족합니다. 필요: 3명, 가용: ${dealers.length}명`,
      combinations: 0
    };
  }

  if (buffers.length === 0) {
    return {
      success: false,
      party: null,
      message: '버퍼가 부족합니다. 최소 1명의 버퍼가 필요합니다.',
      combinations: 0
    };
  }

  // 최적 조합 찾기
  const { bestCombination, totalDps, difference } = findBestDealerCombination(dealers, settings.targetDps);
  const bestBuffer = selectBestBuffer(buffers);

  if (bestCombination.length === 0 || !bestBuffer) {
    return {
      success: false,
      party: null,
      message: '유효한 파티 조합을 찾을 수 없습니다.',
      combinations: 0
    };
  }

  // 파티 슬롯 생성
  const slots: PartySlot[] = [
    {
      id: `${partyId}-buffer`,
      character: bestBuffer,
      type: 'buffer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-1`,
      character: bestCombination[0],
      type: 'dealer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-2`,
      character: bestCombination[1],
      type: 'dealer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-3`,
      character: bestCombination[2],
      type: 'dealer',
      isEmpty: false
    }
  ];

  // 파티 객체 생성
  const party: Party = {
    id: partyId,
    name: settings.name,
    settings,
    slots,
    currentDps: totalDps,
    createdAt: new Date().toISOString()
  };

  return {
    success: true,
    party,
    message: `최적의 파티가 구성되었습니다. 현재 딜량: ${totalDps.toLocaleString()} (목표: ${settings.targetDps.toLocaleString()}, 차이: ${difference.toLocaleString()})`,
    combinations: Math.floor(dealers.length * (dealers.length - 1) * (dealers.length - 2) / 6),
    bestCombination: {
      dealers: bestCombination,
      buffer: bestBuffer,
      totalDps,
      difference
    }
  };
}

/**
 * 파티 딜량 계산
 */
export function calculatePartyDps(slots: PartySlot[]): number {
  return slots
    .filter(slot => !slot.isEmpty && slot.character)
    .reduce((total, slot) => total + (slot.character?.value || 0), 0);
}

/**
 * 파티 슬롯에 캐릭터 배치/제거
 */
export function updatePartySlot(
  party: Party,
  slotId: string,
  character: ProcessedCharacter | null
): Party {
  const updatedSlots = party.slots.map(slot => {
    if (slot.id === slotId) {
      return {
        ...slot,
        character,
        isEmpty: !character
      };
    }
    return slot;
  });

  return {
    ...party,
    slots: updatedSlots,
    currentDps: calculatePartyDps(updatedSlots)
  };
}

/**
 * 유효한 파티 구성 검증
 */
export function validatePartyComposition(party: Party): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const bufferSlots = party.slots.filter(slot => slot.type === 'buffer');
  const dealerSlots = party.slots.filter(slot => slot.type === 'dealer');
  const occupiedSlots = party.slots.filter(slot => !slot.isEmpty);

  // 버퍼 슬롯 검증
  const bufferSlot = bufferSlots[0];
  if (!bufferSlot.character || bufferSlot.isEmpty) {
    errors.push('버퍼 슬롯에 캐릭터가 필요합니다.');
  } else if (!bufferSlot.character.isBuffer) {
    errors.push('버퍼 슬롯에는 버퍼 캐릭터만 배치할 수 있습니다.');
  }

  // 딜러 슬롯 검증
  const emptyDealerSlots = dealerSlots.filter(slot => slot.isEmpty);
  if (emptyDealerSlots.length > 0) {
    errors.push(`${emptyDealerSlots.length}개의 딜러 슬롯이 비어있습니다.`);
  }

  dealerSlots.forEach(slot => {
    if (slot.character && !slot.isEmpty && slot.character.isBuffer) {
      errors.push('딜러 슬롯에는 딜러 캐릭터만 배치할 수 있습니다.');
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
}

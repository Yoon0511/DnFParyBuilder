import { ProcessedCharacter } from '../types/adventure';
import { Party, PartySettings, PartyCompositionResult, PartySlot } from '../types/party';
import {
  isBufferJob,
  getRecommendedTier,
  recommendBufferJob,
  recommendDealerJobs,
  calculateComboScore,
  selectOptimalBuffer,
  findOptimalDealerCombination,
  calculatePartyReliability,
  getTargetDpsForFameRange
} from './partyRulesLearned';

/**
 * 모험단별로 캐릭터 그룹화
 */
export function groupCharactersByAdventure(characters: ProcessedCharacter[]): Map<string, ProcessedCharacter[]> {
  const adventureMap = new Map<string, ProcessedCharacter[]>();
  
  characters.forEach(char => {
    const adventureName = char.adventureName || '기타';
    if (!adventureMap.has(adventureName)) {
      adventureMap.set(adventureName, []);
    }
    adventureMap.get(adventureName)!.push(char);
  });
  
  return adventureMap;
}

/**
 * 각 모험단에서 가장 좋은 캐릭터 1명 선택
 */
export function selectBestCharacterPerAdventure(
  characters: ProcessedCharacter[], 
  minFame: number,
  isBuffer: boolean
): ProcessedCharacter[] {
  const adventureMap = groupCharactersByAdventure(characters);
  const selectedCharacters: ProcessedCharacter[] = [];
  
  adventureMap.forEach((adventureChars) => {
    // 해당 모험단의 캐릭터들 중 조건에 맞는 것들만 필터링
    const filteredChars = adventureChars.filter(char => 
      char.fame > minFame && char.isBuffer === isBuffer
    );
    
    if (filteredChars.length > 0) {
      // 가장 좋은 캐릭터 선택 (value 기준 내림차순)
      const bestChar = filteredChars.reduce((best, current) => 
        current.value > best.value ? current : best
      );
      selectedCharacters.push(bestChar);
    }
  });
  
  return selectedCharacters;
}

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
 * 최적의 딜러 조합 찾기 (가장 강한 + 가장 약한 조합 우선, 목표 딜량 충족)
 */
export function findBestDealerCombination(
  dealers: ProcessedCharacter[], 
  targetDps: number,
  combinationSize = 2
): { bestCombination: ProcessedCharacter[], totalDps: number, difference: number } {
  if (dealers.length < combinationSize) {
    return {
      bestCombination: [],
      totalDps: 0,
      difference: targetDps
    };
  }

  // 딜러를 value 내림차순으로 정렬
  const sortedDealers = [...dealers].sort((a, b) => b.value - a.value);
  
  // 가장 강한 캐릭터와 가장 약한 캐릭터 조합 시도
  const strongest = sortedDealers[0];
  const weakest = sortedDealers[sortedDealers.length - 1];
  
  if (strongest.value + weakest.value >= targetDps) {
    const totalDps = strongest.value + weakest.value;
    return {
      bestCombination: [strongest, weakest],
      totalDps,
      difference: Math.abs(totalDps - targetDps)
    };
  }

  // 강한 + 약한 조합이 목표를 충족하지 않으면 기존 로직으로 목표에 가까운 조합 찾기
  let bestCombination: ProcessedCharacter[] = [];
  let bestDifference = Infinity;
  let bestTotalDps = 0;
  const current: ProcessedCharacter[] = [];

  const combine = (start: number) => {
    if (current.length === combinationSize) {
      const totalDps = current.reduce((sum, dealer) => sum + dealer.value, 0);
      const difference = Math.abs(totalDps - targetDps);

      if (difference < bestDifference ||
          (difference === bestDifference && totalDps > bestTotalDps)) {
        bestDifference = difference;
        bestCombination = [...current];
        bestTotalDps = totalDps;
      }
      return;
    }

    for (let i = start; i < dealers.length; i++) {
      current.push(dealers[i]);
      combine(i + 1);
      current.pop();
    }
  };

  combine(0);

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
 * 자동 파티 구성 (입력한 명성보다 높은 캐릭터 중 딜이 가장 높은 + 가장 낮은 딜러 조합)
 */
export function autoComposeParty(
  characters: ProcessedCharacter[],
  settings: PartySettings,
  partyId: string
): PartyCompositionResult {
  // 입력한 명성보다 높은 캐릭터만 필터링
  const filteredCharacters = characters.filter(char => char.fame > settings.minFame);
  
  // 딜러와 버퍼 분리 및 정렬 (value 내림차순)
  const dealers = filteredCharacters.filter(char => !char.isBuffer).sort((a, b) => b.value - a.value);
  const buffers = filteredCharacters.filter(char => char.isBuffer).sort((a, b) => b.value - a.value);

  if (buffers.length === 0) {
    return {
      success: false,
      party: null,
      message: '버퍼가 없습니다. 버퍼 1명이 반드시 필요합니다.',
      combinations: 0
    };
  }

  if (dealers.length < 2) {
    return {
      success: false,
      party: null,
      message: `딜러가 부족합니다. 최소 2명의 딜러가 필요합니다. 가용: ${dealers.length}명`,
      combinations: 0
    };
  }

  // 가장 강한 딜러와 가장 약한 딜러 선택
  const strongestDealer = dealers[0];
  const weakestDealer = dealers[dealers.length - 1];
  const totalDps = strongestDealer.value + weakestDealer.value;

  // 목표 딜량 충족 확인
  if (totalDps < settings.targetDps) {
    return {
      success: false,
      party: null,
      message: `가장 강한 딜러(${strongestDealer.name}: ${(strongestDealer.value / 100000000).toFixed(0)}억)와 가장 약한 딜러(${weakestDealer.name}: ${(weakestDealer.value / 100000000).toFixed(0)}억)의 합계 ${(totalDps / 100000000).toFixed(0)}억이 목표 딜량 ${(settings.targetDps / 100000000).toFixed(0)}억을 충족하지 않습니다.`,
      combinations: 0
    };
  }

  // 가장 좋은 버퍼 선택
  const bestBuffer = buffers[0];

  const slots: PartySlot[] = [
    {
      id: `${partyId}-buffer`,
      character: bestBuffer,
      type: 'buffer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-1`,
      character: strongestDealer,
      type: 'dealer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-2`,
      character: weakestDealer,
      type: 'dealer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-3`,
      character: null,
      type: 'dealer',
      isEmpty: true
    }
  ];

  const party: Party = {
    id: partyId,
    name: `${settings.name} (자동 구성)`,
    settings,
    slots,
    currentDps: totalDps,
    createdAt: new Date().toISOString()
  };

  return {
    success: true,
    party,
    message: `파티가 성공적으로 구성되었습니다. 가장 강한 딜러 + 가장 약한 딜러 + 버퍼 + 공석 1명으로 구성되었습니다.`,
    combinations: 1
  };
}

/**
 * 파티 딜량 계산
 */
export function calculatePartyDps(slots: PartySlot[]): number {
  return slots
    .filter(slot => !slot.isEmpty && slot.character && slot.type === 'dealer')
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
  const usedCharacters = new Set<string>();

  const bufferSlot = party.slots.find(slot => slot.type === 'buffer');
  const dealerSlots = party.slots.filter(slot => slot.type === 'dealer');
  const activeDealerSlots = dealerSlots.filter(slot => !slot.isEmpty && slot.character);

  if (!bufferSlot || !bufferSlot.character || bufferSlot.isEmpty) {
    errors.push('버퍼 슬롯에 버퍼 캐릭터가 필요합니다.');
  } else if (!bufferSlot.character.isBuffer) {
    errors.push('버퍼 슬롯에는 버퍼 캐릭터만 배치할 수 있습니다.');
  }

  if (activeDealerSlots.length !== 2) {
    errors.push('딜러 슬롯에는 정확히 2명의 딜러가 필요합니다.');
  }

  activeDealerSlots.forEach(slot => {
    if (slot.character && slot.character.isBuffer) {
      errors.push(`${slot.character.name}은(는) 딜러 슬롯에 배치할 수 없습니다.`);
    }
    if (slot.character) {
      const charKey = `${slot.character.name}-${slot.character.job}`;
      if (usedCharacters.has(charKey)) {
        errors.push(`${slot.character.name} 캐릭터가 중복 배치되었습니다.`);
      } else {
        usedCharacters.add(charKey);
      }
    }
  });

  if (bufferSlot && bufferSlot.character && !bufferSlot.isEmpty) {
    const charKey = `${bufferSlot.character.name}-${bufferSlot.character.job}`;
    if (usedCharacters.has(charKey)) {
      errors.push(`${bufferSlot.character.name} 캐릭터가 중복 배치되었습니다.`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * 고급 자동 파티 구성 - 실제 게임 데이터 학습 기반
 * CSV 파일로부터 학습된 규칙 적용
 */
export function autoComposePartyAdvanced(
  characters: ProcessedCharacter[],
  settings: PartySettings,
  partyId: string
): PartyCompositionResult {
  // 최소 명성 이상의 캐릭터만 필터링
  const filteredCharacters = characters.filter(char => char.fame >= settings.minFame);

  if (filteredCharacters.length < 4) {
    return {
      success: false,
      party: null,
      message: `조건을 만족하는 캐릭터가 부족합니다 (필요: 4명 이상, 가용: ${filteredCharacters.length}명)`,
      combinations: 0
    };
  }

  // 버퍼와 딜러 분리
  const buffers = filteredCharacters.filter(char => char.isBuffer);
  const dealers = filteredCharacters.filter(char => !char.isBuffer);

  // 각 직업별 최고 캐릭터 분류
  const buffersByJob = new Map<string, ProcessedCharacter>();
  const dealersByJob = new Map<string, ProcessedCharacter>();

  buffers.forEach(char => {
    if (!buffersByJob.has(char.job) || char.value > buffersByJob.get(char.job)!.value) {
      buffersByJob.set(char.job, char);
    }
  });

  dealers.forEach(char => {
    if (!dealersByJob.has(char.job) || char.value > dealersByJob.get(char.job)!.value) {
      dealersByJob.set(char.job, char);
    }
  });

  if (buffers.length === 0 || dealers.length < 2) {
    return {
      success: false,
      party: null,
      message: `버퍼(${buffers.length}명) 또는 딜러(${dealers.length}명)가 부족합니다.`,
      combinations: 0
    };
  }

  // 명성대별 추천 버프 직업 찾기
  const recommendedBufferJob = recommendBufferJob(settings.minFame);
  let selectedBuffer: ProcessedCharacter | null = null;

  // 추천 직업의 버퍼가 있으면 선택
  const recommendedJobBuffers = buffers.filter(b => b.job.includes(recommendedBufferJob));
  if (recommendedJobBuffers.length > 0) {
    selectedBuffer = recommendedJobBuffers.reduce((best, current) =>
      current.value > best.value ? current : best
    );
  } else {
    // 없으면 가장 좋은 버퍼 선택
    selectedBuffer = buffers.reduce((best, current) =>
      current.value > best.value ? current : best
    );
  }

  // 명성대별 추천 딜러 직업 찾기
  const recommendedDealerJobs = recommendDealerJobs(settings.minFame);
  const dealersToUse = dealers.sort((a, b) => b.value - a.value);

  // 추천 직업의 딜러들을 우선으로 선택
  const preferredDealers: ProcessedCharacter[] = [];
  const otherDealers: ProcessedCharacter[] = [];

  dealersToUse.forEach(dealer => {
    if (recommendedDealerJobs.some(job => dealer.job.includes(job))) {
      preferredDealers.push(dealer);
    } else {
      otherDealers.push(dealer);
    }
  });

  // 3명의 딜러 선택 (추천 직업 우선)
  const selectedDealers = [
    ...(preferredDealers.length >= 3
      ? preferredDealers.slice(0, 3)
      : [...preferredDealers, ...otherDealers].slice(0, 3)
    )
  ];

  if (selectedDealers.length < 2) {
    return {
      success: false,
      party: null,
      message: '충분한 딜러를 선택할 수 없습니다.',
      combinations: 0
    };
  }

  // 총 딜량 계산
  const totalDps = selectedDealers.reduce((sum, dealer) => sum + dealer.value, 0);

  // 파티 신뢰도 계산
  const reliability = calculatePartyReliability(
    selectedBuffer.job,
    selectedDealers.map(d => d.job),
    settings.minFame,
    totalDps,
    settings.targetDps
  );

  // 파티 슬롯 생성
  const slots: PartySlot[] = [
    {
      id: `${partyId}-buffer`,
      character: selectedBuffer,
      type: 'buffer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-1`,
      character: selectedDealers[0],
      type: 'dealer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-2`,
      character: selectedDealers[1],
      type: 'dealer',
      isEmpty: false
    },
    {
      id: `${partyId}-dealer-3`,
      character: selectedDealers[2] || null,
      type: 'dealer',
      isEmpty: !selectedDealers[2]
    }
  ];

  const party: Party = {
    id: partyId,
    name: settings.name,
    settings,
    slots,
    currentDps: totalDps,
    createdAt: new Date().toISOString()
  };

  const recommendedTargetDps = getTargetDpsForFameRange(settings.minFame);
  const isMeetingTarget = totalDps >= settings.targetDps;

  return {
    success: isMeetingTarget,
    party,
    message: isMeetingTarget
      ? `✨ 최적 파티 구성 완료!\n${selectedBuffer.job} 버퍼 + ${selectedDealers.map(d => d.job).join(', ')}\n신뢰도: ${reliability}%`
      : `📊 파티 구성 완료\n버퍼: ${selectedBuffer.name}(${selectedBuffer.job})\n딜러: ${selectedDealers.map(d => `${d.name}(${d.job})`).join(', ')}\n현재: ${(totalDps / 100000000).toFixed(0)}억 / 목표: ${(settings.targetDps / 100000000).toFixed(0)}억`,
    combinations: 1,
    bestCombination: {
      dealers: selectedDealers,
      buffer: selectedBuffer,
      totalDps,
      difference: Math.abs(totalDps - settings.targetDps)
    }
  };
}

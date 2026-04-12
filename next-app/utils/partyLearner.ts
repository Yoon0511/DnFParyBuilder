import { ProcessedCharacter } from '../types/adventure';
import { Party, PartySettings } from '../types/party';

/**
 * 파티 구성 패턴 분석 및 학습 엔진
 * 사용자가 만든 파티들을 분석해 패턴을 찾고 새로운 파티를 추천합니다.
 */

// 직업 조합 패턴
export interface JobComboPattern {
  jobs: string[];
  count: number;
  frequency: number;
  avgRole: 'buffer' | 'dealer';
  examples: string[]; // 예시 캐릭터명들
}

// 파티 구성 패턴
export interface PartyPattern {
  bufferJob: string;
  dealerJobs: string[];
  frequency: number;
  avgTotalValue: number;
  count: number;
}

// 명성대별 파티 전략
export interface FameRangeStrategy {
  minFame: number;
  maxFame: number;
  commonPatterns: PartyPattern[];
  avgTargetDps: number;
  recommendedSettings: Partial<PartySettings>;
}

// 파티 추천 결과
export interface PartyRecommendation {
  recommendedCharacters: ProcessedCharacter[];
  pattern: PartyPattern;
  confidence: number; // 0~1
  reason: string;
}

/**
 * 저장된 파티들에서 직업 조합 패턴 추출
 */
export function analyzeJobCombinations(savedParties: Party[], allCharacters: ProcessedCharacter[]): JobComboPattern[] {
  const comboMap = new Map<string, { count: number; characters: Set<string> }>();

  savedParties.forEach(party => {
    const filledSlots = party.slots.filter(slot => slot.character);
    if (filledSlots.length < 2) return; // 최소 2명 이상 필요

    const jobs = filledSlots.map(slot => slot.character!.job).sort().join('-');
    const existing = comboMap.get(jobs) || { count: 0, characters: new Set() };

    existing.count += 1;
    filledSlots.forEach(slot => {
      existing.characters.add(slot.character!.name);
    });

    comboMap.set(jobs, existing);
  });

  const totalParties = savedParties.length || 1;

  return Array.from(comboMap.entries())
    .map(([jobs, data]) => ({
      jobs: jobs.split('-'),
      count: data.count,
      frequency: data.count / totalParties,
      avgRole: 'dealer' as const,
      examples: Array.from(data.characters).slice(0, 3)
    }))
    .sort((a, b) => b.frequency - a.frequency);
}

/**
 * 파티 구성 패턴 분석 (버퍼 + 딜러 조합)
 */
export function analyzePartyPatterns(savedParties: Party[]): PartyPattern[] {
  const patternMap = new Map<string, { count: number; totalValue: number }>();

  savedParties.forEach(party => {
    const bufferSlot = party.slots.find(s => s.type === 'buffer' && s.character);
    const dealerSlots = party.slots.filter(s => s.type === 'dealer' && s.character);

    if (!bufferSlot?.character || dealerSlots.length === 0) return;

    const bufferJob = bufferSlot.character.job;
    const dealerJobs = dealerSlots
      .map(s => s.character!.job)
      .sort()
      .join('-');

    const key = `${bufferJob}|${dealerJobs}`;
    const existing = patternMap.get(key) || { count: 0, totalValue: 0 };

    existing.count += 1;
    existing.totalValue += party.currentDps;

    patternMap.set(key, existing);
  });

  return Array.from(patternMap.entries())
    .map(([key, data]) => {
      const [bufferJob, dealerJobs] = key.split('|');
      return {
        bufferJob,
        dealerJobs: dealerJobs.split('-'),
        frequency: data.count / (savedParties.length || 1),
        avgTotalValue: data.totalValue / data.count,
        count: data.count
      };
    })
    .sort((a, b) => b.frequency - a.frequency);
}

/**
 * 명성대별 파티 전략 제시
 */
export function getFameRangeStrategies(savedParties: Party[]): FameRangeStrategy[] {
  const fameRanges = [
    { min: 0, max: 50000 },
    { min: 50000, max: 100000 },
    { min: 100000, max: 150000 },
    { min: 150000, max: 200000 },
    { min: 200000, max: Infinity }
  ];

  return fameRanges.map(range => {
    const partiesInRange = savedParties.filter(
      p => p.settings.minFame >= range.min && p.settings.minFame <= range.max
    );

    const patterns = analyzePartyPatterns(partiesInRange).slice(0, 3);
    const avgDps = partiesInRange.length > 0
      ? partiesInRange.reduce((sum, p) => sum + p.currentDps, 0) / partiesInRange.length
      : 0;

    return {
      minFame: range.min,
      maxFame: range.max === Infinity ? 999999 : range.max,
      commonPatterns: patterns,
      avgTargetDps: avgDps,
      recommendedSettings: {
        minFame: range.min + (range.max - range.min) * 0.5
      }
    };
  });
}

/**
 * 현재 설정에 맞는 파티 추천
 */
export function recommendPartyComposition(
  characters: ProcessedCharacter[],
  settings: PartySettings,
  savedParties: Party[]
): PartyRecommendation | null {
  if (savedParties.length === 0) return null;

  // 현재 명성 범위에 맞는 전략 찾기
  const strategies = getFameRangeStrategies(savedParties);
  const relevantStrategy = strategies.find(
    s => settings.minFame >= s.minFame && settings.minFame <= s.maxFame
  );

  if (!relevantStrategy || relevantStrategy.commonPatterns.length === 0) {
    return null;
  }

  // 가장 인기 있는 패턴 선택
  const topPattern = relevantStrategy.commonPatterns[0];

  // 패턴에 맞는 캐릭터 찾기
  const bufferCandidates = characters.filter(
    c => c.isBuffer && c.job === topPattern.bufferJob && c.fame >= settings.minFame
  );

  if (bufferCandidates.length === 0) return null;

  const buffer = bufferCandidates.reduce((best, current) =>
    current.value > best.value ? current : best
  );

  // 딜러 직업별로 최고 캐릭터 찾기
  const dealers = topPattern.dealerJobs
    .map(dealerJob => {
      const dealerCandidates = characters.filter(
        c =>
          !c.isBuffer &&
          c.job === dealerJob &&
          c.fame >= settings.minFame
      );

      if (dealerCandidates.length === 0) return null;

      return dealerCandidates.reduce((best, current) =>
        current.value > best.value ? current : best
      );
    })
    .filter((d): d is ProcessedCharacter => d !== null)
    .slice(0, 3);

  if (dealers.length === 0) return null;

  const totalValue = buffer.value + dealers.reduce((sum, d) => sum + d.value, 0);
  const confidence =
    topPattern.frequency *
    Math.min(1, dealers.length / topPattern.dealerJobs.length) *
    Math.min(1, totalValue / (settings.targetDps || 1));

  return {
    recommendedCharacters: [buffer, ...dealers],
    pattern: topPattern,
    confidence: Math.min(1, confidence),
    reason: `가장 인기 있는 조합 (${(topPattern.frequency * 100).toFixed(1)}% 사용 빈도)`
  };
}

/**
 * 사용자가 만든 파티와 유사한 파티들 찾기
 */
export function findSimilarParties(
  targetParty: Party,
  savedParties: Party[]
): Array<{ party: Party; similarity: number }> {
  if (savedParties.length === 0) return [];

  const targetJobs = targetParty.slots
    .filter(s => s.character)
    .map(s => s.character!.job)
    .sort();

  return savedParties
    .map(party => {
      const partyJobs = party.slots
        .filter(s => s.character)
        .map(s => s.character!.job)
        .sort();

      // 직업 조합이 얼마나 유사한지 계산 (Jaccard similarity)
      const intersection = targetJobs.filter(job => partyJobs.includes(job));
      const union = new Set([...targetJobs, ...partyJobs]).size;
      const jobSimilarity = union > 0 ? intersection.length / union : 0;

      // 딜량 유사도
      const dpsDifference = Math.abs(
        targetParty.currentDps - party.currentDps
      );
      const avgDps = (targetParty.currentDps + party.currentDps) / 2;
      const dpsSimilarity =
        avgDps > 0 ? 1 - Math.min(1, dpsDifference / avgDps) : 0;

      const similarity = jobSimilarity * 0.6 + dpsSimilarity * 0.4;

      return { party, similarity };
    })
    .filter(({ similarity }) => similarity > 0.3)
    .sort((a, b) => b.similarity - a.similarity);
}

/**
 * 파티 구성 다양성 분석 (얼마나 다양한 구성들이 저장되었는가)
 */
export function analyzePartyDiversity(savedParties: Party[]): {
  uniqueJobCombos: number;
  uniquePatterns: number;
  mostCommonPattern: PartyPattern | null;
  diversityScore: number; // 0~1, 1에 가까울수록 다양함
} {
  const patterns = analyzePartyPatterns(savedParties);
  const combos = analyzeJobCombinations(savedParties, []);

  const totalCombos = combos.length;
  const maxPossibleCombos = savedParties.length;

  const diversityScore =
    maxPossibleCombos > 0
      ? Math.min(1, totalCombos / maxPossibleCombos)
      : 0;

  return {
    uniqueJobCombos: combos.length,
    uniquePatterns: patterns.length,
    mostCommonPattern: patterns[0] || null,
    diversityScore
  };
}

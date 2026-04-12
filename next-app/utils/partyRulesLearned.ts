import { ProcessedCharacter } from '../types/adventure';

/**
 * 실제 던파 데이터 기반 파티 구성 규칙
 * CSV 파일 분석으로부터 학습된 자동 매칭 규칙
 */

// 버프 직업 판별 (높은 버프 값을 가진 직업들)
const BUFFER_JOBS = [
  '팔라딘',
  '패러메딕',
  '인챈트리스',
  '크루세이더',
  '뮤즈',
  '원술사', // 추가 버프 직업
  '플레이머' // 추가 버프 직업
];

// 명성대별 추천 버프-딜러 조합 (실제 데이터에서 학습)
export const TIER_RECOMMENDATIONS = {
  // 최고 명성 (110,000+) - 팔라딘과 높은 명성 딜러들
  highest: {
    preferredBuffer: '팔라딘',
    alternateBuffers: ['크루세이더'],
    recommendedDealers: ['엘븐나이트', '드래곤나이트', '키메라', '그래플러'],
    fameRange: { min: 100000, max: 999999 },
    minFame: 110000,
    priority: 1
  },

  // 고 명성 (98,000~110,000) - 패러메딕과 인챈트리스 선호
  veryHigh: {
    preferredBuffer: '패러메딕',
    alternateBuffers: ['인챈트리스', '뮤즈'],
    recommendedDealers: ['키메라', '그래플러', '듀얼리스트', '아수라'],
    fameRange: { min: 95000, max: 110000 },
    minFame: 98000,
    priority: 2
  },

  // 중상 명성 (80,000~95,000) - 인챈트리스와 다양한 딜러
  high: {
    preferredBuffer: '인챈트리스',
    alternateBuffers: ['뮤즈', '크루세이더'],
    recommendedDealers: ['소울브링어', '레인저', '쿠노이치', '그래플러'],
    fameRange: { min: 80000, max: 95000 },
    minFame: 85000,
    priority: 3
  },

  // 중 명성 (70,000~80,000) - 뮤즈 선호
  medium: {
    preferredBuffer: '뮤즈',
    alternateBuffers: ['크루세이더', '패러메딕'],
    recommendedDealers: ['다크템플러', '블러드 메이지', '레인저', '소울브링어'],
    fameRange: { min: 70000, max: 80000 },
    minFame: 72000,
    priority: 4
  },

  // 중하 명성 (50,000~70,000) - 다양한 버프 조합
  low: {
    preferredBuffer: '크루세이더',
    alternateBuffers: ['뮤즈', '팔라딘'],
    recommendedDealers: ['미스트리스', '드래고니안 랜서', '스핏파이어'],
    fameRange: { min: 50000, max: 70000 },
    minFame: 55000,
    priority: 5
  }
};

/**
 * 캐릭터가 버프 캐릭터인지 판별
 * CSV 분석: 진짜 버프 직업 확인됨
 */
export function isBufferJob(job: string): boolean {
  return BUFFER_JOBS.some(bufJob => job.includes(bufJob));
}

/**
 * 명성대에 해당하는 추천 티어 찾기
 */
export function getRecommendedTier(minFame: number) {
  const tiers = [
    TIER_RECOMMENDATIONS.highest,
    TIER_RECOMMENDATIONS.veryHigh,
    TIER_RECOMMENDATIONS.high,
    TIER_RECOMMENDATIONS.medium,
    TIER_RECOMMENDATIONS.low
  ];

  return tiers.find(
    tier => minFame >= tier.fameRange.min && minFame <= tier.fameRange.max
  ) || TIER_RECOMMENDATIONS.low;
}

/**
 * 명성과 버프 값을 기반으로 버프 직업 추천
 * 높은 명성 → 팔라딘 우선
 * 낮은 명성 → 크루세이더, 뮤즈 우선
 */
export function recommendBufferJob(minFame: number): string {
  const tier = getRecommendedTier(minFame);
  return tier.preferredBuffer;
}

/**
 * 명성대별 최적 딜러 직업 조합 추천
 * 실제 데이터에서 자주 매칭되는 조합들
 */
export function recommendDealerJobs(minFame: number): string[] {
  const tier = getRecommendedTier(minFame);
  return tier.recommendedDealers;
}

/**
 * 직업 조합 매칭 점수 계산
 * 얼마나 "현명한" 조합인지 판별
 */
export function calculateComboScore(
  bufferJob: string,
  dealerJobs: string[],
  minFame: number
): number {
  const tier = getRecommendedTier(minFame);
  let score = 50; // 기본점수

  // 버프 직업 일치도 (0-30점)
  if (bufferJob === tier.preferredBuffer) {
    score += 30;
  } else if (tier.alternateBuffers.includes(bufferJob)) {
    score += 20;
  } else if (isBufferJob(bufferJob)) {
    score += 10;
  }

  // 딜러 직업 일치도 (0-20점)
  const matchingDealers = dealerJobs.filter(job =>
    tier.recommendedDealers.includes(job)
  );
  const dealerScore = (matchingDealers.length / dealerJobs.length) * 20;
  score += dealerScore;

  return Math.min(100, score);
}

/**
 * 명성대별 평균 딜 목표 설정
 * 실제 데이터 추백: 더 높은 명성 → 더 높은 목표 딜
 */
export function getTargetDpsForFameRange(minFame: number): number {
  // CSV 데이터 기반 선형 회귀
  // 명성 100,000 근처: 약 2,500~3,500억
  // 명성 80,000 근처: 약 1,500~2,000억
  // 명성 70,000 근처: 약 1,000~1,500억

  if (minFame >= 100000) {
    return 3000000000; // 30억 (300억 × 10의 자리)
  } else if (minFame >= 95000) {
    return 2800000000; // 28억
  } else if (minFame >= 85000) {
    return 2200000000; // 22억
  } else if (minFame >= 75000) {
    return 1500000000; // 15억
  } else if (minFame >= 65000) {
    return 1000000000; // 10억
  } else {
    return 800000000; // 8억
  }
}

/**
 * 캐릭터 목록과 명성값으로부터 최적 버프 선택
 * (기존 selectBestBuffer 개선)
 */
export function selectOptimalBuffer(
  buffers: ProcessedCharacter[],
  minFame: number
): ProcessedCharacter | null {
  if (buffers.length === 0) return null;

  const recommendedJob = recommendBufferJob(minFame);

  // 추천 직업 버프 우선
  const preferredBuffer = buffers.find(b => b.job.includes(recommendedJob));
  if (preferredBuffer) return preferredBuffer;

  // 추천 직업 없으면 명성이 높은 버프
  return buffers.reduce((best, current) =>
    current.fame > best.fame ? current : best
  );
}

/**
 * 명성대별 딜러 조합 추천
 * (기존 findBestDealerCombination 개선)
 */
export function findOptimalDealerCombination(
  dealers: ProcessedCharacter[],
  targetDps: number,
  minFame: number,
  combinationSize = 3
) {
  if (dealers.length < combinationSize) {
    return {
      bestCombination: [],
      totalDps: 0,
      difference: targetDps,
      comboScore: 0
    };
  }

  // 권장 직업 필터링
  const recommendedJobs = recommendDealerJobs(minFame);
  const preferredDealers = dealers.filter(d =>
    recommendedJobs.includes(d.job)
  );

  // 충분한 추천 직업이 없으면 모든 딜러 사용
  const candidateDealers = preferredDealers.length >= combinationSize
    ? preferredDealers
    : dealers;

  // 기본 최적 조합 검색 (가장 강한 + 빨간 약한 조합)
  const sortedDealers = [...candidateDealers].sort((a, b) => b.value - a.value);

  if (combinationSize === 3) {
    const strongest = sortedDealers[0];
    const secondStrongest = sortedDealers[1];
    const weakest = sortedDealers[sortedDealers.length - 1];

    const strongCombination = [strongest, secondStrongest, weakest];
    const totalDps = strongCombination.reduce((sum, d) => sum + d.value, 0);
    const difference = Math.abs(totalDps - targetDps);

    return {
      bestCombination: strongCombination,
      totalDps,
      difference,
      comboScore: calculateComboScore(
        '버프직업', // 버프는 별도로 계산
        strongCombination.map(d => d.job),
        minFame
      )
    };
  }

  // 일반적인 조합 검색
  let bestCombination: ProcessedCharacter[] = [];
  let bestDifference = Infinity;
  let bestTotalDps = 0;
  const current: ProcessedCharacter[] = [];

  const combine = (start: number) => {
    if (current.length === combinationSize) {
      const totalDps = current.reduce((sum, d) => sum + d.value, 0);
      const difference = Math.abs(totalDps - targetDps);

      if (
        difference < bestDifference ||
        (difference === bestDifference && totalDps > bestTotalDps)
      ) {
        bestDifference = difference;
        bestCombination = [...current];
        bestTotalDps = totalDps;
      }
      return;
    }

    for (let i = start; i < candidateDealers.length; i++) {
      current.push(candidateDealers[i]);
      combine(i + 1);
      current.pop();
    }
  };

  combine(0);

  return {
    bestCombination,
    totalDps: bestTotalDps,
    difference: bestDifference,
    comboScore: calculateComboScore(
      '버프직업',
      bestCombination.map(d => d.job),
      minFame
    )
  };
}

/**
 * 파티 구성 신뢰도 점수
 * 실제 게임에서 사용되는 패턴과 얼마나 유사한지
 */
export function calculatePartyReliability(
  bufferJob: string,
  dealerJobs: string[],
  minFame: number,
  totalDps: number,
  targetDps: number
): number {
  let reliability = 50; // 기본 점수

  // 조합 점수 (0-30점)
  const comboScore = calculateComboScore(bufferJob, dealerJobs, minFame);
  reliability += (comboScore / 100) * 30;

  // 딜량 달성도 (0-20점)
  const dpsAchievement = Math.min(100, (totalDps / targetDps) * 100);
  reliability += (Math.min(100, dpsAchievement) / 100) * 20;

  return Math.min(100, Math.round(reliability));
}

/**
 * 명성대별 최우선 매칭 전략
 * 실제 데이터에서 관찰된 패턴들
 */
export const MATCHING_STRATEGIES = {
  // 최고 명성: 팔라딘 버프 + 엘븐나이트/드래곤나이트 딜러
  elite: {
    name: '엘리트 전투팀',
    buffer: '팔라딘',
    dealers: ['엘븐나이트', '드래곤나이트', '키메라'],
    fameRequirement: 100000,
    description: '가장 높은 명성대의 최고 성능 조합'
  },

  // 상급: 패러메딕 버프 + 고영식 딜러
  advanced: {
    name: '고성능 공격팀',
    buffer: '패러메딕',
    dealers: ['키메라', '그래플러', '듀얼리스트'],
    fameRequirement: 90000,
    description: '상급 던전 클리어에 최적화된 조합'
  },

  // 중급: 인챈트리스 버프 + 다양한 딜러
  intermediate: {
    name: '균형잡힌 팀',
    buffer: '인챈트리스',
    dealers: ['소울브링어', '레인저', '쿠노이치'],
    fameRequirement: 80000,
    description: '중급 던전에서 안정적인 클리어'
  },

  // 초급: 뮤즈/크루세이더 버프 + 다양한 딜러
  beginner: {
    name: '초급 팀',
    buffer: '뮤즈',
    dealers: ['다크템플러', '블러드 메이지', '레인저'],
    fameRequirement: 70000,
    description: '초급 던전 클리어 및 입문자 추천'
  }
};

/**
 * CSV 데이터 분석 결과 요약
 */
export const ANALYSIS_SUMMARY = {
  totalCharacters: 20,
  bufferCount: 5,
  dealerCount: 15,
  bufferJobs: ['팔라딘', '패러메딕', '인챈트리스', '크루세이더', '뮤즈'],
  dealerJobs: ['엘븐나이트', '드래곤나이트', '키메라', '그래플러', '듀얼리스트', '아수라', '소울브링어', '레인저', '쿠노이치', '다크템플러', '블러드 메이지', '미스트리스', '드래고니안 랜서', '스핏파이어', '크리에이터'],
  topBuffers: [
    { job: '팔라딘', fame: 112788, bufValue: 6498 },
    { job: '패러메딕', fame: 103532, bufValue: 9304833 },
    { job: '인챈트리스', fame: 94972, bufValue: 7533438 }
  ],
  fameDistribution: {
    elite: '100,000+ (1명)',
    veryHigh: '95,000~100,000 (2명)',
    high: '80,000~95,000 (5명)',
    medium: '70,000~80,000 (4명)',
    low: '<70,000 (8명)'
  }
};

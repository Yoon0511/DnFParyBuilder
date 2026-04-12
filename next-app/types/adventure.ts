/**
 * 모험단 데이터 관련 타입 정의
 */

// 원본 던담 캐릭터 데이터 (사용자 입력)
export interface RawDundamCharacter {
  name: string;
  job: string;
  fame: number;
  buffScore?: string;
  ozma?: string;
  adventrueName?: string; // 오타 주의: adventure가 아님
  server?: string;
  // 실제 던담 데이터 필드들
  baseJob?: string;
  switching?: string;
  setPoint?: string;
  advenInae?: number;
  setname?: string;
  advenDireHard?: number;
  skillDamage?: string;
  dire?: number;
  key?: string;
  advenDire?: number;
  direHard?: number;
  cri?: string;
  inae?: number;
  buffScore3?: string;
  buffScore4?: string;
}

// 가공된 캐릭터 데이터
export interface ProcessedCharacter {
  name: string;
  job: string;
  fame: number;
  isBuffer: boolean;
  value: number; // damageValue 또는 buffValue
  server?: string;
  adventureName?: string; // 모험단 이름 추가
}

// 모험단 데이터 구조
export interface AdventureData {
  lastUpdated: string;
  characters: ProcessedCharacter[];
}

// 모험단별 데이터 저장소 타입
export type AdventureStore = {
  [adventureName: string]: AdventureData;
};

// JSON 파싱 결과 타입
export interface JsonParseResult {
  success: boolean;
  message: string;
  adventureCount?: number;
  characterCount?: number;
  updatedAdventures?: string[];
  jsonData?: string; // 원본 JSON 데이터 추가
}

// 데이터 검증 결과 타입
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  characterCount: number;
}

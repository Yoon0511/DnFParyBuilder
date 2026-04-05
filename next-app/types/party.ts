// 파티 설정 타입
export interface PartySettings {
  name: string;
  minFame: number;
  targetDps: number;
}

// 파티 슬롯 타입
export interface PartySlot {
  id: string;
  character: ProcessedCharacter | null;
  type: 'buffer' | 'dealer';
  isEmpty: boolean;
}

// 파티 타입
export interface Party {
  id: string;
  name: string;
  settings: PartySettings;
  slots: PartySlot[];
  currentDps: number;
  createdAt: string;
}

// 파티 구성 결과 타입
export interface PartyCompositionResult {
  success: boolean;
  party: Party | null;
  message: string;
  combinations: number;
  bestCombination?: {
    dealers: ProcessedCharacter[];
    buffer: ProcessedCharacter;
    totalDps: number;
    difference: number;
  };
}

// 드래그 앤 드랍 관련 타입
export interface DragItem {
  character: ProcessedCharacter;
  fromPartyId?: string;
  fromSlotId?: string;
  type: 'character-pool' | 'party-slot';
}

// 캐릭터 필터링 옵션
export interface CharacterFilterOptions {
  minFame: number;
  includeBuffers: boolean;
  includeDealers: boolean;
  adventureName?: string;
}

// Import ProcessedCharacter from adventure types
import { ProcessedCharacter } from './adventure';

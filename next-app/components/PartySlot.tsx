'use client';

import React, { useState } from 'react';
import { ProcessedCharacter } from '../types/adventure';
import type { PartySlot } from '../types/party';
import CharacterCard from './CharacterCard';

interface PartySlotProps {
  slot: PartySlot;
  onDrop: (character: ProcessedCharacter) => void;
  onRemove: () => void;
  isHighlighted?: boolean;
}

export default function PartySlot({ slot, onDrop, onRemove, isHighlighted }: PartySlotProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  // 드롭 핸들러
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      
      if (data.type === 'character-pool' && data.character) {
        // 타입 검증
        if (slot.type === 'buffer' && !data.character.isBuffer) {
          alert('버퍼 슬롯에는 버퍼 캐릭터만 배치할 수 있습니다.');
          return;
        }
        
        if (slot.type === 'dealer' && data.character.isBuffer) {
          alert('딜러 슬롯에는 딜러 캐릭터만 배치할 수 있습니다.');
          return;
        }

        onDrop(data.character);
      }
    } catch (error) {
      console.error('드롭 데이터 처리 오류:', error);
    }
  };

  // 슬롯 스타일
  const getSlotStyles = () => {
    const baseStyles = 'border-2 border-dashed rounded-lg p-4 min-h-[120px] transition-all';
    
    if (slot.isEmpty) {
      if (isDragOver) {
        return `${baseStyles} border-blue-500 bg-blue-50`;
      }
      if (isHighlighted) {
        return `${baseStyles} border-yellow-400 bg-yellow-50`;
      }
      return `${baseStyles} border-gray-300 bg-gray-50`;
    }
    
    return `${baseStyles} border-solid ${slot.type === 'buffer' ? 'border-purple-300 bg-purple-50' : 'border-green-300 bg-green-50'}`;
  };

  return (
    <div
      className={getSlotStyles()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {slot.isEmpty ? (
        // 빈 슬롯
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="text-2xl mb-2">
            {slot.type === 'buffer' ? '🛡️' : '⚔️'}
          </div>
          <div className="text-sm font-medium text-gray-600">
            {slot.type === 'buffer' ? '버퍼 슬롯' : '딜러 슬롯'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            캐릭터를 드래그하세요
          </div>
        </div>
      ) : (
        // 캐릭터가 있는 슬롯
        <div className="relative">
          <CharacterCard
            character={slot.character!}
            isDraggable={false}
            size="small"
          />
          
          {/* 제거 버튼 */}
          <button
            onClick={onRemove}
            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors text-xs"
            title="캐릭터 제거"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { ProcessedCharacter } from '../types/adventure';

interface CharacterCardProps {
  character: ProcessedCharacter;
  isDraggable?: boolean;
  isUsed?: boolean;
  onDragStart?: (character: ProcessedCharacter) => void;
  onDragEnd?: () => void;
  size?: 'small' | 'medium' | 'large';
}

export default function CharacterCard({ 
  character, 
  isDraggable = true, 
  isUsed = false,
  onDragStart,
  onDragEnd,
  size = 'medium'
}: CharacterCardProps) {
  const [isDragging, setIsDragging] = useState(false);

  // 값 포맷팅
  const formatValue = (value: number, isBuffer: boolean) => {
    if (isBuffer) {
      return value.toLocaleString();
    } else {
      // 억 단위로 표시
      const eok = Math.floor(value / 100000000);
      const man = Math.floor((value % 100000000) / 10000);
      return `${eok}억${man > 0 ? ` ${man}만` : ''}`;
    }
  };

  // 사이즈별 스타일
  const sizeStyles = {
    small: 'p-2 text-xs',
    medium: 'p-3 text-sm',
    large: 'p-4 text-base'
  };

  // 드래그 핸들러
  const handleDragStart = (e: React.DragEvent) => {
    if (!isDraggable || isUsed) {
      e.preventDefault();
      return;
    }

    setIsDragging(true);
    onDragStart?.(character);
    
    // 드래그 데이터 설정
    e.dataTransfer.setData('text/plain', JSON.stringify({
      character: {
        name: character.name,
        job: character.job,
        fame: character.fame,
        isBuffer: character.isBuffer,
        value: character.value,
        server: character.server
      },
      type: 'character-pool'
    }));
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    onDragEnd?.();
  };

  return (
    <div
      draggable={isDraggable && !isUsed}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`
        bg-white border rounded-lg cursor-move transition-all
        ${sizeStyles[size]}
        ${isUsed ? 'opacity-50 cursor-not-allowed border-gray-300' : 'border-gray-200 hover:border-blue-400 hover:shadow-md'}
        ${isDragging ? 'opacity-75 scale-95 shadow-lg' : ''}
        ${character.isBuffer ? 'border-purple-200' : 'border-green-200'}
      `}
    >
      {/* 캐릭터 헤더 */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-800 truncate">
            {character.name}
          </div>
          <div className="text-xs text-gray-600 truncate">
            {character.job}
          </div>
        </div>
        <div className={`px-2 py-1 text-xs rounded-full font-semibold ml-2 flex-shrink-0 ${
          character.isBuffer 
            ? 'bg-purple-100 text-purple-700' 
            : 'bg-green-100 text-green-700'
        }`}>
          {character.isBuffer ? '버퍼' : '딜러'}
        </div>
      </div>

      {/* 캐릭터 스탯 */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="text-center">
          <div className="font-semibold text-gray-700">
            {character.fame.toLocaleString()}
          </div>
          <div className="text-gray-500">명성</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-gray-700">
            {formatValue(character.value, character.isBuffer)}
          </div>
          <div className="text-gray-500">
            {character.isBuffer ? '버프력' : '데미지'}
          </div>
        </div>
      </div>

      {/* 서버 정보 */}
      {character.server && size !== 'small' && (
        <div className="mt-2 text-center">
          <div className="text-xs text-gray-500">
            {character.server}
          </div>
        </div>
      )}

      {/* 사용 상태 표시 */}
      {isUsed && (
        <div className="absolute top-1 right-1 bg-red-500 text-white text-xs px-1 rounded">
          사용중
        </div>
      )}
    </div>
  );
}

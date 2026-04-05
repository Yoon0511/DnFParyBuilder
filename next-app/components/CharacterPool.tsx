'use client';

import React, { useState, useMemo } from 'react';
import { ProcessedCharacter } from '../types/adventure';
import CharacterCard from './CharacterCard';

interface CharacterPoolProps {
  characters: ProcessedCharacter[];
  usedCharacters: Set<string>;
  onCharacterSelect: (character: ProcessedCharacter) => void;
  minFame?: number;
}

export default function CharacterPool({ 
  characters, 
  usedCharacters, 
  onCharacterSelect,
  minFame = 0
}: CharacterPoolProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'dealer' | 'buffer'>('all');
  const [sortBy, setSortBy] = useState<'fame' | 'value' | 'name'>('fame');

  // 필터링된 캐릭터 목록
  const filteredCharacters = useMemo(() => {
    let filtered = characters.filter(char => char.fame >= minFame);

    // 검색어 필터
    if (searchTerm) {
      filtered = filtered.filter(char => 
        char.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        char.job.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 타입 필터
    if (filterType === 'dealer') {
      filtered = filtered.filter(char => !char.isBuffer);
    } else if (filterType === 'buffer') {
      filtered = filtered.filter(char => char.isBuffer);
    }

    // 정렬
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'fame':
          return b.fame - a.fame;
        case 'value':
          return b.value - a.value;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return filtered;
  }, [characters, minFame, searchTerm, filterType, sortBy]);

  // 통계
  const stats = useMemo(() => {
    const total = filteredCharacters.length;
    const dealers = filteredCharacters.filter(char => !char.isBuffer).length;
    const buffers = filteredCharacters.filter(char => char.isBuffer).length;
    const available = filteredCharacters.filter(char => 
      !usedCharacters.has(`${char.name}-${char.job}`)
    ).length;

    return { total, dealers, buffers, available };
  }, [filteredCharacters, usedCharacters]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* 헤더 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">캐릭터 풀</h2>
        <div className="text-sm text-gray-600">
          드래그하여 파티 슬롯에 캐릭터를 배치하세요
        </div>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-xs text-blue-500">전체 캐릭터</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">{stats.dealers}</div>
          <div className="text-xs text-green-500">딜러</div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg text-center">
          <div className="text-xl font-bold text-purple-600">{stats.buffers}</div>
          <div className="text-xs text-purple-500">버퍼</div>
        </div>
        <div className="bg-yellow-50 p-3 rounded-lg text-center">
          <div className="text-xl font-bold text-yellow-600">{stats.available}</div>
          <div className="text-xs text-yellow-500">사용 가능</div>
        </div>
      </div>

      {/* 필터 컨트롤 */}
      <div className="space-y-4 mb-6">
        {/* 검색 */}
        <div>
          <input
            type="text"
            placeholder="캐릭터 이름 또는 직업 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* 필터 및 정렬 */}
        <div className="flex flex-wrap gap-4">
          {/* 타입 필터 */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 text-sm rounded ${
                filterType === 'all' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              전체
            </button>
            <button
              onClick={() => setFilterType('dealer')}
              className={`px-3 py-1 text-sm rounded ${
                filterType === 'dealer' 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              딜러
            </button>
            <button
              onClick={() => setFilterType('buffer')}
              className={`px-3 py-1 text-sm rounded ${
                filterType === 'buffer' 
                  ? 'bg-purple-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              버퍼
            </button>
          </div>

          {/* 정렬 */}
          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('fame')}
              className={`px-3 py-1 text-sm rounded ${
                sortBy === 'fame' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              명성순
            </button>
            <button
              onClick={() => setSortBy('value')}
              className={`px-3 py-1 text-sm rounded ${
                sortBy === 'value' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {filterType === 'buffer' ? '버프력순' : '데미지순'}
            </button>
            <button
              onClick={() => setSortBy('name')}
              className={`px-3 py-1 text-sm rounded ${
                sortBy === 'name' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              이름순
            </button>
          </div>
        </div>
      </div>

      {/* 캐릭터 목록 */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredCharacters.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-lg mb-2">📭</div>
            <div>조건에 맞는 캐릭터가 없습니다</div>
          </div>
        ) : (
          filteredCharacters.map((character, index) => {
            const isUsed = usedCharacters.has(`${character.name}-${character.job}`);
            
            return (
              <CharacterCard
                key={`${character.name}-${character.job}-${index}`}
                character={character}
                isUsed={isUsed}
                onDragStart={onCharacterSelect}
                size="medium"
              />
            );
          })
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { PartySettings } from '../types/party';
import { ProcessedCharacter } from '../types/adventure';

interface PartyBuilderProps {
  onAddParty: (settings: PartySettings) => void;
  allCharacters: ProcessedCharacter[];
}

export default function PartyBuilder({ onAddParty, allCharacters }: PartyBuilderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<PartySettings>({
    name: '',
    minFame: 50000,
    targetDps: 2000 // 2000억
  });

  // 폼 제출 핸들러
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('파티 이름을 입력해주세요.');
      return;
    }

    // 목표 딜량을 억 단위에서 실제 값으로 변환
    const actualTargetDps = formData.targetDps * 100000000;

    onAddParty({
      ...formData,
      targetDps: actualTargetDps
    });
    
    // 폼 초기화
    setFormData({
      name: '',
      minFame: 50000,
      targetDps: 2000
    });
    setIsOpen(false);
  };

  // 입력 변경 핸들러
  const handleInputChange = (field: keyof PartySettings, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 추천 값 계산
  const getRecommendedValues = () => {
    const avgFame = allCharacters.length > 0 
      ? Math.round(allCharacters.reduce((sum, char) => sum + char.fame, 0) / allCharacters.length)
      : 50000;
    
    const avgDps = allCharacters.filter(char => !char.isBuffer).length > 0
      ? Math.round(allCharacters.filter(char => !char.isBuffer).reduce((sum, char) => sum + char.value, 0) / 
          allCharacters.filter(char => !char.isBuffer).length * 3 / 100000000)
      : 2000;

    return { avgFame, avgDps };
  };

  const { avgFame, avgDps } = getRecommendedValues();

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      {/* 헤더 */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">파티 생성</h2>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          {isOpen ? '취소' : '새 파티 추가'}
        </button>
      </div>

      {/* 폼 */}
      {isOpen && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 파티 이름 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              파티 이름
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="예: 고인물 파티"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* 최소 명성 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              최소 명성 제한
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={formData.minFame}
                onChange={(e) => handleInputChange('minFame', parseInt(e.target.value) || 0)}
                step="1000"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => handleInputChange('minFame', avgFame)}
                className="px-3 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors text-sm"
              >
                평균값 ({avgFame.toLocaleString()})
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              이 명성보다 낮은 캐릭터는 파티 구성에서 제외됩니다
            </div>
          </div>

          {/* 목표 딜량 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              목표 딜량 합계 (억 단위)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={formData.targetDps}
                onChange={(e) => handleInputChange('targetDps', parseInt(e.target.value) || 0)}
                step="100"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => handleInputChange('targetDps', avgDps)}
                className="px-3 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors text-sm"
              >
                추천값 ({avgDps}억)
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              딜러들의 목표 딜량 합계 (억 단위로 입력, 예: 2000 = 2000억)
            </div>
          </div>

          {/* 미리보기 */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">파티 설정 미리보기</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>• 이름: {formData.name || '(미입력)'}</div>
              <div>• 최소 명성: {formData.minFame.toLocaleString()} 이상</div>
              <div>• 목표 딜량: {formData.targetDps}억</div>
              <div>• 구성: 딜러 2명 + 버퍼 1명 + 공석 1명</div>
            </div>
          </div>

          {/* 제출 버튼 */}
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              파티 생성
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
            >
              취소
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

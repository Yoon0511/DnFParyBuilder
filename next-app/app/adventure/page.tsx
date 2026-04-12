'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useDundamStore } from '../../hooks/useDundamStore';
import { JsonParseResult } from '../../types/adventure';
import JsonInputPanel from '../../components/JsonInputPanel';
import AdventureDashboard from '../../components/AdventureDashboard';
import DundamCrawler from '../../components/DundamCrawler';

export default function AdventurePage() {
  const {
    adventureStore,
    adventureNames,
    allCharacters,
    stats,
    deleteAdventure,
    clearAllData,
    processJsonData,
  } = useDundamStore();

  const [processResult, setProcessResult] = useState<JsonParseResult | null>(null);
  const [showResult, setShowResult] = useState(false);

  // 데이터 처리 결과 핸들러
  const handleDataProcessed = (result: JsonParseResult) => {
    setProcessResult(result);
    setShowResult(true);
    
    if (result.success && result.jsonData) {
      // 실제 JSON 데이터를 useDundamStore로 처리
      processJsonData(result.jsonData);
    }
    
    // 3초 후 결과 메시지 자동 숨김
    if (result.success) {
      setTimeout(() => setShowResult(false), 3000);
    }
  };

  // 모험단 삭제 핸들러
  const handleDeleteAdventure = (adventureName: string) => {
    if (confirm(`${adventureName} 모험단 데이터를 삭제하시겠습니까?`)) {
      deleteAdventure(adventureName);
    }
  };

  // 전체 삭제 핸들러
  const handleClearAll = () => {
    if (confirm('전체 모험단 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      clearAllData();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* 네비게이션 바 */}
        <nav className="mb-6">
          <div className="flex justify-center space-x-4">
            <Link 
              href="/"
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              🏠 홈
            </Link>
            <Link 
              href="/adventure"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              📥 모험단 관리
            </Link>
            <Link 
              href="/party"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              👥 파티 빌더
            </Link>
            <Link 
              href="/parties"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              📋 파티 목록
            </Link>
          </div>
        </nav>

        {/* 헤더 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">던담 모험단 데이터 관리</h1>
          <p className="text-gray-600">JSON 데이터를 입력하여 모험단별 캐릭터 정보를 저장하고 관리하세요</p>
        </div>

        {/* 처리 결과 알림 */}
        {showResult && processResult && (
          <div className={`mb-6 p-4 rounded-lg ${
            processResult.success 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              <span className="text-2xl mr-3">
                {processResult.success ? '✅' : '❌'}
              </span>
              <div>
                <div className="font-semibold">{processResult.message}</div>
                {processResult.success && processResult.adventureCount && (
                  <div className="text-sm mt-1">
                    {processResult.adventureCount}개 모험단, {processResult.characterCount}개 캐릭터 처리됨
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 통계 카드 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📊 전체 통계</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.totalAdventures}</div>
              <div className="text-sm text-blue-500">전체 모험단</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.totalCharacters}</div>
              <div className="text-sm text-green-500">전체 캐릭터</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats.totalBuffers}</div>
              <div className="text-sm text-purple-500">전체 버퍼</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{stats.totalDealers}</div>
              <div className="text-sm text-yellow-500">전체 딜러</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-gray-600">
                {stats.lastUpdated ? new Date(stats.lastUpdated).toLocaleDateString('ko-KR') : '-'}
              </div>
              <div className="text-sm text-gray-500">마지막 업데이트</div>
            </div>
          </div>
        </div>

        {/* 데이터 입력 패널 */}
        <JsonInputPanel onDataProcessed={handleDataProcessed} />

        {/* 던담 크롤러 */}
        <DundamCrawler />

        {/* 모험단 목록 */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">모험단 목록</h2>
            {adventureNames.length > 0 && (
              <button
                onClick={handleClearAll}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                전체 삭제
              </button>
            )}
          </div>

          {adventureNames.length === 0 ? (
            <div className="bg-white rounded-lg shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">저장된 모험단 데이터가 없습니다</h3>
              <p className="text-gray-500 mb-4">위 입력창에 던담 JSON 데이터를 붙여넣어 모험단 정보를 저장해보세요</p>
              <div className="text-sm text-gray-400">
                F12 → Network 탭 → Fetch/XHR 응답 복사 → 데이터 불러오기
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {adventureNames.map(adventureName => (
                <AdventureDashboard
                  key={adventureName}
                  adventureName={adventureName}
                  adventureData={adventureStore[adventureName]}
                  onDelete={() => handleDeleteAdventure(adventureName)}
                />
              ))}
            </div>
          )}
        </div>

        {/* 상위 캐릭터 랭킹 */}
        {allCharacters.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🏆 명성 랭킹 (TOP 10)</h2>
            <div className="space-y-2">
              {allCharacters.slice(0, 10).map((character, index) => (
                <div key={`${character.name}-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-lg font-bold text-gray-500 w-8">#{index + 1}</div>
                    <div>
                      <div className="font-semibold text-gray-800">{character.name}</div>
                      <div className="text-sm text-gray-600">{character.job}</div>
                    </div>
                    <div className={`px-2 py-1 text-xs rounded-full font-semibold ${
                      character.isBuffer 
                        ? 'bg-purple-100 text-purple-700' 
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {character.isBuffer ? '버퍼' : '딜러'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800">{character.fame.toLocaleString()}</div>
                    <div className="text-sm text-gray-500">명성</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useDundamCrawler } from '../hooks/useDundamCrawler';
import { useDundamStore } from '../hooks/useDundamStore';

export default function DundamCrawler() {
  const [adventureName, setAdventureName] = useState('꺄룰랭꺄룰랭');
  const [showRawData, setShowRawData] = useState(false);
  
  const {
    crawlData,
    isLoading,
    error,
    lastCrawled,
    crawlAdventure,
    resetData,
    convertToDundamFormat,
    hasData
  } = useDundamCrawler(); // 자동 크롤링은 하지 않고 수동으로만 사용

  const { processJsonData } = useDundamStore();

  // 크롤링 실행 핸들러
  const handleCrawl = () => {
    if (adventureName.trim()) {
      crawlAdventure(adventureName.trim());
    }
  };

  // 데이터 처리 및 저장 핸들러
  const handleProcessAndSave = () => {
    const dundamFormat = convertToDundamFormat();
    
    if (dundamFormat && dundamFormat.characters.length > 0) {
      const jsonString = JSON.stringify(dundamFormat, null, 2);
      const result = processJsonData(jsonString);
      
      if (result.success) {
        alert(`${dundamFormat.characters.length}개 캐릭터 데이터를 저장했습니다!`);
      } else {
        alert(`데이터 저장 실패: ${result.message}`);
      }
    } else {
      alert('처리할 데이터가 없습니다.');
    }
  };

  // 엔터키 핸들러
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCrawl();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      {/* 헤더 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">🕷️ 던담 크롤러</h2>
        <p className="text-gray-600">
          모험단 이름으로 던담 사이트에서 캐릭터 정보를 자동으로 가져옵니다
        </p>
      </div>

      {/* 검색 폼 */}
      <div className="mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={adventureName}
            onChange={(e) => setAdventureName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="모험단 이름 입력..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleCrawl}
            disabled={isLoading || !adventureName.trim()}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? '크롤링 중...' : '크롤링 시작'}
          </button>
          {hasData && (
            <button
              onClick={resetData}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              초기화
            </button>
          )}
        </div>
      </div>

      {/* 로딩 상태 */}
      {isLoading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">던담 사이트에서 데이터를 가져오는 중...</p>
        </div>
      )}

      {/* 에러 메시지 */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <span className="text-red-500 text-xl mr-3">❌</span>
            <div>
              <div className="font-semibold text-red-800">크롤링 오류</div>
              <div className="text-red-600 text-sm">{error}</div>
            </div>
          </div>
        </div>
      )}

      {/* 결과 */}
      {hasData && !isLoading && (
        <div className="space-y-6">
          {/* 결과 요약 */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-green-500 text-xl mr-3">✅</span>
                <div>
                  <div className="font-semibold text-green-800">크롤링 성공</div>
                  <div className="text-green-600 text-sm">
                    {lastCrawled} 모험단에서 {crawlData.length}개 캐릭터를 찾았습니다
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleProcessAndSave}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  데이터 저장하기
                </button>
                <button
                  onClick={() => setShowRawData(!showRawData)}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  {showRawData ? '원본 숨기기' : '원본 보기'}
                </button>
              </div>
            </div>
          </div>

          {/* 캐릭터 목록 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700">찾은 캐릭터</h3>
            <div className="grid gap-3 max-h-96 overflow-y-auto">
              {crawlData.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">
                        {item.name || '이름 없음'}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        {item.job && <div>직업: {item.job}</div>}
                        {item.server && <div>서버: {item.server}</div>}
                        {item.level && <div>레벨: {item.level}</div>}
                        {item.adventure && <div>모험단: {item.adventure}</div>}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">
                      #{index + 1}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 원본 데이터 (토글) */}
          {showRawData && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700">원본 데이터</h3>
              <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                  {JSON.stringify(crawlData, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* 변환된 던담 형식 미리보기 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700">변환될 JSON 형식</h3>
            <div className="bg-blue-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <pre className="text-xs text-blue-600 whitespace-pre-wrap">
                {JSON.stringify(convertToDundamFormat(), null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* 사용 가이드 */}
      {!hasData && !isLoading && !error && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">모험단 검색</h3>
          <p className="text-gray-500 mb-4">위 입력창에 모험단 이름을 입력하고 크롤링을 시작하세요</p>
          <div className="text-sm text-gray-400 space-y-1">
            <div>• 던담 사이트에서 실시간으로 캐릭터 정보를 가져옵니다</div>
            <div>• 찾은 데이터는 자동으로 모험단 데이터 형식으로 변환됩니다</div>
            <div>• '데이터 저장하기' 버튼으로 localStorage에 저장할 수 있습니다</div>
          </div>
        </div>
      )}
    </div>
  );
}

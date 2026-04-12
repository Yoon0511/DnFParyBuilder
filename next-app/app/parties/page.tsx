'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePartyManager } from '../../hooks/usePartyManager';
import { useDundamStore } from '../../hooks/useDundamStore';
import { Party } from '../../types/party';

export default function PartiesPage() {
  const { parties, deleteParty, validateParty } = usePartyManager([]);
  const { allCharacters } = useDundamStore();

  const [selectedParty, setSelectedParty] = useState<Party | null>(null);

  // 파티 삭제 핸들러
  const handleDeleteParty = (partyId: string, partyName: string) => {
    if (confirm(`"${partyName}" 파티를 삭제하시겠습니까?`)) {
      deleteParty(partyId);
      if (selectedParty?.id === partyId) {
        setSelectedParty(null);
      }
    }
  };

  // 파티 상세 정보 표시
  const formatDps = (dps: number) => {
    if (dps >= 1000000000000) return `${(dps / 1000000000000).toFixed(1)}조`;
    if (dps >= 100000000) return `${(dps / 100000000).toFixed(1)}억`;
    if (dps >= 10000) return `${(dps / 10000).toFixed(1)}만`;
    return dps.toLocaleString();
  };

  // 파티 유효성 검증
  const getPartyStatus = (party: Party) => {
    const validation = validateParty(party.id);
    return {
      isValid: validation.isValid,
      status: validation.isValid ? '완성' : '미완성',
      color: validation.isValid ? 'text-green-600' : 'text-red-600'
    };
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
          <h1 className="text-4xl font-bold text-gray-800 mb-2">파티 목록</h1>
          <p className="text-gray-600">생성된 모든 파티를 한눈에 확인하고 관리하세요</p>
        </div>

        {/* 통계 카드 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📊 파티 통계</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{parties.length}</div>
              <div className="text-sm text-blue-500">전체 파티</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {parties.filter(party => getPartyStatus(party).isValid).length}
              </div>
              <div className="text-sm text-green-500">완성된 파티</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {parties.filter(party => !getPartyStatus(party).isValid).length}
              </div>
              <div className="text-sm text-purple-500">미완성 파티</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {parties.length > 0 ? formatDps(parties.reduce((sum, party) => sum + party.currentDps, 0) / parties.length) : '0'}
              </div>
              <div className="text-sm text-orange-500">평균 딜량</div>
            </div>
          </div>
        </div>

        {/* 파티 목록 */}
        {parties.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">등록된 파티가 없습니다</h3>
            <p className="text-gray-600 mb-4">파티 빌더에서 새로운 파티를 생성해보세요</p>
            <Link
              href="/party"
              className="inline-block bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
            >
              파티 빌더로 이동
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {parties.map((party) => {
              const status = getPartyStatus(party);
              const buffer = party.slots.find(slot => slot.type === 'buffer')?.character;
              const dealers = party.slots.filter(slot => slot.type === 'dealer').map(slot => slot.character).filter(Boolean);

              return (
                <div key={party.id} className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{party.name}</h3>
                      <p className="text-gray-600 text-sm">
                        생성일: {new Date(party.createdAt).toLocaleDateString('ko-KR')}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${status.isValid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {status.status}
                      </span>
                      <button
                        onClick={() => handleDeleteParty(party.id, party.name)}
                        className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  {/* 파티 설정 */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-semibold text-gray-700">최소 명성:</span>
                        <span className="ml-2">{party.settings.minFame.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">목표 딜량:</span>
                        <span className="ml-2">{(party.settings.targetDps / 100000000).toFixed(0)}억</span>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">현재 딜량:</span>
                        <span className="ml-2 font-bold text-blue-600">{formatDps(party.currentDps)}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">달성률:</span>
                        <span className={`ml-2 font-bold ${party.currentDps >= party.settings.targetDps ? 'text-green-600' : 'text-red-600'}`}>
                          {party.settings.targetDps > 0 ? ((party.currentDps / party.settings.targetDps) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 캐릭터 구성 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 버퍼 */}
                    <div className="p-3 border rounded-lg">
                      <h4 className="font-semibold text-gray-700 mb-2">🛡️ 버퍼</h4>
                      {buffer ? (
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">
                            {buffer.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold">{buffer.name}</div>
                            <div className="text-sm text-gray-600">{buffer.job}</div>
                            <div className="text-sm text-purple-600">명성: {buffer.fame.toLocaleString()}</div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-gray-500 text-sm">버퍼 미배치</div>
                      )}
                    </div>

                    {/* 딜러들 */}
                    <div className="p-3 border rounded-lg">
                      <h4 className="font-semibold text-gray-700 mb-2">⚔️ 딜러 (3명)</h4>
                      <div className="space-y-2">
                        {dealers.map((dealer, index) => (
                          <div key={index} className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
                              {dealer.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-sm">{dealer.name}</div>
                              <div className="text-xs text-gray-600">{dealer.job}</div>
                            </div>
                            <div className="text-xs text-blue-600">
                              {formatDps(dealer.value)}
                            </div>
                          </div>
                        ))}
                        {dealers.length < 3 && (
                          <div className="text-gray-500 text-sm">
                            {3 - dealers.length}명의 딜러가 더 필요합니다
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 상세 보기 버튼 */}
                  <div className="mt-4 text-center">
                    <Link
                      href="/party"
                      className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      파티 빌더에서 편집
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
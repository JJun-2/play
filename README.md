# 🎮 [게임하러 가기 (누르면 바로 접속)](https://jjun-2.github.io/play/)

**접속 주소: https://jjun-2.github.io/play/**

# 심심풀이 게임제작 (플레이가능)

취미로 만든 웹 게임 모음입니다. 브라우저에서 바로 실행됩니다.

| 게임 | 폴더 | 장르 |
|---|---|---|
| 야화: 귀신 베는 밤 | `yahwa/` | 로그라이크 생존 액션 |
| 흑월 성채 | `blackmoon-keep/` | 핵앤슬래시 RPG |
| 스카이 아레나 | `sky-arena/` | 턴제 포격 대전 |
| 열 개의 군단 | `legion-td/` | 군단 디펜스 (혼자, 온라인 1~4인) |
| 달그믐 마을 | `dalgeumeum/` | 카드 타워 디펜스 |
| 말랑숲 대소동 | `mallang/` | 3종 퍼즐 (게임별 이야기, AI·온라인 1:1 대전, 협동전, 점수 랭킹, 별 상점, 한 화면 둘이서) |
| 로드 코리아 | `road-korea/` | 실제 지도 3D 레이싱 (승용차부터 버스·덤프·트레일러까지 16종, 경주 12개, 자유 주행, 튜닝, 라디오, 온라인 친구 경주 1~4인) |
| 바람섬 골프 | `baramsum-golf/` | 3D 골프 (캐릭터 13명과 의상, 컴퓨터 대전, 한 컴퓨터로 둘이, 상점, 펫) |

화면 효과와 FPS 표시는 말랑숲 대소동, 로드 코리아, 바람섬 골프를 뺀 모든 게임이 `gfx/gpufx.js` 하나를 같이 씁니다. 왼쪽 FPS 단추에서 품질을 바꾸거나 느린 원인을 찾을 수 있고, F2로 표시를 끄고 켭니다.

## 사용한 외부 자료
- 달그믐 마을 타일: Kenney Tiny Town (CC0) — `dalgeumeum/assets/Kenney-Tiny-Town-License.txt`
- 달그믐 마을 지형·당산나무·첫 화면·타격 효과: 코드로 그린 그림(이미지 AI 미사용), 타격 효과 제작 도구는 agent-sprite-forge codeart2d
- 야화 효과: pixelfx (MIT), 3D 모델 일부: Quaternius (CC0)
- 열 개의 군단: 그림은 AI 이미지 도구로 직접 제작, 음악과 효과음은 코드로 합성, 온라인 연결은 PeerJS (MIT) — `legion-td/peerjs-LICENSE.txt`
- 말랑숲 대소동: 그림은 AI 이미지 도구(Google Flow)로 제작, 음악과 효과음은 코드로 합성, 게임 엔진은 Phaser 4.3 (MIT, `mallang/phaser.min.js`), 온라인 연결은 PeerJS (MIT) — `mallang/peerjs-LICENSE.txt`, 글꼴은 Jua (OFL)
- 로드 코리아: 도로와 건물 자리는 © OpenStreetMap 기여자 (ODbL), 3D 엔진은 three.js (MIT) — `road-korea/three-LICENSE.txt`, 온라인 연결은 PeerJS (MIT) — `road-korea/peerjs-LICENSE.txt`, 차 겉모습과 오프닝 그림은 AI 이미지 도구(Google Flow)로 제작, 풍경·음악·효과음은 코드로 제작
- 바람섬 골프: 3D 엔진은 three.js (MIT) — `baramsum-golf/js/three-LICENSE.txt`, 캐릭터·의상·머리 그림은 AI 이미지 도구(Google Flow)로 제작, 음악과 효과음은 코드로 합성
- 스카이 아레나: 캐릭터와 배경 그림은 AI 이미지 도구로 제작, 효과음은 Tone.js(MIT)로 합성

import React, { useEffect, useRef, useState } from 'react';
import { Award, Crown } from 'lucide-react';

const Ranking = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [timeFilter, setTimeFilter] = useState('month');
  const podiumRefs = useRef([]);
  const listItemRefs = useRef([]);
  const headerRef = useRef(null);
  const filterRef = useRef(null);
  const [isAnimated, setIsAnimated] = useState(false);

  const rankingData = {
    week: {
      top: [
        { id: 2, name: 'Abduvohid X.', points: 847, percent: 94.5, avatar: '👨' },
        { id: 1, name: 'Ismoil G.', points: 925, percent: 100, avatar: '👷', crown: true },
        { id: 3, name: 'Batil M.', points: 720, percent: 87.8, avatar: '👨‍💼' },
      ],
      others: [
        { id: 4, name: 'Davis Curtis', points: 669, avatar: '👨‍💻', flag: '🇵🇹', medal: 'gold' },
        { id: 5, name: 'Alena Donin', points: 569, avatar: '👩', flag: '🇫🇷', medal: 'silver' },
        { id: 6, name: 'Craig Gouse', points: 453, avatar: '👨‍🦰', flag: '🇨🇦', medal: 'bronze' },
        { id: 7, name: 'Madelyn Dias', points: 390, avatar: '👩‍🦱', flag: '🇧🇷' },
        { id: 8, name: 'Zain Vaccaro', points: 248, avatar: '👨‍🦲', flag: '🇮🇹' },
      ]
    },
    month: {
      top: [
        { id: 2, name: 'Abduvohid X.', points: 2847, percent: 97.3, avatar: '👨' },
        { id: 1, name: 'Ismoil G.', points: 2925, percent: 100, avatar: '👷', crown: true },
        { id: 3, name: 'Batil M.', points: 2720, percent: 93.0, avatar: '👨‍💼' },
      ],
      others: [
        { id: 4, name: 'Davis Curtis', points: 2569, avatar: '👨‍💻', flag: '🇵🇹', medal: 'gold' },
        { id: 5, name: 'Alena Donin', points: 1469, avatar: '👩', flag: '🇫🇷', medal: 'silver' },
        { id: 6, name: 'Craig Gouse', points: 1053, avatar: '👨‍🦰', flag: '🇨🇦', medal: 'bronze' },
        { id: 7, name: 'Madelyn Dias', points: 590, avatar: '👩‍🦱', flag: '🇧🇷' },
        { id: 8, name: 'Zain Vaccaro', points: 448, avatar: '👨‍🦲', flag: '🇮🇹' },
      ]
    },
    alltime: {
      top: [
        { id: 2, name: 'Abduvohid X.', points: 18847, percent: 96.8, avatar: '👨' },
        { id: 1, name: 'Ismoil G.', points: 19925, percent: 100, avatar: '👷', crown: true },
        { id: 3, name: 'Batil M.', points: 17220, percent: 91.5, avatar: '👨‍💼' },
      ],
      others: [
        { id: 4, name: 'Davis Curtis', points: 15569, avatar: '👨‍💻', flag: '🇵🇹', medal: 'gold' },
        { id: 5, name: 'Alena Donin', points: 12469, avatar: '👩', flag: '🇫🇷', medal: 'silver' },
        { id: 6, name: 'Craig Gouse', points: 9053, avatar: '👨‍🦰', flag: '🇨🇦', medal: 'bronze' },
        { id: 7, name: 'Madelyn Dias', points: 7590, avatar: '👩‍🦱', flag: '🇧🇷' },
        { id: 8, name: 'Zain Vaccaro', points: 6448, avatar: '👨‍🦲', flag: '🇮🇹' },
      ]
    }
  };

  const topUsers = rankingData[timeFilter].top;
  const otherUsers = rankingData[timeFilter].others;

  useEffect(() => {
    setIsAnimated(false);
  }, [timeFilter]);

  useEffect(() => {
    if (isAnimated) return;

    const gsapTo = (element, duration, props) => {
      if (!element) return;
      
      const keyframes = {};
      const options = {
        duration: duration * 1000,
        easing: props.ease || 'cubic-bezier(0.65, 0, 0.35, 1)',
        fill: 'forwards'
      };

      if (props.y !== undefined) keyframes.transform = `translateY(${props.y}px)`;
      if (props.x !== undefined) keyframes.transform = `translateX(${props.x}px)`;
      if (props.opacity !== undefined) keyframes.opacity = props.opacity;
      if (props.scale !== undefined) {
        keyframes.transform = keyframes.transform 
          ? `${keyframes.transform} scale(${props.scale})`
          : `scale(${props.scale})`;
      }

      return element.animate(keyframes, options);
    };

    const timeline = () => {
      if (headerRef.current) {
        gsapTo(headerRef.current, 0.8, { 
          y: 0, 
          opacity: 1,
          ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
        });
      }

      if (filterRef.current) {
        gsapTo(filterRef.current, 0.8, { 
          y: 0, 
          opacity: 1,
          ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
        });
      }

      podiumRefs.current.forEach((ref, index) => {
        if (ref) {
          setTimeout(() => {
            gsapTo(ref, 1, {
              y: 0,
              opacity: 1,
              scale: 1,
              ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
            });
          }, 300 + index * 150);
        }
      });

      listItemRefs.current.forEach((ref, index) => {
        if (ref) {
          setTimeout(() => {
            gsapTo(ref, 0.6, {
              x: 0,
              opacity: 1,
              ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
            });
          }, 800 + index * 80);
        }
      });
    };

    if (headerRef.current) {
      headerRef.current.style.transform = 'translateY(-30px)';
      headerRef.current.style.opacity = '0';
    }

    if (filterRef.current) {
      filterRef.current.style.transform = 'translateY(-20px)';
      filterRef.current.style.opacity = '0';
    }

    podiumRefs.current.forEach(ref => {
      if (ref) {
        ref.style.transform = 'translateY(80px) scale(0.8)';
        ref.style.opacity = '0';
      }
    });

    listItemRefs.current.forEach(ref => {
      if (ref) {
        ref.style.transform = 'translateX(-40px)';
        ref.style.opacity = '0';
      }
    });

    setTimeout(() => {
      timeline();
      setIsAnimated(true);
    }, 100);
  }, [isAnimated]);

  const getMedalColor = (medal) => {
    switch (medal) {
      case 'gold': return 'text-yellow-600';
      case 'silver': return 'text-slate-400';
      case 'bronze': return 'text-orange-500';
      default: return 'text-slate-300';
    }
  };

  const getFilterLabel = (filter) => {
    switch (filter) {
      case 'week': return 'Week';
      case 'month': return 'Month';
      case 'alltime': return 'All Time';
      default: return 'Month';
    }
  };

  return (
    <div className="min-h-screen w-full flex justify-center items-center bg-gradient-to-br from-slate-50 via-white to-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto h-full flex flex-col">
        {/* Header */}
        <div ref={headerRef} className="mb-8 md:mb-20">
          <div className="flex items-center justify-center">
            
            {/* Filter Tabs */}
            <div ref={filterRef}>
              <div className="flex  gap-2 bg-white rounded-lg p-1.5 shadow-sm border border-gray-200">
                {['week', 'month', 'alltime'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setTimeFilter(filter)}
                    className={`px-4 md:px-6 py-2 rounded-md text-xs md:text-sm font-medium transition-all ${
                      timeFilter === filter
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    {getFilterLabel(filter)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Podium */}
        <div className="relative mb-12 md:mb-16 flex-1">
          <div className="flex items-end justify-center gap-4 md:gap-8">
            {/* Second Place */}
            <div
              ref={el => podiumRefs.current[0] = el}
              className="flex flex-col items-center cursor-pointer group"
              onClick={() => setSelectedUser(topUsers[0])}
            >
              <div className="relative mb-4">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white flex items-center justify-center text-2xl md:text-3xl shadow-lg border-2 border-gray-200 transition-all group-hover:scale-105 group-hover:shadow-xl group-hover:border-blue-300">
                  {topUsers[0].avatar}
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 md:w-7 md:h-7 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 border-2 border-white shadow-md">
                  2
                </div>
              </div>
              <div className="text-center mb-3">
                <h3 className="font-semibold text-gray-900 text-xs md:text-sm">{topUsers[0].name}</h3>
                <p className="text-xs text-gray-500 mt-1">{topUsers[0].points.toLocaleString()} pts</p>
              </div>
              <div className="w-24 h-32 md:w-32 md:h-40 bg-white rounded-t-xl flex flex-col items-center justify-start pt-4 border-2 border-gray-200 shadow-lg transition-all group-hover:shadow-xl group-hover:border-blue-300">
                <span className="text-xs text-gray-500 mb-1">Score</span>
                <span className="text-lg md:text-xl font-bold text-gray-900">{topUsers[0].percent}%</span>
              </div>
            </div>

            {/* First Place */}
            <div
              ref={el => podiumRefs.current[1] = el}
              className="flex flex-col items-center cursor-pointer group -mt-4 md:-mt-8"
              onClick={() => setSelectedUser(topUsers[1])}
            >
              <div className="relative mb-4">
                <Crown className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-6 h-6 md:w-8 md:h-8 text-yellow-500 drop-shadow-lg" />
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center text-3xl md:text-4xl shadow-2xl border-2 border-blue-300 transition-all group-hover:scale-105 group-hover:shadow-blue-300">
                  {topUsers[1].avatar}
                </div>
                <div className="absolute -top-1 -right-1 w-7 h-7 md:w-8 md:h-8 bg-yellow-400 rounded-full flex items-center justify-center text-sm font-bold text-gray-900 border-2 border-white shadow-lg">
                  1
                </div>
              </div>
              <div className="text-center mb-3">
                <h3 className="font-bold text-gray-900 text-sm md:text-base">{topUsers[1].name}</h3>
                <p className="text-xs text-gray-600 mt-1">{topUsers[1].points.toLocaleString()} pts</p>
              </div>
              <div className="w-24 h-44 md:w-32 md:h-56 bg-gradient-to-t from-blue-400 to-blue-500 rounded-t-xl flex flex-col items-center justify-start pt-6 border-2 border-blue-300 shadow-2xl transition-all group-hover:shadow-blue-300">
                <span className="text-xs text-blue-100 mb-2">Score</span>
                <span className="text-2xl md:text-3xl font-bold text-white">{topUsers[1].percent}%</span>
              </div>
            </div>

            {/* Third Place */}
            <div
              ref={el => podiumRefs.current[2] = el}
              className="flex flex-col items-center cursor-pointer group"
              onClick={() => setSelectedUser(topUsers[2])}
            >
              <div className="relative mb-4">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white flex items-center justify-center text-2xl md:text-3xl shadow-lg border-2 border-gray-200 transition-all group-hover:scale-105 group-hover:shadow-xl group-hover:border-blue-300">
                  {topUsers[2].avatar}
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 md:w-7 md:h-7 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 border-2 border-white shadow-md">
                  3
                </div>
              </div>
              <div className="text-center mb-3">
                <h3 className="font-semibold text-gray-900 text-xs md:text-sm">{topUsers[2].name}</h3>
                <p className="text-xs text-gray-500 mt-1">{topUsers[2].points.toLocaleString()} pts</p>
              </div>
              <div className="w-24 h-24 md:w-32 md:h-32 bg-white rounded-t-xl flex flex-col items-center justify-start pt-4 border-2 border-gray-200 shadow-lg transition-all group-hover:shadow-xl group-hover:border-blue-300">
                <span className="text-xs text-gray-500 mb-1">Score</span>
                <span className="text-lg md:text-xl font-bold text-gray-900">{topUsers[2].percent}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Other Rankings */}
        <div className="bg-white rounded-xl border border-gray-200 p-3 md:p-4 space-y-2 shadow-sm">
          {otherUsers.map((user, index) => (
            <div
              key={user.id}
              ref={el => listItemRefs.current[index] = el}
              className="flex items-center gap-3 md:gap-4 p-3 rounded-lg hover:bg-gray-50 transition-all cursor-pointer group border border-transparent hover:border-gray-200"
              onClick={() => setSelectedUser(user)}
            >
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-semibold">
                {index + 4}
              </div>
              <div className="relative">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white flex items-center justify-center text-lg md:text-xl border-2 border-gray-200 transition-all group-hover:scale-105 group-hover:border-blue-300">
                  {user.avatar}
                </div>
                <span className="absolute -bottom-1 -right-1 text-xs md:text-sm">{user.flag}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-gray-900 text-sm truncate">{user.name}</h4>
                <p className="text-xs text-gray-500">{user.points.toLocaleString()} points</p>
              </div>
              {user.medal && (
                <div className={`transition-all group-hover:scale-110 ${getMedalColor(user.medal)}`}>
                  <Award className="w-5 h-5" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Selected User Modal */}
        {selectedUser && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="bg-white rounded-2xl p-6 md:p-8 max-w-sm w-full shadow-2xl border border-gray-200"
              onClick={e => e.stopPropagation()}
              style={{
                animation: 'modalEnter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
              }}
            >
              <div className="text-center">
                <div className="w-20 h-20 md:w-24 md:h-24 mx-auto rounded-full bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center text-4xl md:text-5xl shadow-xl mb-4 md:mb-6 border-2 border-blue-300">
                  {selectedUser.avatar}
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">{selectedUser.name}</h2>
                <div className="flex items-center justify-center gap-2 mb-4 md:mb-6">
                  <span className="text-lg md:text-xl font-bold text-blue-500">{selectedUser.points.toLocaleString()}</span>
                  <span className="text-sm text-gray-500">points</span>
                </div>
                {selectedUser.percent && (
                  <div className="bg-gray-50 rounded-xl p-4 mb-4 md:mb-6 border border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">Completion Rate</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">{selectedUser.percent}%</p>
                  </div>
                )}
                <button
                  onClick={() => setSelectedUser(null)}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-all text-sm md:text-base shadow-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes modalEnter {
          0% {
            transform: scale(0.9);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default Ranking;
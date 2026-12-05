import React, { useEffect, useState } from 'react';
import {
  Award,
  Crown,
  Gem,
  Medal,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { LeaderboardEntry, Usuario } from '../../types';
import { DIVISIONS, DivisionId, GamificationSummary } from '../../utils/gamification';

interface LeaderboardPodiumProps {
  ranking: LeaderboardEntry[];
  currentUserId: number;
  currentUserRank: number;
  currentUser?: Usuario;
  gamification?: GamificationSummary;
  rankingUpdatedAt?: string | null;
  onRefreshRanking?: () => Promise<void> | void;
}

const getDivisionShortName = (divisionId: DivisionId): string => {
  return DIVISIONS.find((d) => d.id === divisionId)?.shortName || 'Bronze';
};

const getDivisionConquestTheme = (divisionId: DivisionId) => {
  switch (divisionId) {
    case 'MESTRE_LDS':
      return {
        bg: 'bg-purple-600/20 border-purple-400/60 text-purple-300',
        lightBg: 'bg-purple-100 border-purple-300 text-purple-700',
      };
    case 'DIAMANTE':
      return {
        bg: 'bg-blue-600/20 border-sky-400/60 text-sky-300',
        lightBg: 'bg-sky-100 border-sky-300 text-sky-700',
      };
    case 'PLATINA':
      return {
        bg: 'bg-cyan-600/20 border-cyan-400/60 text-cyan-300',
        lightBg: 'bg-cyan-100 border-cyan-300 text-cyan-700',
      };
    case 'OURO':
      return {
        bg: 'bg-amber-500/20 border-amber-400/70 text-amber-300',
        lightBg: 'bg-amber-100 border-amber-300 text-amber-700',
      };
    case 'PRATA':
      return {
        bg: 'bg-slate-500/25 border-slate-300/60 text-slate-200',
        lightBg: 'bg-slate-200 border-slate-300 text-slate-700',
      };
    default:
      return {
        bg: 'bg-orange-600/20 border-orange-400/60 text-orange-300',
        lightBg: 'bg-orange-100 border-orange-300 text-orange-700',
      };
  }
};

const DivisionMiniIcon: React.FC<{ divisionId: DivisionId; className?: string }> = ({
  divisionId,
  className = 'w-3.5 h-3.5',
}) => {
  switch (divisionId) {
    case 'MESTRE_LDS':
      return <Crown className={className} />;
    case 'DIAMANTE':
      return <Gem className={className} />;
    case 'PLATINA':
      return <Sparkles className={className} />;
    case 'OURO':
      return <Trophy className={className} />;
    case 'PRATA':
      return <Star className={className} />;
    default:
      return <Shield className={className} />;
  }
};

const RankingAvatar: React.FC<{
  nome?: string | null;
  fotoPerfil?: string | null;
  sizeClass: string;
  frameClass: string;
}> = ({ nome, fotoPerfil, sizeClass, frameClass }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [fotoPerfil]);

  const initials = (nome || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className={`${sizeClass} rounded-xl p-[2px] ${frameClass} shrink-0 shadow-md`}>
      <div className="w-full h-full rounded-[10px] bg-slate-900 overflow-hidden flex items-center justify-center">
        {fotoPerfil && !imgFailed ? (
          <img
            src={fotoPerfil}
            alt={nome || 'Participante'}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : initials ? (
          <span className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
            {initials}
          </span>
        ) : (
          <UserIcon className="w-4 h-4 text-slate-400" />
        )}
      </div>
    </div>
  );
};

export const LeaderboardPodium: React.FC<LeaderboardPodiumProps> = ({
  ranking,
  currentUserId,
  currentUserRank,
  currentUser,
  gamification,
  rankingUpdatedAt,
  onRefreshRanking,
}) => {
  const [countdown, setCountdown] = useState(10);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    setCountdown(10);
  }, [rankingUpdatedAt, ranking]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 10 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleManualRefresh = async () => {
    if (!onRefreshRanking || isRefreshing) return;
    setIsRefreshing(true);
    try {
      await onRefreshRanking();
    } finally {
      setIsRefreshing(false);
      setCountdown(10);
    }
  };

  const topThree = ranking.slice(0, 3);
  const topTen = ranking.slice(0, 10);

  const foundUserIndex = ranking.findIndex((r) => r.id_usuario === currentUserId);
  const effectiveUserRank = foundUserIndex >= 0 ? foundUserIndex + 1 : currentUserRank || 1;
  const currentUserEntry: LeaderboardEntry | null =
    (foundUserIndex >= 0 ? ranking[foundUserIndex] : null) ||
    (currentUser && currentUser.id_usuario > 0
      ? {
          id_usuario: currentUser.id_usuario,
          nome: currentUser.nome,
          foto_perfil: currentUser.foto_perfil || null,
          perfil: currentUser.perfil,
          xpTotal: gamification?.xpTotal || 0,
          level: gamification?.level || 1,
          divisionId: gamification?.division.id || 'BRONZE',
          certificadosLiberados: gamification?.certificadosLiberados || 0,
          eventosConcluidos: gamification?.eventosConcluidos || 0,
        }
      : null);

  const isOutsideTopTen = effectiveUserRank > 10;

  // Pedestal order on all viewports: #2 Left | #1 Center | #3 Right
  const podiumSlots: Array<{
    rank: 1 | 2 | 3;
    entry: LeaderboardEntry | null;
    slotOrder: string;
    pedestalHeight: string;
    pedestalGradient: string;
    pedestalBorder: string;
    avatarRing: string;
    rankPillClass: string;
    xpChipAccent: string;
  }> = [
    {
      rank: 2,
      entry: topThree[1] || null,
      slotOrder: 'order-1',
      pedestalHeight: 'h-20 sm:h-28',
      pedestalGradient:
        'bg-gradient-to-b from-slate-200 via-slate-400/90 to-slate-800/20 dark:from-slate-200 dark:via-slate-400/80 dark:to-slate-950/15',
      pedestalBorder: 'border-t-2 border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]',
      avatarRing: 'bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500',
      rankPillClass: 'bg-slate-200 text-slate-900 border-white shadow-slate-300/25',
      xpChipAccent: 'bg-slate-200 text-slate-900',
    },
    {
      rank: 1,
      entry: topThree[0] || null,
      slotOrder: 'order-2',
      pedestalHeight: 'h-28 sm:h-36',
      pedestalGradient:
        'bg-gradient-to-b from-yellow-200 via-amber-400/90 to-amber-900/20 dark:from-yellow-300 dark:via-amber-500/85 dark:to-amber-950/15',
      pedestalBorder: 'border-t-2 border-yellow-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]',
      avatarRing: 'bg-gradient-to-br from-yellow-200 via-amber-400 to-yellow-600',
      rankPillClass: 'bg-amber-400 text-slate-950 border-yellow-100 shadow-amber-400/35',
      xpChipAccent: 'bg-amber-500 text-white',
    },
    {
      rank: 3,
      entry: topThree[2] || null,
      slotOrder: 'order-3',
      pedestalHeight: 'h-16 sm:h-24',
      pedestalGradient:
        'bg-gradient-to-b from-orange-300 via-amber-700/85 to-amber-950/20 dark:from-orange-300 dark:via-amber-700/80 dark:to-amber-950/15',
      pedestalBorder: 'border-t-2 border-orange-200/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]',
      avatarRing: 'bg-gradient-to-br from-orange-300 via-amber-600 to-amber-900',
      rankPillClass: 'bg-amber-700 text-white border-orange-300 shadow-orange-700/30',
      xpChipAccent: 'bg-orange-600 text-white',
    },
  ];

  const renderConquests = (entry: LeaderboardEntry, compactLightText = false) => {
    const theme = getDivisionConquestTheme(entry.divisionId);
    const divisionName = getDivisionShortName(entry.divisionId);
    return (
      <div className="flex items-center justify-center sm:justify-start gap-1.5">
        <span
          title={`Patente: ${divisionName}`}
          className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
            compactLightText ? theme.lightBg : theme.bg
          }`}
        >
          <DivisionMiniIcon divisionId={entry.divisionId} className="w-3.5 h-3.5" />
        </span>
        <span
          title={`${entry.certificadosLiberados} certificado(s) emitido(s)`}
          className={`h-7 px-2 rounded-lg border flex items-center gap-1 text-[11px] font-bold tabular-nums shrink-0 ${
            compactLightText
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-300'
              : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
          }`}
        >
          <Award className="w-3.5 h-3.5 shrink-0" />
          <span>{entry.certificadosLiberados}</span>
        </span>
      </div>
    );
  };

  return (
    <section
      id="podium-lideres"
      aria-label="Ranking e Pódio Global"
      className="bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-white/10 iv-zenith-card shadow-xl shadow-slate-900/[0.06] dark:shadow-black/45 overflow-hidden transition-all duration-300 ease-out"
    >
      {/* Top 3 Pedestal Stage */}
      <div className="relative bg-gradient-to-b from-slate-900 via-[#0b1120] to-black text-white px-4 sm:px-8 pt-6 pb-2 border-b border-white/10 overflow-hidden">
        {/* Subtle Stage Ambient Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[220px] rounded-full bg-amber-400/10 blur-3xl"
        />

        {/* Stage Header */}
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
                Pódio Global & Top 10
              </h2>
              <p className="text-xs text-slate-400">
                Top 3 do site e classificação geral atualizada em tempo real.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 font-mono text-xs font-bold text-slate-200 tabular-nums">
              <Medal className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Sua posição: {effectiveUserRank}°</span>
            </div>
            {onRefreshRanking && (
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                title="Atualizar ranking agora"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-600/25 active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:hover:translate-y-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Atualizar</span>
              </button>
            )}
          </div>
        </div>

        {/* 3 Metallic Podium Pedestals */}
        <div className="grid grid-cols-3 gap-2 sm:gap-5 md:gap-6 items-end max-w-4xl mx-auto pt-2">
          {podiumSlots.map((slot) => {
            const entry = slot.entry;
            const isMe = entry?.id_usuario === currentUserId;

            return (
              <div
                key={`podium-pedestal-${slot.rank}`}
                className={`${slot.slotOrder} flex flex-col items-center text-center group min-w-0`}
              >
                {/* Rank pill */}
                <span
                  className={`mb-1.5 sm:mb-2 px-2 sm:px-2.5 py-0.5 rounded-full border font-mono text-[10px] sm:text-[11px] font-black tabular-nums shadow-sm ${slot.rankPillClass}`}
                >
                  #{slot.rank}
                </span>

                {/* Avatar */}
                <div className="relative mb-2 sm:mb-2.5 transition-transform duration-300 ease-out group-hover:scale-105">
                  <RankingAvatar
                    nome={entry?.nome}
                    fotoPerfil={entry?.foto_perfil}
                    sizeClass={slot.rank === 1 ? 'w-12 h-12 sm:w-20 sm:h-20' : 'w-10 h-10 sm:w-16 sm:h-16'}
                    frameClass={slot.avatarRing}
                  />
                </div>

                {/* Name + XP + Level Badge */}
                {entry ? (
                  <div className="mb-2 sm:mb-3 space-y-1 sm:space-y-1.5 w-full px-0.5 sm:px-2 min-w-0">
                    <p
                      className={`font-display text-[11px] sm:text-sm font-extrabold truncate max-w-full sm:max-w-[210px] mx-auto ${
                        isMe ? 'text-emerald-300' : 'text-white'
                      }`}
                    >
                      {entry.nome}
                    </p>
                    <div className="inline-flex flex-col sm:flex-row items-center rounded-lg bg-white text-slate-900 shadow-md overflow-hidden border border-white/80 font-mono max-w-full">
                      <span
                        className={`w-full sm:w-auto px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-black tabular-nums ${slot.xpChipAccent}`}
                      >
                        Nível {entry.level}
                      </span>
                      <span className="px-1.5 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-black tabular-nums text-slate-900 truncate max-w-full">
                        {entry.xpTotal.toLocaleString('pt-BR')} XP
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-2 sm:mb-3 space-y-1 w-full px-0.5 sm:px-2 min-w-0">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 truncate">
                      Posição #{slot.rank}
                    </p>
                    <span className="inline-block px-1.5 sm:px-2.5 py-0.5 rounded-lg bg-white/10 text-[9px] sm:text-[10px] font-semibold text-slate-400 max-w-full truncate">
                      Aguardando
                    </span>
                  </div>
                )}

                {/* Pedestal Column */}
                <div
                  className={`w-full max-w-[240px] ${slot.pedestalHeight} rounded-t-xl sm:rounded-t-2xl ${slot.pedestalGradient} ${slot.pedestalBorder} iv-holo-sheen flex items-start justify-center pt-2 sm:pt-3 px-1 sm:px-2 shadow-inner transition-all duration-300`}
                >
                  {entry && (
                    <span className="text-[9px] sm:text-[11px] font-extrabold uppercase tracking-wider text-slate-950/85 leading-tight text-center">
                      <span className="block sm:inline">{getDivisionShortName(entry.divisionId)}</span>
                      <span className="hidden sm:inline"> · </span>
                      <span className="block sm:inline">{entry.certificadosLiberados} cert.</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sync Info Strip */}
      <div className="px-4 sm:px-6 py-2.5 bg-slate-100/90 dark:bg-[#0d1117] border-b border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
        <span>XP atualizado automaticamente a cada certificado emitido e presença confirmada.</span>
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className="font-sans">Próxima sincronização em</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-white/10 font-bold text-slate-800 dark:text-amber-300">
            00:{String(countdown).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Table Body Container */}
      <div className="p-3 sm:p-5 bg-slate-50/70 dark:bg-[#090c10] space-y-3">
        {/* Royal Blue Header Bar matching reference */}
        <div className="grid grid-cols-12 items-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-extrabold tracking-wide shadow-sm">
          <div className="col-span-2 sm:col-span-1">Rank</div>
          <div className="col-span-6 sm:col-span-5">Participante</div>
          <div className="hidden sm:block sm:col-span-2">Conquistas</div>
          <div className="col-span-2 sm:col-span-2 text-right">Experiência</div>
          <div className="col-span-2 sm:col-span-2 text-right">Nível</div>
        </div>

        {/* Pinned Current User Row (Orange-highlighted border just like reference) */}
        {currentUserEntry && (
          <div className="space-y-1.5">
            <div className="grid grid-cols-12 items-center gap-2 px-3 sm:px-5 py-3 rounded-xl bg-amber-50/95 dark:bg-[#14110f] border-2 border-orange-500/85 shadow-md">
              <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5">
                <span className="font-mono text-sm sm:text-base font-black tabular-nums text-slate-900 dark:text-white">
                  {effectiveUserRank}°
                </span>
              </div>

              <div className="col-span-6 sm:col-span-5 flex items-center gap-2.5 sm:gap-3 min-w-0">
                <RankingAvatar
                  nome={currentUserEntry.nome}
                  fotoPerfil={currentUserEntry.foto_perfil}
                  sizeClass="w-9 h-9 sm:w-10 sm:h-10"
                  frameClass="bg-gradient-to-br from-orange-400 to-amber-500"
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {currentUserEntry.nome}
                  </p>
                  <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold leading-none">
                    Você
                  </span>
                </div>
              </div>

              <div className="hidden sm:flex sm:col-span-2 items-center">
                {renderConquests(currentUserEntry, true)}
              </div>

              <div className="col-span-2 sm:col-span-2 text-right font-mono text-xs sm:text-sm font-black tabular-nums text-slate-900 dark:text-white">
                {currentUserEntry.xpTotal.toLocaleString('pt-BR')} XP
              </div>

              <div className="col-span-2 sm:col-span-2 text-right font-mono text-xs sm:text-sm font-black tabular-nums text-slate-900 dark:text-white">
                {currentUserEntry.level}
              </div>
            </div>

            {isOutsideTopTen && (
              <p className="text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 py-0.5">
                Sua posição está fora do Top 10 desta lista
              </p>
            )}
          </div>
        )}

        {/* Top 10 Ranked List */}
        {topTen.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Nenhum participante ranqueado ainda. Emita certificados ou confirme presenças para iniciar o ranking.
          </div>
        ) : (
          <div className="space-y-2">
            {topTen.map((entry, idx) => {
              const rankPos = idx + 1;
              const isMe = entry.id_usuario === currentUserId;
              const frameClass =
                rankPos === 1
                  ? 'bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600'
                  : rankPos === 2
                  ? 'bg-gradient-to-br from-slate-200 via-slate-400 to-slate-600'
                  : rankPos === 3
                  ? 'bg-gradient-to-br from-orange-300 via-amber-700 to-amber-900'
                  : 'bg-slate-600';

              return (
                <div
                  key={`top10-row-${entry.id_usuario}`}
                  className={`grid grid-cols-12 items-center gap-2 px-3 sm:px-5 py-3 rounded-xl border transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md ${
                    isMe
                      ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400/70 dark:border-emerald-600/60 shadow-xs'
                      : 'bg-white/95 dark:bg-[#12161d] border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
                    <span
                      className={`font-mono text-sm sm:text-base font-black tabular-nums ${
                        rankPos === 1
                          ? 'text-amber-500 dark:text-amber-400'
                          : rankPos === 2
                          ? 'text-slate-500 dark:text-slate-300'
                          : rankPos === 3
                          ? 'text-amber-700 dark:text-orange-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {rankPos}°
                    </span>
                  </div>

                  <div className="col-span-6 sm:col-span-5 flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <RankingAvatar
                      nome={entry.nome}
                      fotoPerfil={entry.foto_perfil}
                      sizeClass="w-9 h-9 sm:w-10 sm:h-10"
                      frameClass={frameClass}
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {entry.nome}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {getDivisionShortName(entry.divisionId)}
                        {isMe ? ' · Você' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="hidden sm:flex sm:col-span-2 items-center">
                    {renderConquests(entry, true)}
                  </div>

                  <div className="col-span-2 sm:col-span-2 text-right font-mono text-xs sm:text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {entry.xpTotal.toLocaleString('pt-BR')} XP
                  </div>

                  <div className="col-span-2 sm:col-span-2 text-right font-mono text-xs sm:text-sm font-extrabold tabular-nums text-slate-700 dark:text-slate-200">
                    {entry.level}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

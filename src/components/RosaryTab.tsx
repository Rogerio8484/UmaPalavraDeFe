import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { RosaryMysterySetId } from '../types';
import {
  ROSARY_CORE_PRAYERS,
  ROSARY_MYSTERY_SETS,
  ROSARY_OPENING_ARTWORK,
} from '../data/rosaryData';
import {
  advanceRosaryStep,
  getDayOfWeekLabelPt,
  getRosaryBeadLabel,
  getRosaryCompletionPercent,
  getRosaryMysterySetForDate,
  retreatRosaryStep,
  type RosaryStepState,
} from '../utils/devotionalUtils';
import { shareTextToMobileApps } from '../utils/shareUtils';
import { RosaryIllustration } from './SacredIllustrations';
import { WhatsAppIcon } from './VerseCard';

export function RosaryTab() {
  const today = useMemo(() => new Date(), []);
  const todaySetId = useMemo(() => getRosaryMysterySetForDate(today), [today]);
  const todayWeekday = useMemo(() => getDayOfWeekLabelPt(today), [today]);

  const [selectedSetId, setSelectedSetId] = useState<RosaryMysterySetId>(todaySetId);
  const [step, setStep] = useState<RosaryStepState>({
    phase: 'misterio',
    mysteryIndex: 0,
    beadIndex: 0,
  });
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [sharedRosary, setSharedRosary] = useState(false);

  const activeSet = useMemo(
    () => ROSARY_MYSTERY_SETS.find((s) => s.id === selectedSetId) ?? ROSARY_MYSTERY_SETS[0],
    [selectedSetId],
  );

  const activeMystery = activeSet.mysteries[step.mysteryIndex] ?? activeSet.mysteries[0];
  const progressPercent = getRosaryCompletionPercent(step);

  function selectMysterySet(id: RosaryMysterySetId) {
    setSelectedSetId(id);
    setStep({ phase: 'misterio', mysteryIndex: 0, beadIndex: 0 });
  }

  function jumpToMystery(index: number) {
    setStep({ phase: 'misterio', mysteryIndex: index, beadIndex: 0 });
  }

  function handleReset() {
    setStep({ phase: 'abertura', mysteryIndex: 0, beadIndex: 0 });
  }

  function buildShareText() {
    if (step.phase === 'misterio') {
      return `📿 *Santo Terço — ${activeSet.name}*\n*${activeMystery.number}º Mistério:* ${activeMystery.title} (${activeMystery.reference})\n\n"${activeMystery.scriptureQuote}"\n\n✨ ${activeMystery.meditation}\nFruto espiritual: ${activeMystery.spiritualFruit}\n\n— _Uma palavra de Fé_`;
    }
    return `📿 *Santo Terço — ${activeSet.name}* (${activeSet.daysLabel})\nReze comigo hoje os Mistérios ${activeSet.shortName} no app *Uma palavra de Fé*.`;
  }

  async function handleShareApps() {
    const res = await shareTextToMobileApps({
      title: `Santo Terço — ${activeSet.name}`,
      text: buildShareText(),
    });
    if (res === 'shared' || res === 'copied') {
      setSharedRosary(true);
      window.setTimeout(() => setSharedRosary(false), 2000);
    }
  }

  const currentArtworkUrl =
    step.phase === 'misterio' ? activeMystery.imageUrl : ROSARY_OPENING_ARTWORK.imageUrl;
  const currentArtworkCredit =
    step.phase === 'misterio' ? activeMystery.artistCredit : ROSARY_OPENING_ARTWORK.artistCredit;

  return (
    <section className="space-y-6 animate-fade-in" aria-labelledby="terco-heading">
      {/* Header with custom Rosary Illustration */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <RosaryIllustration className="w-14 h-14 shrink-0" />
          <div className="min-w-0">
            <h1
              id="terco-heading"
              className="font-serif text-3xl font-semibold text-[#142917] dark:text-[#FAFAFA] text-balance"
            >
              O Santo Terço
            </h1>
            <p className="mt-1 text-sm text-[#1F3B22] dark:text-[#A8A8A4]">
              Hoje ({todayWeekday.toLowerCase()}) rezamos os{' '}
              <strong className="font-semibold text-[#142917] dark:text-[#81C784]">
                {ROSARY_MYSTERY_SETS.find((s) => s.id === todaySetId)?.name}
              </strong>{' '}
              · Guia completo com arte sacra clássica e contador de contas.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Iniciar da Abertura</span>
        </button>
      </div>

      {/* Mystery Set Selector Tabs (4 sets) */}
      <div
        role="tablist"
        aria-label="Escolher conjunto de mistérios do Terço"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {ROSARY_MYSTERY_SETS.map((set) => {
          const active = set.id === selectedSetId;
          const isTodaySet = set.id === todaySetId;
          return (
            <button
              key={set.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectMysterySet(set.id)}
              className={`min-h-[60px] px-4 py-3 rounded-2xl text-left transition-all border focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                active
                  ? 'bg-[#1B5E20] dark:bg-[#2E7D32] border-[#1B5E20] dark:border-[#4CAF50] text-white shadow-md'
                  : 'bg-white dark:bg-[#1C1C1C] border-[#6FA572]/45 dark:border-[#2C2C2C] text-[#1E1E1E] dark:text-[#FAFAFA] hover:border-[#2E7D32]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-base font-semibold truncate">{set.shortName}</span>
                {isTodaySet && (
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                      active ? 'text-[#C8E6C9]' : 'text-[#2E7D32] dark:text-[#66BB6A]'
                    }`}
                  >
                    Hoje
                  </span>
                )}
              </div>
              <p
                className={`mt-0.5 text-[11px] truncate ${
                  active ? 'text-white/85' : 'text-[#5C5C58] dark:text-[#A8A8A4]'
                }`}
              >
                {set.daysLabel}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Guided Rosary Card */}
      <article className="rounded-3xl bg-white dark:bg-[#1C1C1C] border border-[#6FA572]/45 dark:border-[#2C2C2C] shadow-md overflow-hidden">
        {/* Stepper Bar: Abertura · 1º · 2º · 3º · 4º · 5º · Salve Rainha */}
        <div className="px-5 py-4 bg-[#F7FAF7] dark:bg-[#171B17] border-b border-[#E6ECE6] dark:border-[#2A2A2A] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#1F4A23] dark:text-[#81C784]">
              {activeSet.name} · {activeSet.accentSubtitle}
            </p>
            <span className="text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A] tabular-nums">
              Progresso: {progressPercent}%
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[#DFE9DF] dark:bg-[#263027] overflow-hidden">
            <div
              className="h-full bg-[#2E7D32] dark:bg-[#4CAF50] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStep({ phase: 'abertura', mysteryIndex: 0, beadIndex: 0 })}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                step.phase === 'abertura'
                  ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]'
                  : 'bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#2F3A30] dark:text-[#C5CCC5] hover:border-[#2E7D32]'
              }`}
            >
              Abertura
            </button>

            {activeSet.mysteries.map((m, idx) => {
              const isCurrent = step.phase === 'misterio' && step.mysteryIndex === idx;
              return (
                <button
                  key={m.number}
                  type="button"
                  onClick={() => jumpToMystery(idx)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]'
                      : 'bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#2F3A30] dark:text-[#C5CCC5] hover:border-[#2E7D32]'
                  }`}
                >
                  {m.number}º Mistério
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setStep({ phase: 'encerramento', mysteryIndex: 4, beadIndex: 11 })}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                step.phase === 'encerramento'
                  ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10]'
                  : 'bg-white dark:bg-[#242424] border border-[#D4DFD4] dark:border-[#323232] text-[#2F3A30] dark:text-[#C5CCC5] hover:border-[#2E7D32]'
              }`}
            >
              Salve Rainha
            </button>
          </div>
        </div>

        {/* Main 2-Column Rosary Contemplation View */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Classical Sacred Painting */}
          <div className="lg:col-span-5 space-y-3">
            <figure className="rounded-2xl overflow-hidden bg-[#ECEAE4] dark:bg-[#161614] border border-[#E2E6E0] dark:border-[#2C2C2C] shadow-xs">
              <div className="aspect-[4/3] w-full overflow-hidden">
                {!failedImages[currentArtworkUrl] ? (
                  <img
                    src={currentArtworkUrl}
                    alt={
                      step.phase === 'misterio'
                        ? `Pintura sacra clássica: ${activeMystery.title}`
                        : 'Nossa Senhora do Rosário — Arte sacra clássica'
                    }
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [currentArtworkUrl]: true }))
                    }
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#233825] to-[#121A13] text-white">
                    <Sparkles className="w-9 h-9 text-[#A5D6A7] mb-2" aria-hidden="true" />
                    <p className="font-serif text-xl">{activeMystery.title}</p>
                  </div>
                )}
              </div>
              <figcaption className="px-4 py-2 text-[11px] text-[#5C5C58] dark:text-[#A8A8A4] bg-[#F7F9F7] dark:bg-[#161616] border-t border-[#E6ECE6] dark:border-[#2A2A2A]">
                {currentArtworkCredit}
              </figcaption>
            </figure>

            {step.phase === 'misterio' && (
              <div className="rounded-xl bg-[#FBF8EF] dark:bg-[#221F16] border border-[#E6DBBE] dark:border-[#3B331F] p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#8C6720] dark:text-[#E5C168]">
                  Fruto espiritual · {activeMystery.reference}
                </p>
                <p className="text-sm font-medium text-[#2A2418] dark:text-[#F4EBD3]">
                  {activeMystery.spiritualFruit}
                </p>
              </div>
            )}
          </div>

          {/* Right: Guided Prayer & Interactive Bead Counter */}
          <div className="lg:col-span-7 space-y-6">
            {step.phase === 'abertura' && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                    Início do Santo Terço · {activeSet.name}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]">
                    Abertura e Orações Iniciais
                  </h2>
                </div>

                <div className="space-y-3.5 text-sm leading-relaxed text-[#242A25] dark:text-[#E2E6E2]">
                  <div className="p-4 rounded-xl bg-[#F7FAF7] dark:bg-[#172118] border border-[#DCE8DC] dark:border-[#293B2B]">
                    <p className="text-xs font-semibold text-[#1E5E24] dark:text-[#81C784]">1. Sinal da Cruz</p>
                    <p className="mt-1">{ROSARY_CORE_PRAYERS.sinalDaCruz}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7FAF7] dark:bg-[#172118] border border-[#DCE8DC] dark:border-[#293B2B]">
                    <p className="text-xs font-semibold text-[#1E5E24] dark:text-[#81C784]">2. Oferecimento do Terço</p>
                    <p className="mt-1">{ROSARY_CORE_PRAYERS.oferecimento}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7FAF7] dark:bg-[#172118] border border-[#DCE8DC] dark:border-[#293B2B]">
                    <p className="text-xs font-semibold text-[#1E5E24] dark:text-[#81C784]">
                      3. Creio, 1 Pai Nosso, 3 Ave Marias (Fé, Esperança e Caridade) e 1 Glória
                    </p>
                    <p className="mt-1">{ROSARY_CORE_PRAYERS.creio}</p>
                  </div>
                </div>
              </div>
            )}

            {step.phase === 'misterio' && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                    {activeMystery.number}º Mistério {activeSet.shortName} · {activeMystery.reference}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] text-balance leading-tight">
                    {activeMystery.title}
                  </h2>
                </div>

                <blockquote className="font-serif italic text-lg text-[#1F3321] dark:text-[#E8F2E9] leading-relaxed">
                  “{activeMystery.scriptureQuote}”
                </blockquote>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#383F39] dark:text-[#D0D5D0]">
                  {activeMystery.meditation}
                </p>

                {/* Interactive Bead Counter */}
                <div className="rounded-2xl bg-[#F4F9F4] dark:bg-[#172118] border border-[#D4E6D5] dark:border-[#293B2B] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1E5E24] dark:text-[#81C784]">
                      Contador interativo da Dezena
                    </span>
                    <span
                      data-testid="rosary-bead-status"
                      className="text-sm font-semibold text-[#1B5E20] dark:text-[#A5D6A7] tabular-nums"
                    >
                      {getRosaryBeadLabel(step.beadIndex)}
                    </span>
                  </div>

                  {/* Visual 12-bead row: Pai Nosso (large gold) + 10 Ave Marias + Glória (cross) */}
                  <div
                    role="group"
                    aria-label="Contas da dezena do terço"
                    className="flex flex-wrap items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setStep((s) => ({ ...s, beadIndex: 0 }))}
                      aria-label="Pai Nosso"
                      aria-pressed={step.beadIndex === 0}
                      className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center transition-transform focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                        step.beadIndex === 0
                          ? 'bg-[#B68D3A] text-white scale-110 shadow-sm'
                          : step.beadIndex > 0
                            ? 'bg-[#DFC98E] dark:bg-[#5E4B22] text-[#3B2E10] dark:text-[#F5E3B3]'
                            : 'bg-white dark:bg-[#242B25] border border-[#C5D5C6] dark:border-[#39483B] text-[#455046] dark:text-[#A8B4A9]'
                      }`}
                    >
                      PN
                    </button>

                    {Array.from({ length: 10 }, (_, idx) => {
                      const beadNum = idx + 1;
                      const isCurrent = step.beadIndex === beadNum;
                      const isDone = step.beadIndex > beadNum;
                      return (
                        <button
                          key={beadNum}
                          type="button"
                          onClick={() => setStep((s) => ({ ...s, beadIndex: beadNum }))}
                          aria-label={`Ave Maria ${beadNum} de 10`}
                          aria-pressed={isCurrent}
                          className={`w-8 h-8 rounded-full text-xs font-semibold tabular-nums flex items-center justify-center transition-transform focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                            isCurrent
                              ? 'bg-[#1E5E24] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] scale-110 shadow-sm'
                              : isDone
                                ? 'bg-[#81C784] dark:bg-[#2E7D32] text-[#0E2811] dark:text-white'
                                : 'bg-white dark:bg-[#242B25] border border-[#C5D5C6] dark:border-[#39483B] text-[#455046] dark:text-[#A8B4A9] hover:border-[#2E7D32]'
                          }`}
                        >
                          {beadNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setStep((s) => ({ ...s, beadIndex: 11 }))}
                      aria-label="Glória ao Pai e Ó Meu Jesus"
                      aria-pressed={step.beadIndex === 11}
                      className={`h-9 px-3 rounded-full text-xs font-semibold flex items-center justify-center transition-transform focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                        step.beadIndex === 11
                          ? 'bg-[#B68D3A] text-white scale-105 shadow-sm'
                          : 'bg-white dark:bg-[#242B25] border border-[#C5D5C6] dark:border-[#39483B] text-[#455046] dark:text-[#A8B4A9] hover:border-[#2E7D32]'
                      }`}
                    >
                      Glória
                    </button>
                  </div>

                  {/* Active Prayer Text for Current Bead */}
                  <div className="pt-3 border-t border-[#D4E6D5] dark:border-[#293B2B] text-sm leading-relaxed text-[#1E1E1E] dark:text-[#E8ECE8]">
                    {step.beadIndex === 0 && <p>{ROSARY_CORE_PRAYERS.paiNosso}</p>}
                    {step.beadIndex >= 1 && step.beadIndex <= 10 && (
                      <p>{ROSARY_CORE_PRAYERS.aveMaria}</p>
                    )}
                    {step.beadIndex === 11 && (
                      <div className="space-y-2">
                        <p>{ROSARY_CORE_PRAYERS.gloria}</p>
                        <p className="italic text-[#354437] dark:text-[#C5D2C6]">
                          {ROSARY_CORE_PRAYERS.oMeuJesus}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {step.phase === 'encerramento' && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                    Encerramento do Santo Terço
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]">
                    Agradecimento e Salve Rainha
                  </h2>
                </div>

                <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-[#242A25] dark:text-[#E2E6E2]">
                  <div className="p-4 rounded-xl bg-[#F7FAF7] dark:bg-[#172118] border border-[#DCE8DC] dark:border-[#293B2B]">
                    <p className="text-xs font-semibold text-[#1E5E24] dark:text-[#81C784]">Agradecimento</p>
                    <p className="mt-1">{ROSARY_CORE_PRAYERS.agradecimento}</p>
                  </div>
                  <div className="p-5 rounded-xl bg-[#FBF8EF] dark:bg-[#221F16] border border-[#E6DBBE] dark:border-[#3B331F]">
                    <p className="text-xs font-semibold text-[#8C6720] dark:text-[#E5C168]">Salve Rainha</p>
                    <p className="mt-1.5 font-serif text-base leading-relaxed">
                      {ROSARY_CORE_PRAYERS.salveRainha}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Primary Step Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6ECE6] dark:border-[#2A2A2A]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep((s) => retreatRosaryStep(s))}
                  disabled={step.phase === 'abertura'}
                  className="inline-flex items-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep((s) => advanceRosaryStep(s))}
                  disabled={step.phase === 'encerramento'}
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
                >
                  <span>
                    {step.phase === 'abertura'
                      ? 'Ir para o 1º Mistério'
                      : step.phase === 'encerramento'
                        ? 'Terço concluído'
                        : step.beadIndex < 11
                          ? 'Próxima conta'
                          : step.mysteryIndex < 4
                            ? `Ir para o ${step.mysteryIndex + 2}º Mistério`
                            : 'Ir para a Salve Rainha'}
                  </span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(buildShareText())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#E8F5E9] dark:bg-[#1E2E20] text-[#2E7D32] dark:text-[#66BB6A] hover:bg-[#DCEDD9] transition-colors whitespace-nowrap shrink-0"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleShareApps}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F4F4F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E8F5E9] dark:hover:bg-[#1E2E20] transition-colors whitespace-nowrap shrink-0"
                >
                  {sharedRosary ? (
                    <>
                      <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#4CAF50]" aria-hidden="true" />
                      <span>Pronto</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Apps</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Gallery of all 5 Mysteries in this set with Classical Paintings */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#142917] dark:text-[#81C784]" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-[#142917] dark:text-[#FAFAFA]">
            Os 5 {activeSet.name} em imagens
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {activeSet.mysteries.map((m, idx) => {
            const isCurrent = step.phase === 'misterio' && step.mysteryIndex === idx;
            return (
              <button
                key={m.number}
                type="button"
                onClick={() => jumpToMystery(idx)}
                className={`group text-left rounded-2xl overflow-hidden bg-white dark:bg-[#1C1C1C] border transition-all shadow-sm flex flex-col focus-visible:outline-2 focus-visible:outline-[#4CAF50] ${
                  isCurrent
                    ? 'border-[#1B5E20] dark:border-[#4CAF50] ring-2 ring-[#2E7D32]/30'
                    : 'border-[#6FA572]/45 dark:border-[#2C2C2C] hover:border-[#2E7D32]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECEAE4] dark:bg-[#141414]">
                  {!failedImages[m.imageUrl] ? (
                    <img
                      src={m.imageUrl}
                      alt={`${m.number}º Mistério: ${m.title}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [m.imageUrl]: true }))
                      }
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#233825] text-white text-xs font-serif p-3 text-center">
                      {m.number}º Mistério
                    </div>
                  )}
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-1">
                  <span className="text-[11px] font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                    {m.number}º Mistério · {m.reference}
                  </span>
                  <span className="font-serif text-sm font-semibold text-[#1E1E1E] dark:text-[#FAFAFA] leading-snug line-clamp-2">
                    {m.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

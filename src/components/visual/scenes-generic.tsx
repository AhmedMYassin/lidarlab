import { createContext, useContext, type ReactNode } from 'react';
import { C, MONO, SceneShell, Tag } from './kit';

export interface FamilyBuildupStep {
  id: string;
  title: string;
  step: number;
}

export interface FamilyBuildupData {
  familyTitle: string;
  steps: FamilyBuildupStep[];
  /** Zero-based index of the current step within the family. */
  currentIndex: number;
  /** Card difficulty, 1–4. */
  difficulty: number;
  difficultyLabel: string;
  levelLabel: string;
}

const FamilyBuildupContext = createContext<FamilyBuildupData | null>(null);

export function FamilyBuildupProvider({
  data,
  children,
}: {
  data: FamilyBuildupData;
  children: ReactNode;
}) {
  return <FamilyBuildupContext.Provider value={data}>{children}</FamilyBuildupContext.Provider>;
}

function FamilyBuildup() {
  const data = useContext(FamilyBuildupContext);
  if (!data) return null;

  const { familyTitle, steps, currentIndex, difficulty, difficultyLabel, levelLabel } = data;
  const count = Math.max(steps.length, 1);
  const current = steps[currentIndex];
  const left = 70;
  const right = 650;
  const span = right - left;
  const xAt = (index: number) =>
    count === 1 ? (left + right) / 2 : left + (span * index) / (count - 1);
  const truncate = (value: string, max: number) =>
    value.length > max ? `${value.slice(0, max - 1)}…` : value;

  return (
    <SceneShell
      label={`Family build-up board for ${familyTitle}, step ${currentIndex + 1} of ${steps.length}`}
    >
      <Tag x={24} y={28} fill={C.faint} size={9.5}>
        FAMILY BUILD-UP · CONCEPT LADDER
      </Tag>
      <Tag x={696} y={28} fill={C.muted} anchor="end" size={9.5}>
        {levelLabel}
      </Tag>

      <rect x={24} y={44} width={672} height={220} rx={14} fill={C.surface2} stroke={C.border} />
      <text
        x={44}
        y={82}
        fill={C.text}
        fontSize={18}
        fontFamily={MONO}
        fontWeight={600}
      >
        {truncate(familyTitle, 44)}
      </text>
      <Tag x={44} y={104} fill={C.faint} size={9.5}>
        {`STEP ${currentIndex + 1} OF ${steps.length}`}
      </Tag>

      <line
        x1={left}
        y1={172}
        x2={right}
        y2={172}
        stroke={C.borderStrong}
        strokeWidth={2}
      />
      {steps.length > 1 && (
        <line
          x1={left}
          y1={172}
          x2={xAt(currentIndex)}
          y2={172}
          stroke={C.accent}
          strokeWidth={2.5}
        />
      )}

      {steps.map((item, index) => {
        const x = xAt(index);
        const active = index === currentIndex;
        const passed = index < currentIndex;
        const radius = active ? 15 : 10;
        return (
          <g key={item.id}>
            {active && (
              <circle
                cx={x}
                cy={172}
                r={radius + 7}
                fill="none"
                stroke={C.accent}
                strokeOpacity={0.28}
                strokeWidth={1.5}
              />
            )}
            <circle
              cx={x}
              cy={172}
              r={radius}
              fill={active ? C.accent : passed ? C.accentInk : C.surface3}
              stroke={active ? C.accentStrong : C.borderStrong}
              strokeWidth={1}
            />
            <text
              x={x}
              y={176}
              fill={active ? C.bg : passed ? C.bg : C.muted}
              fontSize={active ? 12 : 9.5}
              fontFamily={MONO}
              fontWeight={700}
              textAnchor="middle"
            >
              {item.step}
            </text>
          </g>
        );
      })}

      <rect x={24} y={280} width={416} height={112} rx={14} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={306} fill={C.faint} size={9}>
        CURRENT QUESTION
      </Tag>
      <Tag x={44} y={330} fill={C.text} size={13} mono={false} weight={600}>
        {truncate(current?.title ?? '', 56)}
      </Tag>
      <Tag x={44} y={360} fill={C.muted} size={9.5} mono={false}>
        Read the concept, explore the board, then reveal and grade the model answer.
      </Tag>

      <rect x={456} y={280} width={240} height={112} rx={14} fill={C.surface2} stroke={C.border} />
      <Tag x={476} y={306} fill={C.faint} size={9}>
        DIFFICULTY
      </Tag>
      {[1, 2, 3, 4].map((level) => (
        <circle
          key={level}
          cx={482 + (level - 1) * 20}
          cy={328}
          r={6}
          fill={level <= difficulty ? C.accent : C.surface3}
          stroke={C.borderStrong}
          strokeWidth={0.8}
        />
      ))}
      <Tag x={476} y={356} fill={C.muted} size={10}>
        {difficultyLabel}
      </Tag>
      <Tag x={476} y={376} fill={C.faint} size={9}>
        {levelLabel}
      </Tag>
    </SceneShell>
  );
}

export const genericScenes = {
  'family-buildup': FamilyBuildup,
};

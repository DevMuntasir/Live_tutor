import { KeyboardEvent, ReactNode, useId, useRef } from 'react'
import { useValue } from 'tldraw'
import { ChatPanel } from '../components/ChatPanel'
import { useClassroom } from './ClassroomContext'
import { BookOpenIcon, ChevronDownIcon, ChevronUpIcon, MessageSquareIcon, MicIcon } from './icons'
import { StudyPanel } from './StudyPanel'
import { TutorPanel } from './TutorPanel'

export type ClassroomTab = 'tutor' | 'study' | 'agent'
export type MobileSheetSize = 'split' | 'expanded' | 'compact'

const TABS: { id: ClassroomTab; label: string; icon: ReactNode }[] = [
	{ id: 'tutor', label: 'Tutor', icon: <MicIcon width={18} height={18} /> },
	{ id: 'study', label: 'Study', icon: <BookOpenIcon width={18} height={18} /> },
	{ id: 'agent', label: 'Board log', icon: <MessageSquareIcon width={18} height={18} /> },
]

export function ClassroomPanel({
	tab,
	onTabChange,
	sheetSize = 'split',
	onSheetSizeChange,
}: {
	tab: ClassroomTab
	onTabChange: (tab: ClassroomTab) => void
	sheetSize?: MobileSheetSize
	onSheetSizeChange?: (size: MobileSheetSize) => void
}) {
	const baseId = useId()
	const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
	const { tutor } = useClassroom()
	const status = useValue('status', () => tutor.$status.get(), [tutor])
	const live = status === 'listening' || status === 'speaking'

	// Arrow keys move between tabs (WAI-ARIA tabs pattern)
	const onKeyDown = (e: KeyboardEvent, index: number) => {
		const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
		if (!delta) return
		e.preventDefault()
		const next = (index + delta + TABS.length) % TABS.length
		onTabChange(TABS[next].id)
		tabRefs.current[next]?.focus()
	}

	const cycleSheetSize = () => {
		if (!onSheetSizeChange) return
		onSheetSizeChange(sheetSize === 'split' ? 'expanded' : sheetSize === 'expanded' ? 'compact' : 'split')
	}

	const handleTabClick = (nextTab: ClassroomTab) => {
		onTabChange(nextTab)
		if (sheetSize === 'compact' && onSheetSizeChange) {
			onSheetSizeChange('split')
		}
	}

	return (
		<aside className="cr-panel" aria-label="Classroom">
			{onSheetSizeChange && (
				<div className="cr-sheet-bar">
					<button
						type="button"
						className="cr-sheet-handle-btn"
						onClick={cycleSheetSize}
						aria-label={
							sheetSize === 'expanded'
								? 'Minimize panel to show whiteboard'
								: sheetSize === 'compact'
									? 'Restore panel'
									: 'Expand panel'
						}
					>
						<span className="cr-sheet-pill" aria-hidden="true" />
					</button>
					<div className="cr-sheet-controls">
						<button
							type="button"
							className={'cr-sheet-chip' + (sheetSize === 'compact' ? ' is-active' : '')}
							onClick={() => onSheetSizeChange(sheetSize === 'compact' ? 'split' : 'compact')}
							aria-label={sheetSize === 'compact' ? 'Show panel' : 'Focus whiteboard'}
							title={sheetSize === 'compact' ? 'Show panel' : 'Focus whiteboard'}
						>
							<ChevronDownIcon width={14} height={14} />
							<span>Board</span>
						</button>
						<button
							type="button"
							className={'cr-sheet-chip' + (sheetSize === 'expanded' ? ' is-active' : '')}
							onClick={() => onSheetSizeChange(sheetSize === 'expanded' ? 'split' : 'expanded')}
							aria-label={sheetSize === 'expanded' ? 'Split view' : 'Expand panel'}
							title={sheetSize === 'expanded' ? 'Split view' : 'Expand panel'}
						>
							<ChevronUpIcon width={14} height={14} />
							<span>{sheetSize === 'expanded' ? 'Split' : 'Expand'}</span>
						</button>
					</div>
				</div>
			)}

			<div className="cr-tabs" role="tablist" aria-label="Classroom sections">
				{TABS.map((t, i) => (
					<button
						key={t.id}
						ref={(el) => {
							tabRefs.current[i] = el
						}}
						id={`${baseId}-tab-${t.id}`}
						type="button"
						role="tab"
						className="cr-tab"
						aria-selected={tab === t.id}
						aria-controls={`${baseId}-panel-${t.id}`}
						tabIndex={tab === t.id ? 0 : -1}
						onClick={() => handleTabClick(t.id)}
						onKeyDown={(e) => onKeyDown(e, i)}
					>
						<span className="cr-tab-icon" aria-hidden="true">
							{t.icon}
						</span>
						<span className="cr-tab-label">{t.label}</span>
						{t.id === 'tutor' && live && (
							<>
								<span className="cr-tab-live" aria-hidden="true" />
								<span className="cr-visually-hidden">(live)</span>
							</>
						)}
					</button>
				))}
			</div>

			{TABS.map((t) => (
				<div
					key={t.id}
					id={`${baseId}-panel-${t.id}`}
					role="tabpanel"
					aria-labelledby={`${baseId}-tab-${t.id}`}
					className="cr-tabpanel"
					hidden={tab !== t.id}
				>
					{t.id === 'tutor' && <TutorPanel onOpenStudy={() => onTabChange('study')} />}
					{t.id === 'study' && <StudyPanel />}
					{t.id === 'agent' && <ChatPanel />}
				</div>
			))}
		</aside>
	)
}

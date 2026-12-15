'use client';
import { useId, useState, type KeyboardEvent } from 'react';
import { createComponentImplementation } from '@a2ui/react';
import { TabsApi } from '@/lib/catalog/apis';
import type { BuildChild, ChildRef } from '@/types';
import { renderChild } from './shared';

interface TabsViewProps {
  readonly tabs: ReadonlyArray<{ title?: string; child?: ChildRef }>;
  readonly buildChild: BuildChild;
}

/** Material primary tabs with the ARIA tabs keyboard pattern. */
function TabsView({ tabs, buildChild }: TabsViewProps) {
  const [chosen, setSelected] = useState(0);
  const baseId = useId();
  const last = Math.max(tabs.length - 1, 0);
  // The tabs can change with the data model: keep the index in range.
  const selected = Math.min(chosen, last);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next: Record<string, number> = {
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    setSelected(next[event.key]);
    document.getElementById(`${baseId}-tab-${next[event.key]}`)?.focus();
  };

  return (
    <div className="m3-tabs">
      <div className="m3-tabs__list" role="tablist" onKeyDown={onKeyDown}>
        {tabs.map((tab, index) => (
          <button
            key={`${baseId}-${index}`}
            id={`${baseId}-tab-${index}`}
            type="button"
            role="tab"
            className="m3-tab"
            aria-selected={index === selected}
            aria-controls={`${baseId}-panel`}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => setSelected(index)}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div id={`${baseId}-panel`} role="tabpanel" tabIndex={0} aria-labelledby={`${baseId}-tab-${selected}`}>
        {renderChild(tabs[selected]?.child, buildChild)}
      </div>
    </div>
  );
}

export const Tabs = createComponentImplementation(TabsApi, ({ props, buildChild }) => (
  <TabsView tabs={props.tabs ?? []} buildChild={buildChild} />
));

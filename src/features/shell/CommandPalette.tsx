import { ChevronRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { commandItems } from '../../constants/navigation';

type CommandPaletteProps = {
  close: () => void;
  navigate: (path: string) => void;
};

export function CommandPalette({ close, navigate }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const matches = useMemo(
    () => commandItems.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (selectedIndex > matches.length - 1) {
      setSelectedIndex(0);
    }
  }, [matches.length, selectedIndex]);

  const openSelected = () => {
    const item = matches[selectedIndex];
    if (item) {
      navigate(item.path);
    }
  };

  return (
    <div className="modal-layer" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <div className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="command-input">
          <Search size={19} />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setSelectedIndex((index) => (matches.length === 0 ? 0 : (index + 1) % matches.length));
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                setSelectedIndex((index) =>
                  matches.length === 0 ? 0 : (index - 1 + matches.length) % matches.length,
                );
              }
              if (event.key === 'Enter') {
                event.preventDefault();
                openSelected();
              }
            }}
            placeholder="Search ForgeOS..."
            aria-label="Search ForgeOS"
          />
          <kbd>ESC</kbd>
        </div>
        <div className="command-section-label">Navigate to</div>
        <div className="command-results" role="listbox" aria-label="Commands">
          {matches.map((item, index) => (
            <button
              key={item.path}
              type="button"
              role="option"
              aria-selected={index === selectedIndex}
              className={`command-item ${index === selectedIndex ? 'selected' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <item.icon size={17} />
              <span>{item.label}</span>
              <ChevronRight size={15} className="command-arrow" />
            </button>
          ))}
          {matches.length === 0 && (
            <div className="empty-search">
              <Search size={22} />
              <span>No commands found</span>
            </div>
          )}
        </div>
        <div className="command-footer">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to navigate
          </span>
          <span>
            <kbd>↵</kbd> to open
          </span>
          <span>
            <kbd>esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
}

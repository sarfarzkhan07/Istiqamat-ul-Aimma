import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown, Check, RotateCcw } from 'lucide-react';
import { useLibraryStore } from '../../stores/useLibraryStore';
import { LibraryCategory } from '../../types/library.types';

export const LibrarySearchBar: React.FC = () => {
  const {
    books,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedLanguage,
    setSelectedLanguage,
    clearSearch,
  } = useLibraryStore();

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const languages = [
    { id: 'all', label: 'All Languages' },
    { id: 'Arabic', label: 'Arabic' },
    { id: 'Urdu', label: 'Urdu' },
    { id: 'English', label: 'English' },
  ];

  // Only list categories that actually exist in the current catalog
  const availableCategories = useMemo(() => {
    const present = new Set(books.map((b) => b.category));
    return categories.filter((c) => c.id === 'all' || present.has(c.id));
  }, [books, categories]);

  const activeFilterCount =
    (selectedLanguage !== 'all' ? 1 : 0) + (selectedCategory !== 'all' ? 1 : 0);

  // Close filter dropdown on outside click or Escape key
  useEffect(() => {
    if (!isFilterOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFilterOpen]);

  const activeButtonLabel =
    selectedLanguage !== 'all'
      ? selectedLanguage
      : selectedCategory !== 'all'
        ? availableCategories.find((c) => c.id === selectedCategory)?.name || 'Filter'
        : 'Filter';

  return (
    <div
      className="library-search-bar"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'nowrap',
        marginBottom: 20,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Search Input Box */}
      <div
        style={{
          position: 'relative',
          flex: '1 1 auto',
          minWidth: 0,
        }}
      >
        <Search
          size={18}
          style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          className="input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Islamic Books"
          style={{
            width: '100%',
            paddingLeft: 42,
            paddingRight: searchQuery ? 38 : 14,
            height: 44,
            borderRadius: 'var(--radius-xl, 18px)',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-default)',
            boxShadow: 'var(--neu-shadow-inset-sm)',
            color: 'var(--text-primary)',
            fontSize: '0.92rem',
            boxSizing: 'border-box',
          }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="btn-icon btn-icon-sm"
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 28,
              height: 28,
              borderRadius: 8,
            }}
            title="Clear search"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Filter Dropdown Button Right Beside Search Input */}
      <div
        ref={dropdownRef}
        className="library-filter-dropdown-wrap"
        style={{ position: 'relative', flexShrink: 0 }}
      >
        <button
          type="button"
          onClick={() => setIsFilterOpen((prev) => !prev)}
          aria-expanded={isFilterOpen}
          aria-haspopup="menu"
          className={`library-filter-trigger ${activeFilterCount > 0 ? 'is-active' : ''}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            height: 44,
            padding: '0 14px',
            borderRadius: 'var(--radius-xl, 18px)',
            backgroundColor:
              activeFilterCount > 0 ? 'var(--brand-primary)' : 'var(--bg-card)',
            color: activeFilterCount > 0 ? '#FFFFFF' : 'var(--text-primary)',
            border: '1px solid var(--border-default)',
            boxShadow:
              activeFilterCount > 0
                ? 'var(--neu-shadow-raised-sm)'
                : 'var(--neu-shadow-inset-sm)',
            fontSize: '0.86rem',
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.16s ease',
          }}
        >
          <SlidersHorizontal size={15} />
          <span>{activeButtonLabel}</span>
          {activeFilterCount > 1 && (
            <span className="library-filter-badge">{activeFilterCount}</span>
          )}
          <ChevronDown
            size={15}
            style={{
              transform: isFilterOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.18s ease',
              opacity: 0.8,
            }}
          />
        </button>

        {isFilterOpen && (
          <div
            className="library-filter-menu"
            role="menu"
            aria-label="Book filters"
          >
            <div className="library-filter-section">
              <div className="library-filter-section-title">Language</div>
              <div className="library-filter-options">
                {languages.map((lang) => {
                  const isSelected = selectedLanguage === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      className={`library-filter-option ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSelectedLanguage(lang.id);
                        setIsFilterOpen(false);
                      }}
                    >
                      <span>{lang.label}</span>
                      {isSelected && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {availableCategories.length > 2 && (
              <div className="library-filter-section">
                <div className="library-filter-section-title">Category</div>
                <div className="library-filter-options">
                  {availableCategories.map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        className={`library-filter-option ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => {
                          setSelectedCategory(cat.id as LibraryCategory);
                          setIsFilterOpen(false);
                        }}
                      >
                        <span>{cat.id === 'all' ? 'All Categories' : cat.name}</span>
                        {isSelected && <Check size={14} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(searchQuery || activeFilterCount > 0) && (
              <div className="library-filter-footer">
                <button
                  type="button"
                  className="library-filter-reset-btn"
                  onClick={() => {
                    clearSearch();
                    setIsFilterOpen(false);
                  }}
                >
                  <RotateCcw size={13} />
                  <span>Reset Filters</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

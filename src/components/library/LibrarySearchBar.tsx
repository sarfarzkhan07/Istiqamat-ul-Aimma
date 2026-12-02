import React from 'react';
import { Search, X, Filter } from 'lucide-react';
import { useLibraryStore } from '../../stores/useLibraryStore';

export const LibrarySearchBar: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    selectedLanguage,
    setSelectedLanguage,
    clearSearch,
  } = useLibraryStore();

  const languages = [
    { id: 'all', label: 'All Languages' },
    { id: 'Arabic', label: 'Arabic' },
    { id: 'Urdu', label: 'Urdu' },
    { id: 'English', label: 'English' },
  ];

  return (
    <div
      className="library-search-bar"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'wrap',
        marginBottom: 24,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Search Input Box */}
      <div
        style={{
          position: 'relative',
          flex: '1 1 280px',
          minWidth: 260,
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
            border: 'none',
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

      {/* Language Filter */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-card)',
            border: 'none',
            boxShadow: 'var(--neu-shadow-inset-sm)',
            borderRadius: 'var(--radius-lg, 12px)',
            padding: 4,
            height: 44,
            boxSizing: 'border-box',
            gap: 2,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 8px', color: 'var(--text-muted)' }}>
            <Filter size={15} />
          </div>
          {languages.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => setSelectedLanguage(lang.id)}
              style={{
                height: 36,
                padding: '0 12px',
                borderRadius: 'var(--radius-md, 8px)',
                fontSize: '0.80rem',
                fontWeight:
                  selectedLanguage === lang.id
                    ? 'var(--weight-semibold, 600)'
                    : 'var(--weight-normal, 400)',
                backgroundColor:
                  selectedLanguage === lang.id
                    ? 'var(--brand-primary)'
                    : 'transparent',
                color:
                  selectedLanguage === lang.id ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                boxShadow:
                  selectedLanguage === lang.id
                    ? 'var(--neu-shadow-raised-sm)'
                    : 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {(searchQuery || selectedLanguage !== 'all') && (
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={clearSearch}
            style={{ height: 44, fontSize: '0.80rem', padding: '0 14px', borderRadius: 12 }}
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
};
